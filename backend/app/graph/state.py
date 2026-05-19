from typing import Any, Dict, List, Optional
from typing_extensions import TypedDict


class GraphState(TypedDict, total=False):
    # raw input
    input: Dict[str, Any]

    # normalized content
    normalized_text: str
    input_type: str
    source_url: str

    # fetched article metadata (populated by fetch_url_node)
    fetched_article: Dict[str, Any]

    # extracted structure
    extracted_claims: List[Dict[str, Any]]
    entities: List[str]
    dates: List[str]
    numbers: List[str]
    tone_markers: List[str]

    # retrieval
    retrieved_policies: List[Dict[str, Any]]
    evidence: List[Dict[str, Any]]  # Enhanced with scraped article content
    # Evidence structure:
    # {
    #     "title": str,
    #     "url": str,
    #     "source": str,
    #     "date": str,
    #     "search_term": str,
    #     "search_id": int,
    #     "relevance": str,
    #     "scraped_content": str,
    #     "scraped_word_count": int,
    #     "scraped_description": str,
    #     "scraped_author": str,
    #     "scraped_published_date": str,
    #     "image_count": int,
    #     "source_count": int,
    #     "external_sources": List[str],
    #     "scrape_method": str,
    #     "scrape_success": bool,
    #     "scrape_error": Optional[str]
    # }

    # verification
    verification_result: Dict[str, Any]
    post_safety_flags: List[str]
    human_review: Dict[str, Any]

    # LLM summary of extracted articles (Ollama)
    article_findings_summary: Dict[str, Any]

    # final
    final_answer: Dict[str, Any]

    # meta
    request_id: str
    errors: List[str]
