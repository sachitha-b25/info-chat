from typing import List, Dict, Any


class GDELTService:
    def search_articles(self, query: str, max_records: int = 5) -> List[Dict[str, Any]]:
        # placeholder until real integration
        return [
            {
                "title": "Stub evidence result",
                "url": "https://example.com",
                "snippet": f"Placeholder evidence for query: {query}",
                "source": "stub"
            }
        ]