from sumray.evaluation.rouge import evaluate
from sumray.extractive.rank import score_sentences
from sumray.ingestion.loader import load


def test_load_et_scores(tmp_path):
    file = tmp_path / "doc.txt"
    file.write_text("Le résumé automatique aide les étudiants. "
                    "Le résumé automatique aide aussi les chercheurs.", encoding="utf-8")
    for method in ("tfidf", "textrank"):
        scored = score_sentences(load(str(file)), method)
        assert len(scored) == 2
        assert all(0 <= s.score <= 1 for s in scored)


def test_rouge_identique():
    assert evaluate("Un résumé fidèle.", "Un résumé fidèle.")["rouge1"] == 1.0
