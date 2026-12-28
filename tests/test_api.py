import numpy as np
from fastapi.testclient import TestClient

from sumray.api.main import app


def test_summarize(monkeypatch):
    monkeypatch.setattr("sumray.multidoc.select.encode", lambda texts: np.eye(len(texts)))
    sentence = {"text": "Bonjour.", "doc_id": "doc1", "page": 1, "position": 0, "lang": "fr"}

    response = TestClient(app).post("/summarize", json={"sentences": [sentence], "k": 1})

    assert response.status_code == 200
    assert response.json()[0]["doc_id"] == "doc1"
