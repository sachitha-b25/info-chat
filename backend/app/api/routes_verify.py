from fastapi import APIRouter
from app.schemas.api import VerifyRequest
from app.graph.builder import build_graph

router = APIRouter()
graph = build_graph()


@router.post("/verify")
async def verify_content(payload: VerifyRequest):
    initial_state = {
        "input": payload.model_dump(),
        "errors": [],
    }

    result = await graph.ainvoke(initial_state)
    return {"result": result.get("final_answer", {}), "full_state": result}
