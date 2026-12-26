from sentence_transformers import SentenceTransformer

MODEL_NAME = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"


def encode(texts: list[str]):
    model = SentenceTransformer(MODEL_NAME)
    return model.encode(texts, normalize_embeddings=True)
