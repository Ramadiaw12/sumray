
import tempfile
from pathlib import Path

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from sumray.abstractive.generate import generate
from sumray.ingestion.loader import load
from sumray.pipeline import summarize
from sumray.schemas import Sentence
from sumray.translation.translate import translate


app = FastAPI(title="SUMRAY")


class SummaryRequest(BaseModel):
    sentences: list[Sentence] = Field(min_length=1)
    k: int = Field(default=3, ge=1)


@app.post("/summarize")
def create_summary(request: SummaryRequest) -> list[Sentence]:
    return summarize(request.sentences, request.k)


@app.post("/resumer")
def upload_summary(
    files: list[UploadFile] = File(...),
    k: int = Form(5, ge=1, le=20),
    abstract: bool = Form(False),
    target: str = Form("fr", pattern="^(fr|en)$"),
):
    sentences = []

    with tempfile.TemporaryDirectory() as folder:
        for upload in files:
            name = Path(upload.filename).name

            if Path(name).suffix.lower() not in (".pdf", ".txt"):
                raise HTTPException(
                    400, f"{name} : seuls PDF et TXT sont acceptés"
                )

            path = Path(folder) / name
            path.write_bytes(upload.file.read())

            try:
                sentences += load(str(path))
            except Exception as error:
                raise HTTPException(
                    400, f"{name} : lecture impossible ({error})"
                )

    if not sentences:
        raise HTTPException(400, "Aucun texte trouvé")

    chosen = summarize(sentences, k)
    text = None

    if abstract:
        text = generate(
            " ".join(translate(s.text, s.lang, target) for s in chosen)
        )

    return {"sentences": chosen, "abstract": text}


app.mount("/", StaticFiles(directory="frontend", html=True), name="web")
