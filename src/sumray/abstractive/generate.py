from functools import lru_cache

from transformers import AutoModelForSeq2SeqLM, AutoTokenizer

MODEL = "csebuetnlp/mT5_multilingual_XLSum"


@lru_cache(maxsize=1)
def get_model():
    tokenizer = AutoTokenizer.from_pretrained(MODEL, use_fast=False)
    return tokenizer, AutoModelForSeq2SeqLM.from_pretrained(MODEL)


def generate(text: str) -> str:
    tokenizer, model = get_model()
    inputs = tokenizer(text, return_tensors="pt", truncation=True, max_length=512)
    output = model.generate(**inputs, max_length=128, num_beams=4, no_repeat_ngram_size=2)
    return tokenizer.decode(output[0], skip_special_tokens=True)
