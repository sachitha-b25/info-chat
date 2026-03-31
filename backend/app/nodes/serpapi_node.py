import asyncio
from typing import Dict, Any, List
from app.services.serpapi_service import get_news_from_serpapi
from app.services.article_fetcher import fetch_articles_parallel
from app.config import MAX_ARTICLES_TO_SCRAPE


async def serpapi_node(state: Dict[str, Any]) -> Dict[str, Any]:
    """
    Fetches evidence from news sources using SerpAPI based on extracted claims.
    """
    claims: List[Dict[str, Any]] = state.get("extracted_claims", [])
    entities: List[str] = state.get("entities", [])
    
    evidence = []
    
    # Use claims as search keywords (limit to top 3 to avoid too many API calls)
    search_terms = []
    
    # Add claims as search terms
    for claim in claims[:3]:
        claim_text = claim.get("claim", "").strip()
        if claim_text and len(claim_text) > 10:  # Only search meaningful claims
            search_terms.append(claim_text)
    
    # Add entities as additional search terms if available
    if entities:
        search_terms.extend(entities[:2])
    
    # Fallback: use the full normalized text if no claims extracted
    if not search_terms:
        normalized_text = state.get("normalized_text", "")
        if normalized_text:
            # Use first 100 chars as search term
            search_terms.append(normalized_text[:100])
    
    # Fetch news for each search term
    for idx, term in enumerate(search_terms[:2]):  # Limit to 2 searches to avoid too many API calls
        try:
            news_results = get_news_from_serpapi(
                keyword=term,
                count=5,  # Get top 5 results per search to ensure at least 5 total
                sort_mode="relevance"
            )
            
            # Add search term context to each result
            for article in news_results:
                article["search_term"] = term
                article["search_id"] = idx + 1
                article["relevance"] = "high" if idx == 0 else "medium"
            
            evidence.extend(news_results)
            
        except Exception as e:
            # Log error but continue with other searches
            state.get("errors", []).append(f"SerpAPI search failed for '{term[:50]}': {str(e)}")
    
    # Scrape article content in parallel for top N articles
    if evidence:
        # Collect URLs to scrape
        urls_to_scrape = [article.get("url") for article in evidence if article.get("url")]
        
        if urls_to_scrape:
            try:
                # Fetch articles in parallel
                scraped_articles = await fetch_articles_parallel(
                    urls_to_scrape,
                    max_articles=MAX_ARTICLES_TO_SCRAPE
                )
                
                # Merge scraped content with SerpAPI metadata
                for i, article in enumerate(evidence[:len(scraped_articles)]):
                    scraped_data = scraped_articles[i]
                    
                    # Update article with scraped content
                    article["scraped_content"] = scraped_data.get("content", "")
                    article["scraped_word_count"] = scraped_data.get("word_count", 0)
                    article["scraped_description"] = scraped_data.get("description", "")
                    article["scraped_author"] = scraped_data.get("author", "")
                    article["scraped_published_date"] = scraped_data.get("published_date", "")
                    article["image_count"] = scraped_data.get("image_count", 0)
                    article["source_count"] = scraped_data.get("source_count", 0)
                    article["external_sources"] = scraped_data.get("sources", [])
                    article["scrape_method"] = scraped_data.get("method_used", "")
                    article["scrape_success"] = scraped_data.get("success", False)
                    article["scrape_error"] = scraped_data.get("error")
                    
            except Exception as e:
                # Log error but continue with SerpAPI metadata
                state.get("errors", []).append(f"Article scraping failed: {str(e)}")
    
    return {
        "evidence": evidence,
    }
