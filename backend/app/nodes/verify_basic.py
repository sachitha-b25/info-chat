from typing import Dict, Any, List


def verify_basic_node(state: Dict[str, Any]) -> Dict[str, Any]:
    claims: List[Dict[str, Any]] = state.get("extracted_claims", [])
    tone_markers = state.get("tone_markers", [])
    numbers = state.get("numbers", [])
    evidence: List[Dict[str, Any]] = state.get("evidence", [])

    claim_results = []
    flags = []

    # Verify each claim against evidence
    for c in claims:
        claim_text = c["claim"].lower()
        claim_words = set(claim_text.split())
        
        # Find relevant evidence for this claim
        matching_evidence = []
        for ev in evidence:
            title = ev.get("title", "").lower()
            title_words = set(title.split())
            
            # Simple keyword overlap check
            overlap = len(claim_words.intersection(title_words))
            if overlap >= 2:  # At least 2 common words
                matching_evidence.append({
                    "source": ev.get("source"),
                    "title": ev.get("title"),
                    "url": ev.get("url"),
                    "date": ev.get("date"),
                    "relevance": ev.get("relevance", "medium")
                })
        
        # Determine status based on evidence
        if len(matching_evidence) >= 2:
            status = "supported"
            confidence = 0.75
            reason = f"Found {len(matching_evidence)} corroborating sources"
        elif len(matching_evidence) == 1:
            status = "partially_supported"
            confidence = 0.55
            reason = "Found 1 corroborating source"
        elif evidence:
            status = "unclear"
            confidence = 0.30
            reason = "No direct corroborating sources found"
        else:
            status = "unverifiable"
            confidence = 0.20
            reason = "No evidence retrieved from news sources"
        
        result = {
            "claim_id": c["claim_id"],
            "claim": c["claim"],
            "status": status,
            "confidence": confidence,
            "reason": reason,
            "evidence_count": len(matching_evidence),
            "sources": [e["source"] for e in matching_evidence[:3]]  # Top 3 sources
        }
        claim_results.append(result)

    # Check for flags
    if tone_markers:
        flags.append("risky_tone_detected")

    if len(numbers) >= 2:
        flags.append("numeric_claim_present_check_needed")
    
    if not evidence:
        flags.append("no_evidence_retrieved")

    # Calculate overall confidence
    if claim_results:
        avg_confidence = sum(c["confidence"] for c in claim_results) / len(claim_results)
    else:
        avg_confidence = 0.20

    # Determine overall status
    if avg_confidence >= 0.70 and not flags:
        overall_status = "verified"
    elif avg_confidence >= 0.50:
        overall_status = "partially_verified"
    elif flags:
        overall_status = "needs_review"
    else:
        overall_status = "unverifiable"

    verification_result = {
        "overall_status": overall_status,
        "claim_results": claim_results,
        "confidence": round(avg_confidence, 2),
        "evidence_count": len(evidence),
    }

    return {
        "verification_result": verification_result,
        "post_safety_flags": flags,
    }
