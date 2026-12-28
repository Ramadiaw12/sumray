<<<<<<< HEAD
from fastapi import FastAPI
from pydantic import BaseModel, Field

from sumray.pipeline import summarize
from sumray.schemas import Sentence

app = FastAPI(title="SUMRAY")


class SummaryRequest(BaseModel):
    sentences: list[Sentence] = Field(min_length=1)
    k: int = Field(default=3, ge=1)


@app.post("/summarize")
def create_summary(request: SummaryRequest) -> list[Sentence]:
    return summarize(request.sentences, request.k)
=======

from fastapi.staticfiles import StaticFiles

app.mount("/", StaticFiles(directory="web", html=True), name="web")
>>>>>>> bdc7a2e ( create l'interface for sumray)
