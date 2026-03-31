from langgraph.graph import StateGraph, START, END

from app.graph.state import GraphState
from app.nodes.ingest import ingest_node
from app.nodes.preprocess import preprocess_node
from app.nodes.serpapi_node import serpapi_node
from app.nodes.verify_basic import verify_basic_node
from app.nodes.final_answer import final_answer_node


def build_graph():
    workflow = StateGraph(GraphState)

    workflow.add_node("ingest", ingest_node)
    workflow.add_node("preprocess", preprocess_node)
    workflow.add_node("serpapi", serpapi_node)
    workflow.add_node("verify_basic", verify_basic_node)
    workflow.add_node("generate_answer", final_answer_node)

    workflow.add_edge(START, "ingest")
    workflow.add_edge("ingest", "preprocess")
    workflow.add_edge("preprocess", "serpapi")
    workflow.add_edge("serpapi", "verify_basic")
    workflow.add_edge("verify_basic", "generate_answer")
    workflow.add_edge("generate_answer", END)

    return workflow.compile()
