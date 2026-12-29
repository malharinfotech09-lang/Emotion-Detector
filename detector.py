"""Lightweight, explainable, lexicon-based emotion detection."""
import json
import re
from pathlib import Path

LEXICON = json.loads((Path(__file__).parent / "docs" / "lexicon.json").read_text(encoding="utf-8"))
TOKEN = re.compile(r"[a-z]+(?:'[a-z]+)?")
NEGATIONS = {"not", "never", "no", "don't", "isn't", "wasn't", "aren't", "can't", "didn't", "hardly"}
BOOSTERS = {"very", "really", "extremely", "so", "super", "too", "absolutely"}
ENTRIES = sorted(((tuple(word.split()), key, weight)
                  for key, mood in LEXICON.items() for word, weight in mood["words"].items()),
                 key=lambda item: -len(item[0]))


def detect_emotion(text: str) -> dict:
    """Score English text; select the strongest mood and expose matched terms."""
    tokens = TOKEN.findall(text.lower().replace("’", "'"))
    scores = {key: 0 for key in LEXICON if key != "neutral"}
    matches = []
    i = 0
    while i < len(tokens):
        for phrase, mood, weight in ENTRIES:
            if tuple(tokens[i:i + len(phrase)]) != phrase:
                continue
            context = tokens[max(0, i - 2):i]
            if any(word in NEGATIONS for word in context):
                i += len(phrase)
                break
            value = weight * (1.5 if any(word in BOOSTERS for word in context) else 1)
            scores[mood] += value
            matches.append({"word": " ".join(phrase), "emotion": mood, "weight": value})
            i += len(phrase)
            break
        else:
            i += 1
    total = sum(scores.values())
    dominant = max(scores, key=scores.get) if total else "neutral"
    shares = {key: round(value / total * 100, 1) if total else 0 for key, value in scores.items()}
    return {
        "emotion": dominant,
        "label": LEXICON[dominant]["label"],
        "emoji": LEXICON[dominant]["emoji"],
        "description": LEXICON[dominant]["description"],
        "color": LEXICON[dominant]["color"],
        "scores": shares,
        "matches": matches,
        "word_count": len(tokens),
        "signal": shares.get(dominant, 0),
    }
