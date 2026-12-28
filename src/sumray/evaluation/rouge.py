import re

from rouge_score import rouge_scorer


class Tokenizer:
    def tokenize(self, text: str) -> list[str]:
        return re.findall(r"\w+", text.lower())


def evaluate(reference: str, summary: str) -> dict[str, float]:
    scorer = rouge_scorer.RougeScorer(["rouge1", "rougeL"], tokenizer=Tokenizer())
    return {name: s.fmeasure for name, s in scorer.score(reference, summary).items()}
