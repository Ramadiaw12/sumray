import re
from pathlib import Path

import pymupdf
import spacy
from langdetect import DetectorFactory, detect

from sumray.schemas import Sentence

DetectorFactory.seed = 0  # même résultat à chaque exécution


def read_pages(path: Path) -> list[str]:
    if path.suffix.lower() == ".pdf":
        with pymupdf.open(path) as pdf:
            return [page.get_text() for page in pdf]
    return [path.read_text(encoding="utf-8")]


def clean(text: str) -> str:
    text = re.sub(r"-\n", "", text)          # recolle les mots coupés
    return re.sub(r"\s+", " ", text).strip()


def load(path: str) -> list[Sentence]:
    path = Path(path)
    pages = [clean(p) for p in read_pages(path)]
    lang = detect(" ".join(pages)[:3000])
    if lang not in ("fr", "en"):
        raise ValueError(f"Langue non prise en charge : {lang}")

    nlp = spacy.blank(lang)
    nlp.add_pipe("sentencizer")              # découpage en phrases

    sentences = []
    for number, page in enumerate(pages, start=1):
        for span in nlp(page).sents:
            sentences.append(Sentence(span.text, path.name, number, len(sentences), lang))
    return sentences
