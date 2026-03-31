from typing import Dict, Any


def ingest_node(state: Dict[str, Any]) -> Dict[str, Any]:
    payload = state.get("input", {})
    text = payload.get("text", "") or ""
    url = payload.get("url", "") or ""
    headline = payload.get("headline", "") or ""

    input_type = "text"
    if url:
        input_type = "url"
    elif headline and text:
        input_type = "article"

    normalized_text = f"{headline}\n\n{text}".strip()

    return {
        "input_type": input_type,
        "source_url": url,
        "normalized_text": normalized_text,
    }