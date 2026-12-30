"""Explainable weighted keyword NLP with phrase matching and basic negation."""
import json
import re
from pathlib import Path

LEXICON = json.loads((Path(__file__).parent / "docs" / "lexicon.json").read_text(encoding="utf-8"))
TOKEN = re.compile(r"[a-z]+(?:'[a-z]+)?")
NEGATIONS = {"not", "never", "no", "don't", "isn't", "wasn't", "aren't", "can't", "didn't", "hardly"}
BOOSTERS = {"very", "really", "extremely", "so", "super", "too", "absolutely"}
ENTRIES = sorted(((tuple(term.split()), mood, weight) for mood, info in LEXICON.items()
                  for term, weight in info["words"].items()), key=lambda item: -len(item[0]))


def detect_emotion(text: str) -> dict:
    tokens = TOKEN.findall(text.lower().replace("’", "'"))
    scores = {key: 0 for key in LEXICON if key != "neutral"}
    matches = []
    i = 0
    while i < len(tokens):
        for phrase, mood, weight in ENTRIES:
            if tuple(tokens[i:i+len(phrase)]) != phrase:
                continue
            context = tokens[max(0, i-2):i]
            if not NEGATIONS.intersection(context):
                value = weight * (1.5 if BOOSTERS.intersection(context) else 1)
                scores[mood] += value
                matches.append({"word": " ".join(phrase), "emotion": mood, "weight": value})
            i += len(phrase)
            break
        else:
            i += 1
    total = sum(scores.values())
    dominant = max(scores, key=scores.get) if total else "neutral"
    shares = {key: round(value / total * 100, 1) if total else 0 for key, value in scores.items()}
    info = LEXICON[dominant]
    return {"emotion": dominant, **{k: info[k] for k in ("label", "emoji", "description", "color")},
            "scores": shares, "matches": matches, "word_count": len(tokens)}
