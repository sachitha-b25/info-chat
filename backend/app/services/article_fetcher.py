"""
Article Fetcher Service
Fetches and extracts article content from URLs using httpx and Playwright fallback.
"""
import re
import asyncio
import logging
from typing import Dict, Any, List
from urllib.parse import urljoin, urlparse
from bs4 import BeautifulSoup

logger = logging.getLogger(__name__)

# Configuration Constants
MAX_INPUT_CHARS = 15000
MIN_PARA_CHARS = 40

_FETCH_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    "Accept-Encoding": "gzip, deflate, br",
    "DNT": "1",
    "Connection": "keep-alive",
    "Upgrade-Insecure-Requests": "1",
}


def _is_js_rendered(html: str) -> bool:
    """Detect if page requires JavaScript rendering."""
    soup = BeautifulSoup(html, "html.parser")
    for marker in [soup.find("div", id="__next"),
                   soup.find("div", id="app"),
                   soup.find("div", id="root")]:
        if marker and len(marker.get_text(strip=True)) < 100:
            logger.info("[JS-detect] Empty JS root — needs Playwright")
            return True
    
    # Remove non-content tags
    for tag in soup(["script", "style", "meta", "link", "noscript"]):
        tag.decompose()
    
    visible = re.sub(r"\s+", " ", soup.get_text(separator=" ", strip=True)).strip()
    return len(visible) < 500


def _score_paragraph(text: str) -> float:
    """Score a paragraph for content relevance."""
    if len(text) < MIN_PARA_CHARS:
        return 0.0
    
    # Basic scoring heuristics
    score = 0.5
    
    # Prefer longer paragraphs
    if len(text) > 100:
        score += 0.2
    
    # Prefer sentences with proper punctuation
    if any(punct in text for punct in ['.', '!', '?']):
        score += 0.2
    
    # Penalize paragraphs with too many links/ads indicators
    lower = text.lower()
    if any(word in lower for word in ['click here', 'subscribe', 'advertisement', 'cookie']):
        score -= 0.3
    
    return max(0.0, min(1.0, score))


def _harvest_paragraphs(soup: BeautifulSoup) -> str:
    """Extract text from paragraphs as fallback."""
    paragraphs = []
    for p in soup.find_all('p'):
        text = p.get_text(strip=True)
        if len(text) > MIN_PARA_CHARS and _score_paragraph(text) > 0.3:
            paragraphs.append(text)
    
    return "\n\n".join(paragraphs)


def _try_domain_hint(soup: BeautifulSoup, domain: str) -> str:
    """Try domain-specific extraction hints."""
    # Add domain-specific selectors here
    domain_hints = {
        "bbc.com": lambda s: s.find("div", {"data-component": "text-block"}),
        "cnn.com": lambda s: s.find("div", class_="article__content"),
        "nytimes.com": lambda s: s.find("section", {"name": "articleBody"}),
        "theguardian.com": lambda s: s.find("div", class_="article-body-commercial-selector"),
    }
    
    for key, selector_fn in domain_hints.items():
        if key in domain:
            try:
                element = selector_fn(soup)
                if element:
                    text = element.get_text(separator="\n", strip=True)
                    if len(text) > 300:
                        logger.info(f"[DOMAIN-HINT] Matched {key}")
                        return text
            except Exception as e:
                logger.warning(f"[DOMAIN-HINT] Failed for {key}: {e}")
    
    return ""


def extract_article_text(soup: BeautifulSoup, base_url: str) -> str:
    """Extract article text using multiple selector strategies."""
    domain = urlparse(base_url).netloc.lower().replace("www.", "")

    # Try domain-specific hints first
    hint_text = _try_domain_hint(soup, domain)
    if hint_text and len(hint_text) > 300:
        return hint_text[:MAX_INPUT_CHARS]

    # Generic selectors
    SELECTORS = [
        lambda s: s.find("article"),
        lambda s: s.find(True, {"class": re.compile(
            r"liveblog|live[-_]blog|live[-_]feed", re.I)}),
        lambda s: s.find(True, {"class": re.compile(
            r"article[-_]body|story[-_]body|post[-_]content|entry[-_]content"
            r"|article[-_]content|articleContent|storyContent|article-text"
            r"|article__body|story__body|content-body|post-body"
            r"|_s30J|artText|GA_art_story_", re.I)}),
        lambda s: s.find(True, {"id": re.compile(
            r"article[-_]body|story[-_]body|articleContent|storyContent"
            r"|article-content|story-content|liveblog", re.I)}),
        lambda s: s.find("main"),
        lambda s: s.find(True, {"role": "main"}),
    ]

    for fn in SELECTORS:
        try:
            el = fn(soup)
            if el:
                text = re.sub(r"\n{3,}", "\n\n",
                              el.get_text(separator="\n", strip=True)).strip()
                if len(text) > 300:
                    logger.info(f"[EXTRACT/selector] matched, chars={len(text)}")
                    return text[:MAX_INPUT_CHARS]
        except Exception as e:
            logger.warning(f"[EXTRACT] Selector failed: {e}")
            continue

    # Harvest paragraphs as fallback
    harvested = _harvest_paragraphs(soup)
    if len(harvested) > 200:
        return harvested[:MAX_INPUT_CHARS]

    # Last resort: body text with filtering
    logger.info("[EXTRACT/fallback] minimal body strip")
    raw = (soup.body or soup).get_text(separator="\n", strip=True)
    lines = [l.strip() for l in raw.split("\n")
             if len(l.strip()) > MIN_PARA_CHARS and _score_paragraph(l.strip()) > 0.1]
    return "\n\n".join(lines[:60])[:MAX_INPUT_CHARS]


def _parse_html(html: str, base_url: str) -> Dict[str, Any]:
    """Parse HTML using the article text extraction."""
    soup = BeautifulSoup(html, "html.parser")

    # Remove noise tags before extraction
    for tag in soup(["script", "style", "nav", "footer", "header",
                     "aside", "form", "noscript", "iframe"]):
        tag.decompose()

    # Title
    title = ""
    for cand in [soup.find("h1"),
                 soup.find("meta", property="og:title"),
                 soup.find("title")]:
        if cand:
            title = (cand.get("content") or cand.get_text()).strip()
            if title:
                break
    title = title or "Title not found"
    print(f"\n{'='*80}")
    print(f"[EXTRACTION] URL: {base_url}")
    print(f"[EXTRACTION] Title: {title!r}")
    print(f"{'='*80}")
    logger.info(f"[HTML] title={title!r}")

    # Content — uses the article text extractor
    content = extract_article_text(soup, base_url)
    word_count = len(content.split())
    print(f"[EXTRACTION] Raw content length: {len(content)} chars")
    print(f"[EXTRACTION] Word count: {word_count} words")
    print(f"\n[EXTRACTION] FULL ARTICLE CONTENT:")
    print("-" * 80)
    if content:
        print(content)
    else:
        print("(No content extracted)")
    print("-" * 80)
    logger.info(f"[HTML] raw content length={len(content)}")

    # Images
    images = []
    for img in soup.find_all("img"):
        src = img.get("src") or img.get("data-src") or ""
        w = int(img.get("width", 0) or 0)
        h = int(img.get("height", 0) or 0)
        if w and h and (w < 50 or h < 50):
            continue
        if any(x in src.lower() for x in ["pixel", "tracker", "1x1", "beacon"]):
            continue
        if src:
            images.append(src)
    
    print(f"[EXTRACTION] Found {len(images)} images")

    # External links
    base_origin = urlparse(base_url).netloc
    seen, links = set(), []
    for a in soup.find_all("a", href=True):
        try:
            abs_url = urljoin(base_url, a["href"])
            p = urlparse(abs_url)
            if p.scheme not in ("http", "https") or p.netloc == base_origin:
                continue
            if abs_url not in seen:
                seen.add(abs_url)
                links.append(abs_url)
        except Exception:
            continue
    
    print(f"[EXTRACTION] Found {len(links)} external links (showing up to 15)")
    if links:
        for i, link in enumerate(links[:3], 1):
            print(f"  {i}. {link}")
        if len(links) > 3:
            print(f"  ... and {len(links) - 3} more")

    return {
        "title": title[:300],
        "content": content[:MAX_INPUT_CHARS],
        "image_count": len(images),
        "source_count": len(links),
        "sources": links[:15],
    }


async def _fetch_httpx(url: str) -> str:
    """Fetch HTML content using httpx with decompression support."""
    try:
        import httpx
    except ImportError:
        raise RuntimeError("httpx not installed. Run: pip install httpx")
    
    headers = {**_FETCH_HEADERS, "Accept-Encoding": "identity"}
    async with httpx.AsyncClient(
        headers=headers, follow_redirects=True, timeout=20.0, verify=False
    ) as client:
        resp = await client.get(url)
        resp.raise_for_status()
        b = resp.content
        
        # Handle compressed responses
        if len(b) > 2 and b[0] in (0x1f, 0x78, 0xce, 0x28):
            for label, fn in [
                ("gzip", lambda x: __import__("gzip").decompress(x)),
                ("brotli", lambda x: __import__("brotli").decompress(x)),
                ("zlib", lambda x: __import__("zlib").decompress(x, -15)),
            ]:
                try:
                    return fn(b).decode("utf-8", errors="replace")
                except Exception:
                    continue
            raise ValueError("Could not decompress response")
        return resp.text


async def _fetch_playwright(url: str) -> str:
    """Fetch JavaScript-rendered content using Playwright."""
    try:
        from playwright.async_api import async_playwright
    except ImportError:
        raise RuntimeError("pip install playwright && playwright install chromium")

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        ctx = await browser.new_context(
            user_agent=_FETCH_HEADERS["User-Agent"],
            java_script_enabled=True, 
            viewport={"width": 1280, "height": 800}, 
            locale="en-US"
        )
        page = await ctx.new_page()
        
        # Block unnecessary resources
        await page.route("**/*.{png,jpg,jpeg,gif,webp,svg,woff,woff2,ttf,mp4,mp3}",
                         lambda r: r.abort())
        
        await page.goto(url, wait_until="domcontentloaded", timeout=40000)
        
        # Wait for common content selectors
        for sel in ["article", "h1", '[class*="article"]', '[class*="story"]', "main"]:
            try:
                await page.wait_for_selector(sel, timeout=5000)
                break
            except Exception:
                continue
        
        await asyncio.sleep(3)
        html = await page.content()
        await browser.close()
        return html


async def fetch_article(url: str) -> Dict[str, Any]:
    """
    Fetch and parse an article from a URL.
    
    Returns a dictionary with article metadata and content.
    """
    logger.info(f"[FETCH] {url}")
    html = None
    method_used = "httpx"

    # Try httpx first
    try:
        html = await _fetch_httpx(url)
        if _is_js_rendered(html):
            logger.info("[FETCH] JS-rendered page detected, switching to Playwright")
            html = None
    except Exception as e:
        logger.info(f"[FETCH] httpx failed: {e}")

    # Fallback to Playwright if needed
    if html is None:
        method_used = "playwright"
        try:
            html = await _fetch_playwright(url)
        except Exception as e:
            return {
                "success": False, 
                "error": str(e), 
                "url": url,
                "title": "",
                "description": "",
                "author": "",
                "published_date": "",
                "content": "",
                "word_count": 0,
                "method_used": method_used,
            }

    logger.info(f"[FETCH] got HTML len={len(html)} via {method_used}")

    # Parse the HTML
    try:
        parsed = _parse_html(html, url)
    except Exception as e:
        return {
            "success": False, 
            "error": f"Parse error: {e}", 
            "url": url,
            "title": "",
            "description": "",
            "author": "",
            "published_date": "",
            "content": "",
            "word_count": 0,
            "method_used": method_used,
        }

    # Extract metadata
    meta_soup = BeautifulSoup(html, "html.parser")
    
    def _meta(prop):
        for attr, val in [("property", f"og:{prop}"), ("name", prop)]:
            t = meta_soup.find("meta", {attr: val})
            if t and t.get("content"):
                return t["content"].strip()
        return ""

    description = _meta("description")
    author = _meta("author")
    published = _meta("article:published_time") or _meta("pubdate")
    content = parsed["content"] if len(parsed["content"]) >= 150 else description

    return {
        "success": True,
        "title": parsed["title"],
        "description": description[:500],
        "author": author,
        "published_date": published,
        "content": content,
        "word_count": len(content.split()),
        "url": url,
        "error": None,
        "method_used": method_used,
        "image_count": parsed["image_count"],
        "source_count": parsed["source_count"],
        "sources": parsed["sources"],
    }


async def fetch_articles_parallel(urls: List[str], max_articles: int = 5) -> List[Dict[str, Any]]:
    """
    Fetch multiple articles in parallel.
    
    Args:
        urls: List of article URLs to fetch
        max_articles: Maximum number of articles to scrape (default: 5)
    
    Returns:
        List of article data dictionaries
    """
    # Limit to max_articles
    urls_to_fetch = urls[:max_articles]
    
    logger.info(f"[PARALLEL-FETCH] Starting parallel fetch for {len(urls_to_fetch)} articles")
    
    # Create tasks for parallel execution
    tasks = [fetch_article(url) for url in urls_to_fetch]
    
    # Execute in parallel with exception handling
    results = await asyncio.gather(*tasks, return_exceptions=True)
    
    # Process results
    articles = []
    for i, result in enumerate(results):
        if isinstance(result, Exception):
            logger.error(f"[PARALLEL-FETCH] Failed to fetch {urls_to_fetch[i]}: {result}")
            articles.append({
                "success": False,
                "error": str(result),
                "url": urls_to_fetch[i],
                "title": "",
                "content": "",
                "word_count": 0,
            })
        else:
            articles.append(result)
    
    success_count = sum(1 for a in articles if a.get("success", False))
    logger.info(f"[PARALLEL-FETCH] Completed: {success_count}/{len(articles)} successful")
    
    return articles
