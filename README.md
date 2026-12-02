# Lingvo

A language-learning web app for Russian and Tajik speakers. Learn English, German or Spanish step by step: short grammar notes, vocabulary with audio, level tests and daily review of the words you get wrong.

**Live:** https://lingvo-three.vercel.app

<p>
  <img src="docs/screen-light.png" alt="Levels screen, light theme" width="250">
  <img src="docs/screen-dark.png" alt="Levels screen, dark theme" width="250">
  <img src="docs/screen-quiz.png" alt="Match-the-pairs question" width="250">
</p>

## Features

- **Three courses:** English, German and Spanish, each with levels A1, A2 and B1. Each level opens once you pass the previous one.
- **Two interface languages:** Russian and Tajik, switched in the header.
- **Lessons:** a short grammar note and 12 words per level, each with a transcription and audio from the browser's speech synthesis.
- **Level tests (8 questions):** three grammar questions plus five built from the level's words. The five generated types are:
  - translate the word
  - reverse translation
  - pick what you hear
  - type the word
  - match the pairs

  Answer options are shuffled. Typed answers accept missing accents and a missing article and then show the correct spelling. Keys `1`–`4` pick an answer and `Enter` moves on.
- **Spaced repetition:** every answered word is scheduled for review after 1, 3, 7, 14 or 30 days, and a mistake sends it back to today. The Review tab shows the words due today and a "my mistakes" list.
- **Pronunciation check:** tap the microphone next to a word, say it, and the app tells you if it was recognized. It uses the browser's speech recognition (Chrome and Safari, not Firefox). Chrome sends the audio to Google's speech service. No points, and it does not affect review.
- **Daily goal and streak:** pick 10, 20 or 30 answers a day (default 20). Every answered test or review question counts, right or wrong, and so does a pronunciation attempt that was recognized. Reaching the goal gives a one-time +20 bonus points per day. Days in a row with the goal reached make a streak, shown with a 7-day strip. Resetting progress clears the streak but keeps the chosen goal.
- **Dictionary:** all words of the course, searchable, filterable by level, with a memory-strength indicator.
- **Points:** you earn points for passing a level the first time and for reviewing words that are due. Retaking a test you already passed earns nothing. Every 100 points is a new rank: the star in the header shows the points within the current rank and changes colour with each rank (green, blue, purple, orange, red, then gold). Tap the star to see your rank and how many points are left to the next one.
- **Installable PWA:** add it to the home screen and it works offline after the first visit.
- **Light and dark theme:** follows the system setting, with a manual toggle.
- **Saved locally:** progress is stored in the browser's `localStorage`. No account and no server.
- **Backup:** "Save progress" in the footer downloads a JSON file, "Load progress" restores it on this or another device after a confirmation that shows what the file contains.

## Tech

The whole app is a single `index.html` with no framework and no runtime dependencies.

- Vanilla JavaScript, with the course data and UI texts as plain objects in the same file.
- Tailwind CSS v3, prebuilt and inlined into the page. There is no CDN at runtime.
- Phosphor icons, a subset font embedded as base64.
- A service worker (`sw.js`) that caches the app and the Inter font for offline use.

```
index.html             the app
sw.js                  service worker (offline cache)
manifest.webmanifest   PWA manifest
icons/                 app icons
tools/                 Tailwind build script and config
docs/                  screenshots for this README
```

## Run locally

Opening the file directly works. The service worker and installing need http, so for the full app serve the folder:

```bash
npx serve .
# or
python3 -m http.server 8000
```

## Editing

**Add a word.** Find the level in `COURSES_DATA` inside `index.html` and add one line to its `vocab` array:

```js
{ word: 'der Bahnhof', transcription: '/ˈbaːnˌhoːf/', ru: 'Вокзал', tj: 'Истгоҳ' },
```

The tests, review and dictionary pick the word up automatically. Don't use quotes or apostrophes in `word`.

**Change the markup or classes.** Rebuild the inlined CSS, otherwise new Tailwind classes have no styles:

```bash
./tools/build-css.sh
```

**Release.** If you changed cached files, bump `VERSION` in `sw.js` so installed copies pick up the new version.

## Deploy

The site is hosted on Vercel and connected to this repository. A push to `main` deploys to production, and other branches get a preview URL.

## Browser notes

- Audio uses the Web Speech API. Voice quality depends on the voices installed on the device. If the browser has no speech synthesis at all, the app shows a message and "pick what you hear" questions are replaced with regular ones.
- Pronunciation check needs speech recognition and the microphone permission, and an internet connection. Browsers without speech recognition (Firefox) don't show the microphone buttons.
- Safari never offers an install prompt, so on iPhone and iPad (any browser) and in Safari on Mac the Install button opens step-by-step instructions (Share → "Add to Home Screen", or File → "Add to Dock" in Safari 17+). Chrome and Edge show their own install prompt.
