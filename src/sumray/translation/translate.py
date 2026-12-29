from functools import lru_cache

from transformers import AutoModelForSeq2SeqLM, AutoTokenizer

MODEL = "facebook/nllb-200-distilled-600M"
CODES = {"fr": "fra_Latn", "en": "eng_Latn"}


@lru_cache(maxsize=1)
def get_model():
    return AutoTokenizer.from_pretrained(MODEL), AutoModelForSeq2SeqLM.from_pretrained(MODEL)


def translate(text: str, source: str, target: str) -> str:
    if source == target:
        return text
    tokenizer, model = get_model()
    tokenizer.src_lang = CODES[source]
    inputs = tokenizer(text, return_tensors="pt", truncation=True, max_length=512)
    output = model.generate(
        **inputs,
        forced_bos_token_id=tokenizer.convert_tokens_to_ids(CODES[target]),
        max_length=512,
    )
    return tokenizer.batch_decode(output, skip_special_tokens=True)[0]
