from sumray.extractive.rank import score_sentences
from sumray.multidoc.select import select
from sumray.schemas import Sentence


def summarize(sentences: list[Sentence], k: int = 3, method: str = "textrank") -> list[Sentence]:
    chosen = select(score_sentences(sentences, method), k)
    return sorted(chosen, key=lambda s: (s.doc_id, s.position))
