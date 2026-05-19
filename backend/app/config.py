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

# Ollama (local LLM) — findings summary
OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3")
OLLAMA_TIMEOUT = float(os.getenv("OLLAMA_TIMEOUT", "120"))
MAX_CHARS_PER_ARTICLE_SUMMARY = int(os.getenv("MAX_CHARS_PER_ARTICLE_SUMMARY", "2000"))
SUMMARY_MAX_WORDS = int(os.getenv("SUMMARY_MAX_WORDS", "200"))
