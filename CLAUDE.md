# Lugha

Offline-first language lessons for Giriama, Kikuyu and Luo. React, TypeScript, Vite, Tailwind 4. No backend.

## Commands

`npm run dev`, `npm test`, `npm run lint`, `npm run build`

## Layout

- `src/data/`: one file per language, plus `types.ts` and `sources.ts`
- `src/lib/`: pure logic with tests beside it (answer checking, exercises, session queue, scheduling)
- `src/lib/store.ts`: the only code that touches localStorage. One store each for progress, settings, unfinished lessons
  and speakers' corrections
- `src/lib/recordings.ts`: voice clips in IndexedDB
- `src/lib/offline.ts`, `src/lib/install.ts`: service worker and install state
- `src/components/`, `src/pages/`: screens
- `src/sw.template.js`: turned into `dist/sw.js` by the plugin in `vite.config.ts`

## Rules

- Every word needs a real entry in `sources`. Never add a word from memory or guess a translation.
- Entry ids and unit ids are stored in learners' progress. Do not rename them. Adding words to a unit can move
  words between its lessons, so prefer a new unit.
- No two entries in a course may share the same English, or a question would have two right answers.
- Saved data is read through a `clean…` or `parse…` function that drops bad parts. Extend it with any new field, and keep
  old backups readable.
- The colours are chosen twice, in `index.html` before the first paint and in `src/lib/theme.ts`. Keep them the same.
- `ĩ`/`i` and `ũ`/`u` are different vowels in Kikuyu. Typed answers without the marks pass, but always show the
  proper spelling.
