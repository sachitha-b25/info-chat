from pydantic import BaseModel
from typing import Optional


class VerifyRequest(BaseModel):
    text: Optional[str] = ""
    headline: Optional[str] = ""
    url: Optional[str] = ""


class VerifyResponse(BaseModel):
    result: dict