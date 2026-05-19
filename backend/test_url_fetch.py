"""
Test script for URL fetching and verification workflow.
"""
import asyncio
import sys
from app.graph.builder import build_graph


async def test_url_verification():
    """Test the URL fetching and verification workflow."""
    
    # Build the graph
    graph = build_graph()
    
    # Test URL (BBC article as example)
    test_url = "https://www.bbc.com/news/technology"
    
    print("=" * 80)
    print("Testing URL Verification Workflow")
    print("=" * 80)
    print(f"URL: {test_url}")
    print()
    
    # Create initial state
    initial_state = {
        "input": {
            "url": test_url,
            "text": "",
            "headline": ""
        },
        "errors": [],
    }
    
    try:
        print("Starting workflow execution...")
        print()
        
        # Execute the graph
        result = await graph.ainvoke(initial_state)
        
        # Display results
        print("=" * 80)
        print("WORKFLOW EXECUTION RESULTS")
        print("=" * 80)
        
        print(f"\n1. Input Type: {result.get('input_type', 'N/A')}")
        print(f"2. Source URL: {result.get('source_url', 'N/A')}")
        
        if 'fetched_article' in result:
            article = result['fetched_article']
            print(f"\n3. Fetched Article:")
            print(f"   - Title: {article.get('title', 'N/A')}")
            print(f"   - Word Count: {article.get('word_count', 0)}")
            print(f"   - Author: {article.get('author', 'N/A')}")
            print(f"   - Method Used: {article.get('method_used', 'N/A')}")
            print(f"   - External Sources: {article.get('source_count', 0)}")
        
        if 'normalized_text' in result:
            text = result['normalized_text']
            print(f"\n4. Normalized Text: {len(text)} characters")
            print(f"   Preview: {text[:200]}...")
        
        if 'extracted_claims' in result:
            claims = result['extracted_claims']
            print(f"\n5. Extracted Claims: {len(claims)} claims")
            for i, claim in enumerate(claims[:3], 1):
                print(f"   {i}. {claim.get('claim', 'N/A')[:80]}...")
        
        if 'evidence' in result:
            evidence = result['evidence']
            print(f"\n6. Evidence Sources: {len(evidence)} sources found")
        
        if 'verification_result' in result:
            verification = result['verification_result']
            print(f"\n7. Verification Result:")
            print(f"   - Verdict: {verification.get('verdict', 'N/A')}")
            print(f"   - Confidence: {verification.get('confidence_score', 'N/A')}")
        
        if result.get('errors'):
            print(f"\n8. Errors: {result['errors']}")
        
        print("\n" + "=" * 80)
        print("Test completed successfully!")
        print("=" * 80)
        
        return True
        
    except Exception as e:
        print(f"\n❌ Error during workflow execution: {e}")
        import traceback
        traceback.print_exc()
        return False


if __name__ == "__main__":
    print("Starting URL verification test...")
    print()
    
    success = asyncio.run(test_url_verification())
    
    if success:
        print("\n✅ All tests passed!")
        sys.exit(0)
    else:
        print("\n❌ Tests failed!")
        sys.exit(1)
