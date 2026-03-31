"""
NewsAPI.ai - Query-driven fetch using query_processing.py
Usage: python newsapi.py "your plain english query here"
"""

import os
import sys
from dotenv import load_dotenv
from eventregistry import (
    EventRegistry, QueryArticlesIter, QueryEventsIter,
    ReturnInfo, ArticleInfoFlags
)
from query_processor import preprocess_query

# ── Load API key ──────────────────────────────────────────────────────────────
load_dotenv()
API_KEY = os.getenv("NEWSAPI_KEY")
if not API_KEY:
    raise EnvironmentError("NEWSAPI_KEY not found in .env file.")

er = EventRegistry(apiKey=API_KEY, allowUseOfArchive=False)

# ── Helpers ───────────────────────────────────────────────────────────────────
def divider(char="─", width=62):
    print(char * width)

def print_articles(articles, enrich):
    if not articles:
        print("\n  No articles found.")
        return
    print()
    for i, art in enumerate(articles, 1):
        divider()
        print(f"  [{i}] {art.get('title', 'No title')}")
        src = art.get("source", {})
        print(f"      Source    : {src.get('title', 'N/A')}")
        print(f"      Date      : {str(art.get('dateTime', 'N/A'))[:10]}")
        if enrich:
            sentiment = art.get("sentiment")
            if sentiment is not None:
                bar = "🟢" if sentiment > 0.1 else ("🔴" if sentiment < -0.1 else "🟡")
                print(f"      Sentiment : {bar} {sentiment:.2f}")
            categories = [c.get("label", "") for c in art.get("categories", [])[:3]]
            if categories:
                print(f"      Categories: {', '.join(categories)}")
            concepts = []
            for c in art.get("concepts", [])[:4]:
                lbl = c.get("label", {})
                concepts.append(lbl.get("eng", "") if isinstance(lbl, dict) else str(lbl))
            if any(concepts):
                print(f"      Concepts  : {', '.join(filter(None, concepts))}")
        print(f"      URL       : {art.get('url', 'N/A')}")
    divider()

# ── Main ──────────────────────────────────────────────────────────────────────
def main():
    # Accept query from CLI arg or prompt once
    if len(sys.argv) > 1:
        user_query = " ".join(sys.argv[1:])
    else:
        user_query = input("Enter your query: ").strip()

    if not user_query:
        print("❌ No query provided.")
        sys.exit(1)

    # ── Preprocess ────────────────────────────────────────────────────────────
    params = preprocess_query(user_query)
    params["sort"] = "date"

    divider("═")
    print(f"  Query      : {user_query!r}")
    print(f"  Keyword    : {params['keyword'] or '(none)'}")
    print(f"  Date from  : {params['date_from'] or '(none)'}")
    print(f"  Date to    : {params['date_to'] or '(none)'}")
    divider("═")

    if not params["keyword"]:
        print("❌ Preprocessor could not extract any keywords. Try a more specific query.")
        sys.exit(1)

    # ── Fetch ─────────────────────────────────────────────────────────────────
    kwargs = {
        "lang":     params["lang"],
        "keywords": params["keyword"],
    }
    if params.get("location"):
        loc_uri = er.getLocationUri(params["location"])
        if loc_uri:
            kwargs["sourceLocationUri"] = loc_uri
            print(f"  [newsapi] location URI  : {loc_uri}")
    if params["date_from"]:
        kwargs["dateStart"] = params["date_from"]
    if params["date_to"]:
        kwargs["dateEnd"] = params["date_to"]

    print("  Searching...\n")
    try:
        q = QueryArticlesIter(**kwargs)
        return_info = ReturnInfo(
            articleInfo=ArticleInfoFlags(sentiment=True, concepts=True, categories=True)
        )
        articles = list(q.execQuery(er, sortBy=params["sort"], maxItems=params["count"], returnInfo=return_info))
        print(f"  ✅ Retrieved {len(articles)} article(s).")
        print_articles(articles, enrich=True)
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    main()