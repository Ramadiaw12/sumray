# avec ce fichier 
from sumray.multidoc.select import select
from sumray.schemas import Sentence

phrases = [
    Sentence("Le modèle réduit le temps de lecture.", "doc1", 1, 0, "fr", 0.9),
    Sentence("Ce modèle permet de lire plus vite.", "doc2", 1, 0, "fr", 0.85),
    Sentence("The model cuts reading time.", "doc3", 1, 0, "en", 0.8),
    Sentence("L'évaluation utilise la métrique ROUGE.", "doc1", 2, 1, "fr", 0.6),
    Sentence("Le wolof manque de données d'entraînement.", "doc2", 3, 1, "fr", 0.5),
]

import sys
lam = float(sys.argv[1]) if len(sys.argv) > 1 else 0.6
for s in select(phrases, k=3, lam=lam):
    print(f"[{s.doc_id}, p.{s.page}] {s.text}")
