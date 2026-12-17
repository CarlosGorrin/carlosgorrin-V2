# carlosgorrin.com

[![check](https://github.com/CarlosGorrin/carlosgorrin-V2/actions/workflows/check.yml/badge.svg?branch=v3)](https://github.com/CarlosGorrin/carlosgorrin-V2/actions/workflows/check.yml)

Portfolio of Carlos Gorrin, software engineer and designer. Every project is a tetromino, every case study is a scene, and yes, the game at [`/play`](https://carlosgorrin.com/en/play) is fully playable. Your best score stays in your browser, so nobody has to know.

Live at [carlosgorrin.com](https://carlosgorrin.com), in English and Spanish. Press <kbd>`</kbd> for a terminal.

## Stack

Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4 and Motion. No CMS, no database, no UI kit.

## How it's built

```
app/[lang]/      routes; every page is prerendered under its locale
components/      shared UI; case/ for case study pieces, ui/ for the Lab's dashboard kit
content/         all copy, one JSON per language
lib/             i18n, project data, and the pure logic (Tetris, tiling, Pitstop) with its tests
proxy.ts         sends locale-less URLs to the reader's last language, or English
```

A few decisions:

- **Copy is data.** `content/en.json` and `content/es.json` hold every string. A test fails if one has a key the other doesn't, because half-translated pages are worse than none.
- **Logic is plain `.mjs`.** The game rules, the wordmark solver and Pitstop's reminders are pure functions, tested with `node --test` and no extra tooling.
- **Old URLs keep working.** Projects that were folded into a compilation page redirect to their section, from the same list the pages read.

## Running it

```bash
npm install
npm run dev     # http://localhost:3000
npm run check   # types, lint and tests; CI also runs the build
```
