import os
import ssl
import requests
import certifi
from dotenv import load_dotenv
load_dotenv()

# Set SSL certificate environment variable
os.environ['SSL_CERT_FILE'] = certifi.where()
os.environ['REQUESTS_CA_BUNDLE'] = certifi.where()

SERPAPI_URL = "https://serpapi.com/search"

def get_news_from_serpapi(
    keyword: str,
    lang: str = "eng",
    country: str = "in",
    count: int = 5,
    sort_mode: str = "relevance",
):
    api_key = os.getenv("SERPAPI_KEY")
    if not api_key:
        raise ValueError("SERPAPI_KEY not set in environment")

    hl = "en" if lang.lower() in {"eng", "en"} else "en"
    so = "1" if sort_mode == "date" else "0"

    params = {
        "engine": "google",
        "tbm": "nws",
        "q": keyword,
        "gl": country,
        "hl": hl,
        "so": so,
        "no_cache": "true",
        "api_key": api_key,
        "output": "json",
    }

    # Temporary workaround for SSL certificate issues on macOS
    # WARNING: This disables SSL verification and should only be used for testing
    # For production, you need to properly install SSL certificates
    response = requests.get(SERPAPI_URL, params=params, timeout=30, verify=False)
    response.raise_for_status()
    data = response.json()

    if "error" in data:
        raise RuntimeError(data["error"])

    results = []
    for item in data.get("news_results", [])[:count]:
        results.append({
            "title": item.get("title"),
            "url": item.get("link"),
            "source": item.get("source"),
            "date": item.get("date"),
        })

    return results
