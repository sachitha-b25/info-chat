# URL Verification Feature - Integration Guide

## Overview
The system now supports URL input for article verification. Users can paste an article URL, and the system will:
1. Fetch the article content automatically
2. Extract metadata (title, author, word count, etc.)
3. Process the content through the same verification pipeline
4. Display the source article information in the results

## Backend Changes

### 1. New Node: `fetch_url.py`
**Location:** `backend/app/nodes/fetch_url.py`

**Purpose:** Fetches and extracts article content from URLs

**Features:**
- Uses the existing `article_fetcher` service
- Supports both HTTP requests (httpx) and JavaScript rendering (Playwright)
- Extracts comprehensive metadata:
  - Title
  - Author
  - Word count
  - Description
  - Published date
  - External sources count
  - Fetch method used

**State Updates:**
- `normalized_text`: Extracted article content
- `fetched_article`: Complete article metadata
- `source_url`: Original URL

### 2. Updated Graph Builder
**Location:** `backend/app/graph/builder.py`

**Changes:**
- Added conditional routing after the `ingest` node
- Routes to `fetch_url` node if `input_type == "url"`
- Routes directly to `preprocess` for text inputs
- Maintains the same verification pipeline after fetch

**Workflow:**
```
URL Input:  START → ingest → fetch_url → preprocess → serpapi → verify_basic → generate_answer → END
Text Input: START → ingest → preprocess → serpapi → verify_basic → generate_answer → END
```

### 3. Updated State
**Location:** `backend/app/graph/state.py`

**New Fields:**
- `fetched_article`: Dict containing article metadata
- `source_url`: String for the original URL

### 4. API Response
**Location:** `backend/app/api/routes_verify.py`

**Response Structure:**
```json
{
  "result": {
    "verdict": "verified",
    "confidence": 0.85,
    "sources": [...],
    ...
  },
  "full_state": {
    "input_type": "url",
    "source_url": "https://...",
    "fetched_article": {
      "title": "Article Title",
      "author": "Author Name",
      "word_count": 1500,
      "method_used": "httpx",
      "source_count": 10,
      "description": "...",
      "published_date": "2026-03-31"
    },
    ...
  }
}
```

## Frontend Changes

### 1. Updated SummaryTab
**Location:** `frontend/src/components/verification/SummaryTab.jsx`

**New Feature:** "Article Source" section displays when URL input is used

**Shows:**
- Article title with clickable URL
- Word count
- Author name
- Fetch method (httpx/playwright)
- Number of external sources found
- Article description

**Visual Design:**
- Blue-themed card (bg-blue-50, border-blue-200)
- Grid layout for metadata
- Responsive design

### 2. Updated DetailsTab
**Location:** `frontend/src/components/verification/DetailsTab.jsx`

**New Section:** "URL Fetch Details" appears first when URL is used

**Displays:**
- Full source URL (clickable)
- Article title
- Comprehensive metrics grid:
  - Word count
  - Fetch method
  - External sources
- Author information
- Published date
- Article description
- Fetch status indicator (✓ Success / ✗ Failed)

### 3. Updated VerificationInput
**Location:** `frontend/src/components/verification/VerificationInput.jsx`

**Changes:**
- Updated placeholder text: "Enter claim, question, or article URL..."
- Updated helper text: "Enter text to verify or paste an article URL • Press Enter to verify"

## Usage Examples

### Example 1: BBC Article
```
Input: https://www.bbc.com/news/articles/c3ewyyjjzkwo
Result: 
- Fetches article about dragon fruit in India
- Extracts 1,058 words
- Identifies external sources
- Processes through verification pipeline
```

### Example 2: Tech Article
```
Input: https://www.bbc.com/news/articles/cq6q66n86qyo
Result:
- Fetches article about entertainment domes
- Extracts 1,112 words
- Shows author, metadata
- Verifies claims with sources
```

## Testing

### Backend Test
```bash
cd backend
python3 test_url_fetch.py
```

**Expected Output:**
- URL fetch details
- Article extraction results
- Normalized text preview
- Claims extracted
- Evidence sources found
- Full verification results

### Frontend Test
1. Navigate to: http://localhost:3001
2. Paste a news article URL (e.g., BBC, Reuters, CNN)
3. Click "Verify" or press Enter
4. Check the "Summary" tab for Article Source section
5. Check the "Details" tab for URL Fetch Details section

## Technical Details

### URL Detection
**Location:** `backend/app/nodes/ingest.py`

The system automatically detects URLs using regex pattern:
```python
url_pattern = r"https?://[^\s]+"
```

Sets `input_type = "url"` when URL is detected.

### Article Fetching Strategy
1. **First Attempt:** httpx (fast, lightweight)
2. **Fallback:** Playwright (JavaScript rendering)
3. **Error Handling:** Graceful degradation with error messages

### Data Flow
```
User Input (URL)
    ↓
Backend API (/verify)
    ↓
Ingest Node (detect URL)
    ↓
Fetch URL Node (extract content)
    ↓
Preprocessing (normalize text)
    ↓
SerpAPI Search (find evidence)
    ↓
Verification (match claims)
    ↓
Final Answer (generate verdict)
    ↓
API Response (with full_state)
    ↓
Frontend Display (show article info)
```

## Key Features

✅ **Automatic Detection:** URLs are automatically detected
✅ **Metadata Extraction:** Title, author, word count, etc.
✅ **Multiple Fetch Methods:** httpx and Playwright support
✅ **Same Pipeline:** URL content goes through identical verification
✅ **Rich Display:** Frontend shows comprehensive article information
✅ **Error Handling:** Graceful failures with error messages
✅ **Source Tracking:** Original URL preserved and displayed

## Browser Support

The frontend displays article information in:
- **Summary Tab:** High-level article details
- **Details Tab:** Comprehensive fetch statistics
- **Sources Tab:** Same as before (verification sources)
- **Breakdown Tab:** Same as before (claim-by-claim analysis)

## Future Enhancements

Potential improvements:
- PDF article support
- Archive.org URL support
- Batch URL verification
- Article image extraction
- Social media post fetching
- Multi-language article support

## Troubleshooting

### URL Not Fetching
- Check if URL is accessible
- Verify SERPAPI_API_KEY is set
- Check backend logs for errors
- Try a different URL

### Missing Article Info
- Some websites block scraping
- JavaScript-heavy sites may need Playwright
- Check console logs for fetch errors

### Frontend Not Displaying Article Info
- Verify `full_state.fetched_article` exists in API response
- Check browser console for errors
- Ensure `input_type === 'url'` in state

## Support

For issues or questions:
1. Check backend logs: `backend/app/` error messages
2. Check browser console: Frontend errors
3. Review test output: `test_url_fetch.py`
4. Verify environment variables: SERPAPI_API_KEY, OPENAI_API_KEY
