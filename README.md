# Darija Flashcards

Flashcards with sound for learning Moroccan Darija. Plain HTML/CSS/JS — no build step, so it deploys as-is to GitHub Pages and becomes a PWA in Week 4.

## Run it

`fetch('cards.json')` needs a server (opening `index.html` directly won't load the cards):

```bash
cd darija-flashcards
python -m http.server 8000
# open http://localhost:8000
```

To try it on your phone on the same Wi-Fi: open `http://<your-pc-ip>:8000`.

## Card data model (`cards.json`)

```json
{
  "id": "ch7al",                       // unique, also used for the audio file name
  "category": "questions",             // drives the category filter
  "darija": "ch7al?",                  // Latin/Arabizi spelling
  "arabic": "شحال؟",                   // Arabic script
  "translation": { "en": "how much?", "da": "hvor meget?" },
  "note": { "en": "7 = ح", "da": "7 = ح" },   // optional, shown on the answer side
  "audio": null                        // or "audio/ch7al.mp3"
}
```

## Adding sound

1. Record a native speaker (phone voice memo is fine) — TTS voices mostly speak MSA, not Darija.
2. Save as `audio/<id>.mp3` (or `.m4a`).
3. Set `"audio": "audio/<id>.mp3"` on the card. The ▶ button appears automatically.

## Controls

Tap / Space = flip · swipe / ← → = next/previous · P = play · Shuffle · category filter · Darija→EN / EN→Darija · EN/DA toggle

## December plan

- [x] **Week 1 (1–6 Dec):** stack, data model, flip cards, 20 starter words
- [ ] **Week 2 (7–13 Dec):** record audio, spaced repetition (Leitner boxes) so missed cards come back more
- [ ] **Week 3 (14–20 Dec):** ~200 cards — greetings, numbers, family, food, everyday verbs
- [ ] **Week 4 (21–27 Dec):** stats, daily streak, offline + installable (manifest + service worker)
- [ ] **28–31 Dec:** bug fixes, daily use
