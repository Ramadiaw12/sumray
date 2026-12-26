from sumray.multidoc.embeddings import encode
from sumray.multidoc.mmr import mmr
from sumray.schemas import Sentence


def select(sentences: list[Sentence], k: int, lam: float = 0.6) -> list[Sentence]:
    """Choisit k phrases importantes et peu redondantes."""
    vectors = encode([s.text for s in sentences])
    indices = mmr(vectors, [s.score for s in sentences], k, lam)
    return [sentences[i] for i in indices]
