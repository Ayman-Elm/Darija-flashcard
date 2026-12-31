# Darija flashcards

A flashcard app for learning Moroccan Darija, with sound and spaced repetition.

- 261 words and phrases in 12 decks: greetings, phrases, questions, people and pronouns, numbers, family, food and drink, verbs, time and days, describing words, places and things, colours
- Each card shows the word in Latin letters (chat style: 3 = ع, 7 = ح, ch = ش …) and in Arabic script, with the English meaning and notes on the back
- Sound on every card: your own recording if you made one, otherwise the device's Arabic voice
- Record your own pronunciation, or a native speaker's, for any card
- Spaced repetition (Leitner boxes: 1, 2, 4, 8, 16 and 32 days); missed cards come back in the same session
- Daily limit on new words, a streak, a 14-day review chart and progress for each deck
- Darija → English and English → Darija modes
- Quiz: multiple-choice tests (Darija → English, English → Darija or listening) on any deck, with a score and a list of missed words to practise again. Quizzes don't change the review schedule
- Made for phones: swipe an answered card left for *Again* or right for *Good*
- Installable on a phone home screen and works offline (PWA)

No build step and no dependencies: plain HTML, CSS and JavaScript.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole app: vocabulary, interface and logic |
| `manifest.webmanifest` | App name, colours and icons for installing on a phone |
| `sw.js` | Service worker that caches the app for offline use |
| `icons/` | App icons (SVG, 192 px, 512 px) |
| `.gitlab-ci.yml` | Deploys to GitLab Pages on every push to the default branch |

## Run it locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` directly also works, but offline mode and installing only work when the app is served over http(s).

## Deploy

**GitLab:** push to the default branch. `.gitlab-ci.yml` publishes the app with GitLab Pages, and the URL appears under *Deploy → Pages*.

**GitHub:** push, then go to *Settings → Pages*, choose *Deploy from a branch*, and pick `main` with the `/ (root)` folder.

Then open the URL on your phone and choose *Add to Home Screen* (iPhone: the Share menu in Safari; Android: the Chrome menu).

## Where data is stored

On your own site, progress is saved in the browser's `localStorage` and recordings in IndexedDB, so they stay on that device and in that browser. Clearing the browser's site data deletes them.

When the app runs as an artifact inside Claude, it also syncs progress and recordings to your Claude account and can use Claude's voice. The code checks whether those features are there and quietly skips them on your own site.

## Sound

- **Recording** needs microphone permission and an https address (or `localhost`). Recordings last up to 5 seconds.
- **Generated voice** uses the browser's speech synthesis with an Arabic voice if the device has one (`ar-MA` is preferred, then any `ar-*`). It reads the Arabic script, so some Darija words come out closer to standard Arabic. Native-speaker recordings sound best.

## Adding or changing words

The vocabulary is the `RAW` array near the top of the script in `index.html`. Each entry is:

```js
["deck", "latin", "arabic script", "english", "optional note"]
```

The deck is one of the keys in `DECKS` (`greet`, `phr`, `q`, `pro`, `num`, `fam`, `food`, `verb`, `time`, `adj`, `place`, `col`). Each card's id is built from its deck and Latin spelling, so changing a word's spelling resets that card's progress.

The vocabulary uses common Casablanca/Rabat forms. Darija varies by region, so have a native speaker check it.

## Releasing a new version

After you change `index.html`, bump `CACHE` in `sw.js` (for example from `darija-v2` to `darija-v3`) so phones fetch the new version instead of the cached one.
