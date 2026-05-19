"""
Local LLM (Ollama) service for factual article summaries.
"""
import logging
import re
from typing import Any, Dict, List, Optional

import httpx

from app.config import (
    OLLAMA_BASE_URL,
    OLLAMA_MODEL,
    OLLAMA_TIMEOUT,
    MAX_CHARS_PER_ARTICLE_SUMMARY,
    SUMMARY_MAX_WORDS,
)

logger = logging.getLogger(__name__)

_resolved_model: Optional[str] = None

SYSTEM_PROMPT = """You are a factual summarizer for a news verification system.
Summarize ONLY information explicitly stated in the provided articles.
Rules:
- Do not add opinions, assumptions, or outside knowledge.
- Do not infer causes, motives, or outcomes not stated in the text.
- If articles disagree, describe the disagreement without picking a side.
- Write in clear prose for a general audience.
- Maximum length: {max_words} words. Be detailed within that limit."""


def _truncate(text: str, max_chars: int) -> str:
    if not text:
        return ""
    text = text.strip()
    if len(text) <= max_chars:
        return text
    return text[: max_chars - 3].rstrip() + "..."


def _word_count(text: str) -> int:
    return len(re.findall(r"\b\w+\b", text or ""))


def enforce_word_limit(text: str, max_words: int) -> str:
    words = (text or "").split()
    if len(words) <= max_words:
        return (text or "").strip()
    return " ".join(words[:max_words]).strip()


def build_articles_payload(
    evidence: List[Dict[str, Any]],
    fetched_article: Optional[Dict[str, Any]] = None,
    source_url: str = "",
) -> str:
    """Assemble extracted article text for the summarizer."""
    blocks: List[str] = []

    if fetched_article and fetched_article.get("title"):
        blocks.append(
            _format_block(
                label="Primary article (user URL)",
                title=fetched_article.get("title", ""),
                source=source_url or fetched_article.get("url", ""),
                author=fetched_article.get("author", ""),
                date=fetched_article.get("published_date", ""),
                description=fetched_article.get("description", ""),
                body=fetched_article.get("content", ""),
            )
        )

    for idx, item in enumerate(evidence, start=1):
        title = item.get("title") or f"Article {idx}"
        body = item.get("scraped_content") or item.get("snippet") or ""
        if not body and not item.get("scraped_description"):
            continue
        blocks.append(
            _format_block(
                label=f"Retrieved source {idx}",
                title=title,
                source=item.get("url", ""),
                author=item.get("scraped_author", ""),
                date=item.get("scraped_published_date") or item.get("date", ""),
                description=item.get("scraped_description", ""),
                body=body,
            )
        )

    return "\n\n---\n\n".join(blocks)


def _format_block(
    label: str,
    title: str,
    source: str,
    author: str,
    date: str,
    description: str,
    body: str,
) -> str:
    parts = [f"[{label}]", f"Title: {title}"]
    if source:
        parts.append(f"URL: {source}")
    if author:
        parts.append(f"Author: {author}")
    if date:
        parts.append(f"Date: {date}")
    if description:
        parts.append(f"Description: {_truncate(description, 400)}")
    if body:
        parts.append(
            f"Content:\n{_truncate(body, MAX_CHARS_PER_ARTICLE_SUMMARY)}"
        )
    return "\n".join(parts)


async def _list_installed_models(client: httpx.AsyncClient) -> List[str]:
    """Return model names from Ollama /api/tags."""
    try:
        response = await client.get(
            f"{OLLAMA_BASE_URL.rstrip('/')}/api/tags",
            timeout=10.0,
        )
        response.raise_for_status()
        models = response.json().get("models") or []
        return [m.get("name", "") for m in models if m.get("name")]
    except Exception as exc:
        logger.warning("Could not list Ollama models: %s", exc)
        return []


def _pick_model(requested: str, installed: List[str]) -> str:
    """Match requested model to an installed name (supports partial names)."""
    if not installed:
        return requested

    if requested in installed:
        return requested

    req_base = requested.split(":")[0].lower()
    for name in installed:
        base = name.split(":")[0].lower()
        if base == req_base or name.lower().startswith(req_base):
            return name

    # Prefer llama3, then first available
    for preferred in ("llama3", "llama3.2", "llama2", "mistral"):
        for name in installed:
            if name.split(":")[0].lower() == preferred:
                return name

    return installed[0]


async def resolve_ollama_model(client: httpx.AsyncClient) -> str:
    """Resolve configured model to an installed Ollama model name."""
    global _resolved_model
    if _resolved_model:
        return _resolved_model

    installed = await _list_installed_models(client)
    _resolved_model = _pick_model(OLLAMA_MODEL, installed)
    if installed and _resolved_model != OLLAMA_MODEL:
        logger.info(
            "Ollama model %r not found; using %r (installed: %s)",
            OLLAMA_MODEL,
            _resolved_model,
            ", ".join(installed),
        )
    return _resolved_model


async def generate_findings_summary(articles_text: str) -> Dict[str, Any]:
    """
    Call Ollama to summarize article findings.
    Returns dict with summary, success, error, word_count, model.
    """
    if not articles_text.strip():
        return {
            "summary": "",
            "success": False,
            "error": "No article content available to summarize.",
            "word_count": 0,
            "model": OLLAMA_MODEL,
        }

    user_prompt = (
        "Summarize the key facts reported across these articles. "
        f"Stay within {SUMMARY_MAX_WORDS} words.\n\n"
        f"{articles_text}"
    )

    try:
        async with httpx.AsyncClient(timeout=OLLAMA_TIMEOUT) as client:
            model = await resolve_ollama_model(client)
            return await _call_ollama_chat(client, model, user_prompt)
    except httpx.ConnectError:
        logger.warning("Ollama not reachable at %s", OLLAMA_BASE_URL)
        return _error_result(
            "Local LLM (Ollama) is not running. Start Ollama to enable findings summary."
        )
    except Exception as exc:
        logger.exception("Ollama summary failed")
        return _error_result(str(exc))


def _error_result(message: str, model: str = OLLAMA_MODEL) -> Dict[str, Any]:
    return {
        "summary": "",
        "success": False,
        "error": message,
        "word_count": 0,
        "model": model,
    }


async def _call_ollama_chat(
    client: httpx.AsyncClient, model: str, user_prompt: str
) -> Dict[str, Any]:
    payload = {
        "model": model,
        "messages": [
            {
                "role": "system",
                "content": SYSTEM_PROMPT.format(max_words=SUMMARY_MAX_WORDS),
            },
            {"role": "user", "content": user_prompt},
        ],
        "stream": False,
        "options": {"temperature": 0.2, "num_predict": 400},
    }

    url = f"{OLLAMA_BASE_URL.rstrip('/')}/api/chat"

    try:
        response = await client.post(url, json=payload)
        response.raise_for_status()
        data = response.json()
    except httpx.HTTPStatusError as exc:
        detail = ""
        try:
            detail = exc.response.json().get("error", "")
        except Exception:
            pass
        installed = await _list_installed_models(client)
        if exc.response.status_code == 404:
            hint = (
                f"Model '{model}' not found in Ollama."
                if not installed
                else f"Model '{model}' not found. Installed: {', '.join(installed)}. "
                "Set OLLAMA_MODEL in .env or run: ollama pull llama3"
            )
            return _error_result(hint, model=model)
        logger.error("Ollama HTTP error: %s %s", exc.response.status_code, detail)
        return _error_result(
            detail or f"Ollama request failed: {exc.response.status_code}",
            model=model,
        )

    raw = (data.get("message") or {}).get("content", "").strip()
    summary = enforce_word_limit(raw, SUMMARY_MAX_WORDS)

    return {
        "summary": summary,
        "success": bool(summary),
        "error": None if summary else "Empty summary from Ollama.",
        "word_count": _word_count(summary),
        "model": model,
    }
