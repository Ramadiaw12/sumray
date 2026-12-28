import numpy as np


def mmr(vectors: np.ndarray, scores: list[float], k: int, lam: float = 0.6) -> list[int]:
    """Renvoie les indices des k phrases choisies."""
    similarity = vectors @ vectors.T      # similarité cosinus (vecteurs normalisés)
    selected: list[int] = []
    candidates = list(range(len(scores)))

    while candidates and len(selected) < k:
        def value(i):
            redundancy = max((similarity[i, j] for j in selected), default=0.0)
            return lam * scores[i] - (1 - lam) * redundancy

        best = max(candidates, key=value)
        selected.append(best)
        candidates.remove(best)

    return selected
