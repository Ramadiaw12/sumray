from dataclasses import dataclass

@dataclass
class Sentence:
    text: str
    doc_id: str          # de quel document vient la phrase
    page: int            # pour retrouver la source
    position: int        # ordre dans le document
    lang: str            # "fr" ou "en"
    score: float = 0.0   # importance, remplie par l'extractif