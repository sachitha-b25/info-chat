import re
from typing import Dict, Any


def preprocess_node(state: Dict[str, Any]) -> Dict[str, Any]:
    text = state.get("normalized_text", "")

    sentences = [s.strip() for s in re.split(r"[.!?]\s+", text) if s.strip()]
    extracted_claims = [{"claim": s, "claim_id": i + 1} for i, s in enumerate(sentences[:10])]

    numbers = re.findall(r"\b\d+(?:\.\d+)?(?:[MmBbKk]|million|billion)?\b", text)
    dates = re.findall(r"\b(?:\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{4})\b", text)

    tone_markers = []
    lower = text.lower()
    risky_words = ["guaranteed", "confirmed", "breaking", "massive", "shocking", "officially proven"]
    for word in risky_words:
        if word in lower:
            tone_markers.append(word)

    return {
        "extracted_claims": extracted_claims,
        "numbers": numbers,
        "dates": dates,
        "tone_markers": tone_markers,
        "entities": [],  # add NER later
    }