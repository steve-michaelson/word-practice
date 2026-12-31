# Word Practice

An iPhone app for learning the words that win word games. It has flash cards, timed recall tests and a word list for nine sets, including two-letter words, three-letter words and Q without U.

- **Flash cards** show the word or the definition first. The app remembers which words you know.
- **Timed tests** ask how many words in a set you can name. They last 2 minutes unless you change it (1 to 15).
- **Word lists** can show words, definitions or both.

Everything works offline, and nothing leaves the phone.

## Run it

You need Node 22 or later.

```sh
npm install
npx expo start      # scan the QR code with the camera on an iPhone that has Expo Go (SDK 58)
```

| Command | What it does |
| --- | --- |
| `npm test` | Tests the sets, decks, guesses and timer |
| `npm run typecheck` | Checks types |
| `npm run data` | Rebuilds `src/data/words.json` from `data-src/`, and fails if a definition is missing or gives its word away |
| `npm run preview` | Builds the whole app as one web page, `dist/preview.html` |

## Change the words

Edit the files in `data-src/`, then run `npm run data`. Each line is `word|definition`. For a plural, verb form or past tense, write `=s`, `=v` or `=p` and the base word, such as `aas|=s aa`. The sets are defined at the top of `src/logic.ts`.

## Where the words come from

This is **not** the official tournament list. The NASPA Word List (NWL2023), used in US and Canadian clubs, is copyrighted and is not included.

- The base is [ENABLE](https://github.com/dolph/dictionary), a North American word list that its authors placed in the public domain.
- ENABLE dates from around 2000, so newer short words and Q words (such as QI, ZA, EW and OK) were added one at a time after checking published references. Slurs were left out.
- The two-letter set has all 107 words that are valid in the US and Canada. The Q without U set matches the 50 words that Merriam-Webster's word finder lists.
- The three-letter set has 1,078 words. NWL2023 has 1,085, so a few differ. The four-letter vowel set comes from ENABLE alone and may miss newer words.
- The definitions were written for this project. They were not copied from a dictionary.

SCRABBLE is a trademark of Hasbro in the US and Canada and of Mattel elsewhere. This project is not affiliated with either company or with NASPA.

## License

The code and definitions are available under the [PolyForm Noncommercial License 1.0.0](LICENSE.md). You can use, change and share them for any noncommercial purpose.

Required Notice: Copyright 2026 steve-michaelson (https://github.com/steve-michaelson/word-practice)

The ENABLE word list is in the public domain, so these terms do not restrict it.
