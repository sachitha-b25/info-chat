import re
from datetime import datetime, timedelta

# ---------- STOPWORDS ---------- #

STOPWORDS = {
    "is","it","true","that","are","the","a","an","really","there","any",
    "in","on","at","of","for","to","from","by","about","as",
    "when","what","why","how","did","does","do","will","would","can","could",
    "should","has","have","had","be","been","being",
    "my","your","his","her","their","our",
    "saying","said","told","heard","rumor","claim",
    "current","latest","news","update","happening",
    # time words that were leaking into keywords
    "today","yesterday","tomorrow","week","last","next","this",
}

# ---------- SEMANTIC MAP ---------- #

SEMANTIC_MAP = {
    "corrupted":  ["malware", "security", "vulnerability", "compromised"],
    "problem":    ["issue", "crisis", "shortage"],
    "crisis":     ["issue", "shortage", "disruption"],
    "war":        ["conflict", "attack", "military"],
    "ban":        ["restriction", "policy"],
}

# ---------- LOCATION MAP ---------- #

LOCATION_MAP = {
    "bangalore":  "Bangalore",
    "bengaluru":  "Bangalore",
    "india":      "India",
    "iran":       "Iran",
    "us":         "United States",
    "usa":        "United States",
    "delhi":      "Delhi",
    "mumbai":     "Mumbai",
    "chennai":    "Chennai",
    "hyderabad":  "Hyderabad",
}

# ---------- TIME HANDLING ---------- #

def extract_time(text: str):
    now = datetime.utcnow()

    if "today" in text:
        return now.date().isoformat(), now.date().isoformat()
    if "yesterday" in text:
        d = now - timedelta(days=1)
        return d.date().isoformat(), d.date().isoformat()
    if "last week" in text:
        start = now - timedelta(days=7)
        return start.date().isoformat(), now.date().isoformat()
    if "next week" in text:
        end = now + timedelta(days=7)
        return now.date().isoformat(), end.date().isoformat()

    return None, None

# ---------- CLEANING ---------- #

def clean_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r"is it true|is there|when will|when did|what is|why is|is it", "", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()

# ---------- LOCATION EXTRACTION ---------- #

def extract_location(text: str):
    """Returns (location_string, set_of_location_words_to_exclude)"""
    for k, v in LOCATION_MAP.items():
        # whole-word match only (avoids 'us' matching inside 'house')
        if re.search(rf"\b{k}\b", text):
            return v, k
    return None, None

# ---------- KEYWORD EXTRACTION ---------- #

def extract_keywords(text: str, exclude_words: set) -> list:
    semantic_hits = []
    for key, mapped in SEMANTIC_MAP.items():
        # whole-word match only — prevents "ban" matching inside "bangalore"
        if re.search(rf"\b{key}\b", text):
            semantic_hits.extend(mapped)
            exclude_words.add(key)

    # Remove length filter — "lpg", "oil", "gas" etc. are valid short keywords
    raw_words = re.findall(r"\b[a-zA-Z0-9]+\b", text)
    raw_terms = [
        w for w in raw_words
        if w not in STOPWORDS and w not in exclude_words and len(w) > 1  # only skip single chars
    ]

    seen = set()
    final = []
    for w in (raw_terms + semantic_hits):
        if w not in seen:
            seen.add(w)
            final.append(w)

    return final

# ---------- MAIN FUNCTION ---------- #

def preprocess_query(
    user_query: str,
    count: int = 3,
    mode: str = "1",
    lang: str = "eng"
):
    clean = clean_text(user_query)

    # Extract location first so we can exclude it from keywords
    location, location_key = extract_location(clean)
    exclude = set()
    if location_key:
        exclude.add(location_key)

    keywords = extract_keywords(clean, exclude)
    date_start, date_end = extract_time(clean)

    # Build a clean space-separated keyword string (NewsAPI handles OR internally)
    keyword_str = " ".join(keywords)

    count = max(1, min(count, 100 if mode == "1" else 50))

    result = {
        "keyword":   keyword_str,
        "location":  location,       # now separate — use for sourceLocationUri
        "concept":   None,
        "category":  None,
        "date_from": date_start,
        "date_to":   date_end,
        "lang":      lang,
        "count":     count,
    }

    # Debug print so you can see what was extracted
    print(f"  [preprocessor] keywords : {keyword_str!r}")
    print(f"  [preprocessor] location : {location}")
    print(f"  [preprocessor] dates    : {date_start} → {date_end}")

    return result