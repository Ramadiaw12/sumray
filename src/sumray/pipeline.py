from sumray.multidoc.select import select
from sumray.schemas import Sentence


def summarize(sentences: list[Sentence], k: int = 3) -> list[Sentence]:
    chosen = select(sentences, k)
    return sorted(chosen, key=lambda s: (s.doc_id, s.position))
