# Word Practice

An iPhone app for learning the words that win word games. It has flash cards, timed recall tests and word lists for nine sets, an anagram finder, and a word of the day.

- **Flash cards** show the word or the definition first. The app remembers which words you know.
- **Timed tests** ask how many words in a set you can name. They last 2 minutes unless you change it (1 to 15).
- **Word lists** can show words, definitions or both.
- **Anagrams, subanagrams and pangrams** of any word: type one, pick a random one, or start from a flash card. List the answers or take a timed test on them.
- **Word of the day**, with an optional daily notification and a Home Screen widget. Tapping either one opens the word's anagrams.

Everything works offline, and nothing leaves the phone.

## Run it

You need Node 22 or later.

```sh
npm install
npx expo start      # scan the QR code with the camera on an iPhone that has Expo Go (SDK 58)
```

Expo Go runs everything except the widget. The widget needs an installed build. Notifications are scheduled on the phone, so there is no server.

| Command | What it does |
| --- | --- |
| `npm test` | Tests the sets, decks, guesses and timer |
| `npm run typecheck` | Checks types |
| `npm run data` | Rebuilds `src/data/` from `data-src/`, and fails if a word in a set has no definition |
| `node scripts/import-wiktionary.mjs <folder>` | Rebuilds `data-src/wiktionary.txt.gz` from the `api` files of Open Dictionary, all in one folder. Run `scripts/extract-kaikki.py` first to add the words those files lack |
| `npm run preview` | Builds the whole app as one web page, `dist/preview.html` |

## Change the words

- The words in the sets are in the `two`, `three-*` and `extra` files in `data-src/`, as `word|definition`. The sets themselves are defined at the top of `src/logic.ts`.
- Wiktionary's definition is used when there is one that fits. To use the one in these files instead, add the word to `data-src/keep-own.txt` and import again.
- Then run `npm run data`.

## Where the words come from

This is **not** the official tournament list. The NASPA Word List (NWL2023), used in US and Canadian clubs, is copyrighted and is not included.

- The base is [ENABLE](https://github.com/dolph/dictionary) (`data-src/enable.txt`), a North American word list that its authors placed in the public domain. The app uses its words of 2 to 15 letters.
- ENABLE dates from around 2000, so newer short words and Q words (such as QI, ZA, EW and OK) were added after checking published references. Newer words of four letters or more are mostly missing.
- Slurs are left out (`data-src/excluded.txt`).
- The two-letter set has all 107 words that are valid in the US and Canada. The Q without U set matches the 50 words that Merriam-Webster's word finder lists.
- The three-letter set has 1,078 words. NWL2023 has 1,085, so a few differ. The four-letter vowel set comes from ENABLE alone and may miss newer words.

## Where the definitions come from

Most definitions come from [Wiktionary](https://en.wiktionary.org/), written by its contributors, by way of [Open Dictionary](https://github.com/mhollingshead/open-dictionary) and, for words it lacks, [Wiktextract](https://kaikki.org/dictionary/English/). One meaning was picked for each word, and long ones were shortened. About 98.6% of the 168,564 words have a definition. The app links each one to its Wiktionary page. Where Wiktionary had no good match for a short word, the definition was written for this project.

SCRABBLE is a trademark of Hasbro in the US and Canada and of Mattel elsewhere. This project is not affiliated with either company or with NASPA.

## License

The code, and the definitions written for this project, are available under the [PolyForm Noncommercial License 1.0.0](LICENSE.md). You can use, change and share them for any noncommercial purpose.

Required Notice: Copyright 2026 steve-michaelson (https://github.com/steve-michaelson/word-practice)

Two things have their own terms:

- **Wiktionary definitions** (`data-src/wiktionary.txt.gz`, and the text from it in `src/data/`) are available under the [Creative Commons Attribution-ShareAlike 4.0 license](https://creativecommons.org/licenses/by-sa/4.0/). That license allows commercial use, and the noncommercial terms above do not apply to them.
- **The ENABLE word list** is in the public domain.
