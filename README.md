# Lugha

Learn **Giriama**, **Kikuyu** and **Luo** in short lessons that work without a signal.
"Lugha" is Swahili for "language".

**Use it at [lugha-ten.vercel.app](https://lugha-ten.vercel.app).** To install it, open the link on your phone and choose
"Add to Home screen".

## What it does

- Three courses with 253 words and phrases, in lessons of three to five words
- Six kinds of exercise: new-word cards, multiple choice, matching, typing, building a phrase and listening
- Missed words come back before the lesson ends, then again on later days (spaced repetition)
- Practice at any time, for a whole language or one topic, starting with the weakest words
- A lesson left halfway opens again where it stopped
- A daily goal you choose, a streak, and a progress page
- A searchable word list that shows how well you know each word and where it came from
- Light and dark colours, sounds that can be turned off, and full keyboard control
- Works offline after the first visit and can be installed on a phone
- No account: progress stays in the browser, with a backup file to keep or move it

## Please check the words

The vocabulary comes from published sources, and **no fluent speaker has reviewed it yet**. The app says so on
each course page. Giriama needs the most care, because many of its entries come only from W. E. Taylor's
*Giryama Vocabulary and Collections* (1891), read from a scan.

**If you speak one of these languages**, open its page in the app and choose "Help check them". You can mark each word
right or wrong, write the correction, record how it sounds, then send the list and the recordings. Learners can add a
recordings file under Settings, and their lessons will play it.

To correct a word in the code, edit its line in `src/data/<language>.ts`. Set `reviewed: true` in that file only after a
fluent speaker has checked the whole course.

| Source | Used for |
|---|---|
| [Wiktionary](https://en.wiktionary.org/) | Kikuyu, Luo |
| [Wikivoyage phrasebooks](https://en.wikivoyage.org/) | Kikuyu, Luo |
| [Wikipedia: Dholuo](https://en.wikipedia.org/wiki/Dholuo) | Luo |
| [ASJP database](https://asjp.clld.org/) (CC BY 4.0) | Luo, Giriama |
| [Teach Yourself Giriama](https://teachyourselfgiriama.blogspot.com/) | Giriama |
| [Taylor, 1891](https://archive.org/details/giryamavocabula01taylgoog) (public domain) | Giriama |

## A second look

**Settings → Look → Poster** redraws the app as letterpress posters, one full colour for each language, with square corners and heavy type. The classic look stays the one
you start with, and you can change back at any time. Both looks work in light and dark, and only the drawing changes.

The second look is all in `src/looks.css`, under `[data-look]` on the `<html>` element. It was designed with Google Stitch.

## Run it

```bash
npm install
npm run dev
```

`npm test` runs the tests, `npm run lint` checks the code, and `npm run build` makes the production version.
Offline mode only exists in the production version: use `npm run build && npm run preview` to try it.

## Built with

React 19, TypeScript, Vite, Tailwind CSS 4 and Vitest. There is no server.

## License

The code is MIT licensed. Word entries keep the terms of their sources.
