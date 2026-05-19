"""
Fetch URL Node
Fetches article content from URLs and extracts text for verification.
"""
import asyncio
import logging
from typing import Dict, Any

from app.services.article_fetcher import fetch_article

logger = logging.getLogger(__name__)


def fetch_url_node(state: Dict[str, Any]) -> Dict[str, Any]:
    """
    Fetch and extract article content from a URL if input_type is 'url'.
    
    Args:
        state: Graph state containing input_type and source_url
        
    Returns:
        Updated state with normalized_text and article metadata
    """
    input_type = state.get("input_type", "")
    source_url = state.get("source_url", "")
    
    # Only process if input type is URL
    if input_type != "url":
        logger.info("[FETCH_URL_NODE] Skipping - input_type is not 'url'")
        return {}
    
    if not source_url:
        logger.error("[FETCH_URL_NODE] No source_url provided")
        return {
            "errors": state.get("errors", []) + ["No URL provided for fetching"],
            "normalized_text": state.get("normalized_text", ""),
        }
    
    logger.info(f"[FETCH_URL_NODE] Fetching content from: {source_url}")
    
    try:
        # Fetch article using the article_fetcher service
        article_data = asyncio.run(fetch_article(source_url))
        
        if not article_data.get("success", False):
            error_msg = article_data.get("error", "Unknown error")
            logger.error(f"[FETCH_URL_NODE] Failed to fetch article: {error_msg}")
            return {
                "errors": state.get("errors", []) + [f"Failed to fetch URL: {error_msg}"],
                "normalized_text": state.get("normalized_text", ""),
            }
        
        # Extract content and metadata
        title = article_data.get("title", "")
        content = article_data.get("content", "")
        author = article_data.get("author", "")
        published_date = article_data.get("published_date", "")
        description = article_data.get("description", "")
        word_count = article_data.get("word_count", 0)
        method_used = article_data.get("method_used", "")
        
        # Format normalized text (title + content)
        normalized_text = f"{title}\n\n{content}".strip()
        
        logger.info(
            f"[FETCH_URL_NODE] Successfully fetched article: "
            f"title='{title[:50]}...', word_count={word_count}, method={method_used}"
        )
        
        # Return updated state
        return {
            "normalized_text": normalized_text,
            "fetched_article": {
                "title": title,
                "content": content,
                "author": author,
                "published_date": published_date,
                "description": description,
                "word_count": word_count,
                "method_used": method_used,
                "image_count": article_data.get("image_count", 0),
                "source_count": article_data.get("source_count", 0),
                "external_sources": article_data.get("sources", []),
            }
        }
        
    except Exception as e:
        logger.exception(f"[FETCH_URL_NODE] Exception while fetching URL: {e}")
        return {
            "errors": state.get("errors", []) + [f"Exception while fetching URL: {str(e)}"],
            "normalized_text": state.get("normalized_text", ""),
        }
