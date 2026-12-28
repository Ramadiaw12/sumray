import sys

from sumray.abstractive.generate import generate
from sumray.ingestion.loader import load
from sumray.pipeline import summarize
from sumray.translation.translate import translate

target = "fr"
sentences = [s for path in sys.argv[1:] for s in load(path)]
chosen = summarize(sentences, k=5)

print("--- Extractif (avec sources) ---")
for s in chosen:
    print(f"[{s.doc_id}, p.{s.page}] {s.text}")

text = " ".join(translate(s.text, s.lang, target) for s in chosen)
print("\n--- Abstractif ---")
print(generate(text))
