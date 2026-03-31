"""
Application Configuration
"""
import os
from dotenv import load_dotenv

load_dotenv()

# Article Fetching Configuration
MAX_INPUT_CHARS = 15000  # Maximum article content length
MIN_PARA_CHARS = 40      # Minimum paragraph length for extraction
MAX_ARTICLES_TO_SCRAPE = 5  # Top N articles to scrape from search results
ARTICLE_FETCH_TIMEOUT = 20  # Timeout per article in seconds

# API Keys
SERPAPI_KEY = os.getenv("SERPAPI_KEY")
