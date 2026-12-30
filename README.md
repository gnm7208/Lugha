# Lugha

Learn **Giriama**, **Kikuyu** and **Luo** in short lessons that work without a signal.
"Lugha" is Swahili for "language".

## What it does

- Three courses with 253 words and phrases, in lessons of three to five words
- Five kinds of exercise: new-word cards, multiple choice, matching, typing and building a phrase from tiles
- Missed words come back before the lesson ends, then again on later days (spaced repetition)
- Daily points and a streak
- A searchable word list that shows the source of every entry
- Works offline after the first visit and can be installed on a phone
- No account: progress stays in the browser

## Please check the words

The vocabulary comes from published sources, and **no fluent speaker has reviewed it yet**. The app says so on
each course page. Giriama needs the most care, because many of its entries come only from W. E. Taylor's
*Giryama Vocabulary and Collections* (1891), read from a scan.

To correct a word, edit its line in `src/data/<language>.ts`. Set `reviewed: true` in that file only after a
fluent speaker has checked the whole course.

| Source | Used for |
|---|---|
| [Wiktionary](https://en.wiktionary.org/) | Kikuyu, Luo |
| [Wikivoyage phrasebooks](https://en.wikivoyage.org/) | Kikuyu, Luo |
| [Wikipedia: Dholuo](https://en.wikipedia.org/wiki/Dholuo) | Luo |
| [ASJP database](https://asjp.clld.org/) (CC BY 4.0) | Luo, Giriama |
| [Teach Yourself Giriama](https://teachyourselfgiriama.blogspot.com/) | Giriama |
| [Taylor, 1891](https://archive.org/details/giryamavocabula01taylgoog) (public domain) | Giriama |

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
