# EmotiSense — Emotion Detector with Animated Emoji Mapping

A lightweight Python NLP application with a colourful, responsive web frontend. It detects emotions from English text and maps them to bouncing emojis in real time.

## Features
- Live analysis and manual Detect button
- Six emotions: joy, sadness, anger, fear, surprise and calm, with neutral fallback
- Bouncing emojis, glowing gradient glass panels, rotating rings, confetti bursts, animated score bars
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

Create an empty repository named `emotion-detector` on GitHub. In the extracted project folder:

```bash
git init
git add .
git commit -m "Build colourful animated NLP emotion detector"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/emotion-detector.git
git push -u origin main
```

Replace YOUR_USERNAME with your own GitHub username.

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
