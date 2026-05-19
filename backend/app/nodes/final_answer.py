from typing import Dict, Any, List


def final_answer_node(state: Dict[str, Any]) -> Dict[str, Any]:
    verification = state.get("verification_result", {})
    flags = state.get("post_safety_flags", [])
    evidence: List[Dict[str, Any]] = state.get("evidence", [])
    claim_results = verification.get("claim_results", [])

    verdict = verification.get("overall_status", "unknown")
    confidence = verification.get("confidence", 0.0)

    # Collect all evidence with full scraped content (at least 5 sources)
    all_sources = []
    for ev in evidence[:10]:  # Top 10 evidence items
        source_data = {
            "name": ev.get("source"),
            "title": ev.get("title"),
            "url": ev.get("url"),
            "date": ev.get("date"),
            # Include all scraped content data
            "scraped_content": ev.get("scraped_content", ""),
            "scraped_word_count": ev.get("scraped_word_count", 0),
            "scraped_description": ev.get("scraped_description", ""),
            "scraped_author": ev.get("scraped_author", ""),
            "scraped_published_date": ev.get("scraped_published_date", ""),
            "image_count": ev.get("image_count", 0),
            "source_count": ev.get("source_count", 0),
            "external_sources": ev.get("external_sources", []),
            "scrape_method": ev.get("scrape_method", ""),
            "scrape_success": ev.get("scrape_success", False),
            "scrape_error": ev.get("scrape_error"),
            "search_term": ev.get("search_term", ""),
            "relevance": ev.get("relevance", ""),
        }
        all_sources.append(source_data)

    # Generate rewrite suggestion based on verification results
    if verdict == "verified":
        rewrite_suggestion = "Content is well-supported by credible sources. Consider adding source citations for transparency."
    elif verdict == "partially_verified":
        rewrite_suggestion = "Some claims are supported. Add sources for verified claims and soften language for unverified statements."
    elif "risky_tone_detected" in flags:
        rewrite_suggestion = "Avoid sensational language like 'breaking', 'guaranteed', or 'shocking'. Use neutral, factual wording."
    elif "no_evidence_retrieved" in flags:
        rewrite_suggestion = "Unable to find corroborating sources. Verify claims independently before publishing."
    elif "numeric_claim_present_check_needed" in flags:
        rewrite_suggestion = "Multiple numeric claims detected. Verify all statistics with authoritative sources."
    else:
        rewrite_suggestion = "Review claims against available evidence and provide source citations where possible."

    # Build detailed claim analysis
    claim_analysis = []
    for claim in claim_results:
        analysis = {
            "claim_id": claim.get("claim_id"),
            "claim": claim.get("claim"),
            "status": claim.get("status"),
            "confidence": claim.get("confidence"),
            "sources": claim.get("sources", []),
            "evidence_count": claim.get("evidence_count", 0),
        }
        claim_analysis.append(analysis)

    findings_summary = state.get("article_findings_summary") or {}

    summary = {
        "verdict": verdict,
        "confidence": confidence,
        "flags": flags,
        "claim_count": len(claim_results),
        "evidence_count": len(evidence),
        "sources": all_sources,
        "claim_analysis": claim_analysis,
        "rewrite_suggestion": rewrite_suggestion,
        "findings_summary": findings_summary.get("summary", ""),
        "findings_summary_meta": {
            "success": findings_summary.get("success", False),
            "error": findings_summary.get("error"),
            "word_count": findings_summary.get("word_count", 0),
            "model": findings_summary.get("model", ""),
            "sources_included": findings_summary.get("sources_included", 0),
        },
    }

    return {"final_answer": summary}
