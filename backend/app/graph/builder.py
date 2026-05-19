from langgraph.graph import StateGraph, START, END

from app.graph.state import GraphState
from app.nodes.ingest import ingest_node
from app.nodes.fetch_url import fetch_url_node
from app.nodes.preprocess import preprocess_node
from app.nodes.serpapi_node import serpapi_node
from app.nodes.verify_basic import verify_basic_node
from app.nodes.article_summary import article_summary_node
from app.nodes.final_answer import final_answer_node


def should_fetch_url(state: GraphState) -> str:
    """
    Conditional routing: fetch URL content if input_type is 'url',
    otherwise skip directly to preprocessing.
    """
    input_type = state.get("input_type", "")
    if input_type == "url":
        return "fetch_url"
    return "preprocess"


def build_graph():
    workflow = StateGraph(GraphState)

    # Add nodes
    workflow.add_node("ingest", ingest_node)
    workflow.add_node("fetch_url", fetch_url_node)
    workflow.add_node("preprocess", preprocess_node)
    workflow.add_node("serpapi", serpapi_node)
    workflow.add_node("verify_basic", verify_basic_node)
    workflow.add_node("article_summary", article_summary_node)
    workflow.add_node("generate_answer", final_answer_node)

    # Add edges
    workflow.add_edge(START, "ingest")
    
    # Conditional routing after ingest
    workflow.add_conditional_edges(
        "ingest",
        should_fetch_url,
        {
            "fetch_url": "fetch_url",
            "preprocess": "preprocess"
        }
    )
    
    # After fetch_url, continue to preprocess
    workflow.add_edge("fetch_url", "preprocess")
    
    # Continue with normal flow
    workflow.add_edge("preprocess", "serpapi")
    workflow.add_edge("serpapi", "verify_basic")
    workflow.add_edge("verify_basic", "article_summary")
    workflow.add_edge("article_summary", "generate_answer")
    workflow.add_edge("generate_answer", END)

    return workflow.compile()
