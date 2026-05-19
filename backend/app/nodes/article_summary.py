"""
Generate a factual findings summary from extracted articles via local Ollama.
"""
import logging
from typing import Any, Dict, List

from app.services.ollama_service import build_articles_payload, generate_findings_summary

logger = logging.getLogger(__name__)


async def article_summary_node(state: Dict[str, Any]) -> Dict[str, Any]:
    evidence: List[Dict[str, Any]] = state.get("evidence", [])
    fetched_article = state.get("fetched_article")
    source_url = state.get("source_url", "")

    # Prefer successfully scraped evidence
    usable_evidence = [
        e
        for e in evidence
        if e.get("scrape_success") or e.get("scraped_content") or e.get("scraped_description")
    ]
    if not usable_evidence:
        usable_evidence = evidence

    articles_text = build_articles_payload(
        evidence=usable_evidence,
        fetched_article=fetched_article,
        source_url=source_url,
    )

    logger.info(
        "[ARTICLE_SUMMARY] Summarizing %d evidence items (payload chars=%d)",
        len(usable_evidence),
        len(articles_text),
    )

    result = await generate_findings_summary(articles_text)

    return {
        "article_findings_summary": {
            "summary": result.get("summary", ""),
            "success": result.get("success", False),
            "error": result.get("error"),
            "word_count": result.get("word_count", 0),
            "model": result.get("model", ""),
            "sources_included": len(usable_evidence)
            + (1 if fetched_article and fetched_article.get("title") else 0),
        }
    }
