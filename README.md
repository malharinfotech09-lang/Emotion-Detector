# EmotiSense — Emotion Detector using NLP & Emoji Mapping

A lightweight, responsive emotion detector built with Python, basic natural language processing, and an interactive animated web interface. It recognizes English emotion keywords and phrases, maps them to emojis, and displays a real-time emotion breakdown.

## Features

- Live analysis as you type, plus a manual Analyze button.
- Six emotions: joy, sadness, anger, fear, surprise and calm; neutral fallback.
- Animated emoji, animated score bars and interactive example prompts.
- Explainable keyword matches, basic negation handling and intensity weighting.
- Mobile-friendly layout and reduced-motion support.
- Python JSON API with zero third-party dependencies.
- Static browser fallback that supports GitHub Pages.

## Run locally

Requires Python 3.9 or later.

```bash
python app.py
```

Open [http://localhost:8000](http://localhost:8000). To use a different port, run `python app.py --port 8080`.

## GitHub Pages demo

1. Create an empty GitHub repository, then push this project's contents to it.
2. Open the repository's **Settings → Pages**.
3. Choose **Deploy from a branch**, select `main` and the `/docs` folder, and save.
4. Open the published URL when GitHub Pages finishes deploying.

GitHub Pages serves static files and cannot execute Python. The demo uses the JavaScript implementation with the same lexicon; running `app.py` locally also calls the Python API.

## How detection works

1. Normalize and tokenize the English text.
2. Match words and multiword phrases using the shared weighted lexicon.
3. Skip matches with nearby negation and increase weights with intensifiers.
4. Sum weights for each emotion and choose the highest-scoring category.
5. Return the emoji and each category's share of matched keyword weight.

The percentages are heuristic weight shares, **not calibrated model confidence or psychological measurements**. The detector may miss sarcasm, context, unfamiliar slang, or nuanced mixed emotions. Text with no matches is classified as neutral. Ties use a fixed lexicon order. Text isn't stored by this project.

## Example API request

```bash
curl -X POST http://localhost:8000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"text":"I am so happy today!"}'
```

## Tests

```bash
python -m unittest discover -s tests -v
```

## Repository structure

```
emotion-detector/
├── app.py              # Local development server and JSON API
├── detector.py         # Python NLP engine
├── docs/
│   ├── index.html      # Interactive frontend
│   ├── style.css       # Responsive design and animation
│   ├── app.js          # UI logic + static fallback
│   └── lexicon.json    # Shared keyword lexicon
├── tests/
│   └── test_detector.py
├── .gitignore
└── README.md
```

## Push to GitHub

Create an empty repository named `emotion-detector` on GitHub, then run these commands inside the extracted project folder:

```bash
git init
git add .
git commit -m "Build interactive NLP emotion detector"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/emotion-detector.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.
