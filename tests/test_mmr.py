import numpy as np

from sumray.multidoc.mmr import mmr


def test_mmr_evite_les_doublons():
    vectors = np.array([[1.0, 0.0], [1.0, 0.0], [0.0, 1.0]])
    scores = [0.9, 0.8, 0.5]

    assert mmr(vectors, scores, k=2) == [0, 2]
