# EmotiSense — Neon Arcade Emotion Detector

A lightweight Python NLP application with a midnight-black, electric-lime, responsive web frontend. It detects emotions from English text and maps them to bouncing emojis in real time.

## Features
- Live analysis and manual Detect button
- Six emotions: joy, sadness, anger, fear, surprise and calm, with neutral fallback
- Bouncing emojis, emotion-specific neon glow, rotating rings, confetti bursts, animated score bars
- Interactive samples, live word and character counts, matched keyword chips
- Shared weighted keyword lexicon with phrase matching, basic negation and intensifiers
- Responsive layout and reduced-motion support
- Local Python API and a JavaScript fallback for GitHub Pages

## Run locally (Python 3.9+)
No third-party dependencies required.

```bash
python app.py
```

Open http://localhost:8000 in your browser. To use another port: `python app.py --port 8080`.

## Push to GitHub

To update the existing Emotion-Detector repository without cloning, extract this ZIP into a new empty folder (the folder should contain app.py and docs/ directly). Open it in VS Code and run:

```bash
git init -b main
git remote add origin https://github.com/malharinfotech09-lang/Emotion-Detector.git
git fetch origin
git reset --mixed origin/main
git add app.py detector.py README.md .gitignore docs/index.html docs/style.css docs/app.js docs/lexicon.json tests/test_detector.py
git diff --cached --stat
git commit -m "Upgrade EmotiSense to Neon Arcade"
git push -u origin main
```

Only use the reset command in a freshly extracted folder. Stage the listed files only: the original repository may contain other tracked files absent from this ZIP. Do not use git add . or force-push in this workflow.

## Deploy a free GitHub Pages demo

In the GitHub repository, go to Settings → Pages. Choose Deploy from a branch, select main and /docs, then save. GitHub Pages only serves static frontend files, so its demo runs the browser-based detector. The local Python server calls the Python API and shares the same lexicon.

## API
POST /api/analyze with JSON `{"text":"I feel happy and excited!"}` returns the dominant emotion, emoji, weight shares and matched keywords.

## Tests

```bash
python -m unittest discover -s tests -v
```

## How it works and limitations

The engine normalizes and tokenizes English, matches weighted keywords and phrases, checks nearby negations and intensifiers, and scores each emotion. The percentages show each emotion's share of matched keyword weight, not model confidence or a psychological measurement. It cannot reliably detect sarcasm, nuance, or unfamiliar slang. Ties use lexicon order. Text is not stored.

## Files
- app.py — Python HTTP server and API
- detector.py — Python NLP scoring engine
- docs/index.html — frontend
- docs/style.css — colourful UI and animation
- docs/app.js — real-time input, animation and browser fallback
- docs/lexicon.json — shared lexicon
- tests/test_detector.py — NLP unit tests
