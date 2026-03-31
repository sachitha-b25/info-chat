from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes_verify import router as verify_router

app = FastAPI(title="Info Fortress Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(verify_router, prefix="/api")


@app.get("/health")
def health():
    return {"status": "ok"}