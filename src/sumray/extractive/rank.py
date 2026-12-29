# TF-IDF et TextRank: ici, il implémente le mécanisme de classement des phrases (Sentence Ranking) utilisé dans le résumé extractif
#attribuer un score d'importance à chaque phrase d'un document pour permettre au système de sélectionner les phrases les plus pertinentes dans le résumé final
from dataclasses import replace

import networkx as nx
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from spacy.lang.en.stop_words import STOP_WORDS as EN
from spacy.lang.fr.stop_words import STOP_WORDS as FR

from sumray.schemas import Sentence


def score_sentences(sentences: list[Sentence], method: str = "textrank") -> list[Sentence]:
    vectorizer = TfidfVectorizer(stop_words=list(FR | EN))
    try:
        matrix = vectorizer.fit_transform([s.text for s in sentences])
    except ValueError:                        # aucun mot utile
        return [replace(s, score=1.0) for s in sentences]

    if method == "tfidf":
        # poids moyen des mots de chaque phrase
        raw = np.asarray(matrix.sum(axis=1)).ravel() / np.maximum(matrix.getnnz(axis=1), 1)
    else:
        # TextRank : graphe des ressemblances, puis PageRank
        similarity = (matrix @ matrix.T).toarray()
        np.fill_diagonal(similarity, 0)
        ranks = nx.pagerank(nx.from_numpy_array(similarity))
        raw = np.array([ranks[i] for i in range(len(sentences))])

    top = raw.max() or 1.0                    # notes entre 0 et 1
    return [replace(s, score=float(v / top)) for s, v in zip(sentences, raw)]
