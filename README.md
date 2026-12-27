<h1 align="center">
  <img src="docs/images/banner.webp" alt="FreeMove: free workouts for every age" />
</h1>

<p align="center">
  <strong>Free workouts for seniors, adults and kids, in English and Spanish. Open the site and start moving.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-0f5c4d?logo=react&logoColor=white" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-5.6-0f5c4d?logo=typescript&logoColor=white" alt="TypeScript 5.6" />
  <img src="https://img.shields.io/badge/license-MIT%20with%20Commons%20Clause-green" alt="License: MIT with Commons Clause" />
  <img src="https://github.com/luis-troccoli/freemove/actions/workflows/site.yml/badge.svg" alt="Site" />
  <img src="https://img.shields.io/badge/version-1.0-e8743b" alt="Version 1.0" />
</p>

---

FreeMove is a workout website for every age. There is no account, no ad and no tracking. Your progress stays on your device.

![The home page: a greeting, the last seven days and three suggested sessions](docs/images/home.jpg)

> **Not medical advice.** Check with your doctor before you start a new exercise program. A trainer hasn't reviewed the moves yet, and the pictures and clips were made with AI, so they can be slightly off. When in doubt, follow the written steps.

---

## The problem

Most fitness apps ask for an account, a subscription and your health data before the first squat. Many are made for people who already train.

FreeMove opens on a workout. There are sessions you can do in a chair, sessions for kids, and sessions that are hard. Every move has an easier version.

---

## Features

| Feature | Description |
|---|---|
| 🏋️ 78 training sessions | Chair and balance, strength, yoga, Pilates, tai chi, HIIT, dance, walking, running and more |
| 📖 3,677 moves | How to do each one, an easier version, what it works and why it helps |
| ⏱️ Workout player | A ring timer, clear rests, what comes next, pause, back, skip and stop |
| 🫁 Guided breathing | Calm, box, 4–7–8 or your own pattern, from 1 to 60 minutes |
| 🚶 Start a walk | Pick a pace and a time, press start |
| 🛠️ Build your own | Choose moves, times, sets and weights, or change one of our sessions |
| 🔎 Search and filters | By type, age group, equipment, intensity and length |
| 📈 Progress | Minutes this week, day streak, history and your best lifts |
| 🌍 Two languages | Everything in English and Spanish |
| 👵 Easy to read | Larger text, light and dark mode, and it works with a keyboard |
| 📴 Works offline | After the first visit |

61 moves have a picture so far, and 56 of those also have a moving clip. The others show the logo and written steps.

---

## Quick start

You need [Node](https://nodejs.org) 24 or newer.

```bash
git clone https://github.com/luis-troccoli/freemove.git
cd freemove
npm install
npm run dev
```

Open http://localhost:5174.

That's it.

---

## Screenshots

**The workout player** shows the move, the time left and what comes next.

![The player on mountain pose with 48 seconds left](docs/images/player.jpg)

**Every move explained**, with an easier version and the joints to be careful with.

![Warrior two: picture, steps, easier version, breathing and muscles](docs/images/move.jpg)

| | |
|---|---|
| ![Guided breathing with a circle that grows and shrinks](docs/images/breathing.jpg) | ![Cardio page with a card to start a walk](docs/images/cardio.jpg) |
| **Meditation:** breathe with the circle | **Cardio:** start a walk or run in one tap |

**On a phone, in Spanish:**

<img src="docs/images/phone-es.jpg" alt="The home page on a phone, in Spanish" width="300" />

---

## Private by default

- **No account.** FreeMove never asks for your name, email or a password.
- **No server of ours.** It is a set of files. Your history, streak and workouts are saved in your browser and never sent.
- **Nothing from outside.** No ads, analytics, outside fonts or video players. The site tells your browser to block them.
- **Easy to erase.** Settings, then "Delete my data on this device".

Your progress has no backup. If you clear your browser data, it is gone. Found a security problem? Read [`SECURITY.md`](SECURITY.md).

---

## Command reference

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site on your computer |
| `npm test` | Runs every test |
| `npm run build` | Checks the types and makes the files to put online, in `dist` |
| `npm run preview` | Shows the built site |
| `npm run gen:moves` | Updates the list of moves after you add or change one |

---

## Put it online

`npm run build` makes plain files that work on any host, also in a sub-folder.

This repository publishes itself to GitHub Pages: in **Settings → Pages**, choose **GitHub Actions** as the source. After that, every push to `main` runs the tests, builds the site and puts it online. If a test fails, nothing changes.

---

## How it works

```mermaid
flowchart LR
  A[Moves and sessions] --> B[Build]
  B --> C[Plain files on any host]
  C --> D[Your browser]
  D --> E[(Progress, on your device)]
```

| Folder | What is in it |
|---|---|
| `src/content` | Every move and session, in both languages |
| `src/player` | The timer behind the workout player |
| `src/progress` | History, streak and lifts |
| `src/screens` | The pages |
| `public` | The logo, pictures and clips |
| `docs` | How the pictures and clips are made |

The only packages the site uses are React and React DOM.

---

## Cost

FreeMove is free to use. Hosting it on GitHub Pages is free too.

---

## Contributing

Bug reports, ideas and fixes are welcome, and so are trainers and physical therapists who want to check the moves. Read [`CONTRIBUTING.md`](CONTRIBUTING.md) before you send a pull request. It includes a short Contributor License Agreement.

---

## License

[MIT with Commons Clause](LICENSE): free to use, change and share. You may not sell FreeMove or offer it as a hosted service without written permission from the author.

For commercial licensing: ltrocc@gmail.com

What FreeMove borrows from others is listed in [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).

---

*Designed by [Luis Troccoli](https://github.com/luis-troccoli), Cloud Security Engineer / DevSecOps. Built with the help of AI (Claude).*
*If you like FreeMove, give it a ⭐. It helps others find it.*
