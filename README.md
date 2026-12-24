# NumSqueeze

<img src="src/img/icon-192x192.png" alt="NumSqueeze" width="96">

[English](README.md) · [Русский](docs/README.ru.md) · [Español](docs/README.es.md)

![JavaScript vanilla](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![Math BigInt](https://img.shields.io/badge/Math-BigInt-FF991C)
![Graphics Canvas](https://img.shields.io/badge/Graphics-Canvas-0F5C40)
[![Check](https://github.com/d9911/NumSqueeze/actions/workflows/check.yml/badge.svg)](https://github.com/d9911/NumSqueeze/actions/workflows/check.yml)

**How short can a thousand numbers be?** NumSqueeze packs up to 1000 whole numbers from 1 to 300 into a string of at most 156 characters and brings them all back. 🍊

**Live:** [numsqueeze.d9911.org](https://numsqueeze.d9911.org/)

![A heap of numbered fruit turns into a bottle and comes back sorted](docs/demo.gif)

## Features

- Squeezes 5 to 1000 numbers from 1 to 300; repeats are allowed.
- Restores the numbers from the string. The order is not kept: they come back in ascending order.
- Shows every number as a fruit: the heap turns into a bottle with the string on its label.
- Sorts the heap with twelve methods to choose from, shuffles it again, and runs a race of all twelve on the same numbers.
- Asks eight questions, as at an interview: which sort is working on the screen, which is stable, which stays within O(n log n). A cheat sheet stands below.
- Explains the method with a shelf of 20 jars one can touch.
- Checks itself on ten kinds of sets right in the browser.
- Names the exact word that does not fit and refuses a damaged string.
- Works without a server, in English, Russian, and Spanish.

## Screenshots

| A heap of 300 numbers | Squeezed |
| --- | --- |
| ![A heap of 300 numbers](docs/heap.png) | ![Squeezed](docs/bottle.png) |

| Back, in order | Phone |
| --- | --- |
| ![Back, in order](docs/sorted.png) | <img src="docs/phone.png" alt="Phone" width="220"> |

## How it works

1. Sort the numbers: only the set matters, not the order.
2. Imagine a shelf with all possible sets in order and find the place of this one. The sets that stand before it are counted with binomial coefficients, without listing them.
3. Add the number of all shorter sets, so the place also tells how many numbers there are.
4. Write the place with 89 printable characters instead of ten digits.

For 1000 numbers there are C(1299, 1000) ≈ 5.92 × 10^302 sets, a number of 303 digits. This is why the string never exceeds 156 characters.

## Sorts

![The race](docs/race.png)

| Sort | 60 numbers | 1000 numbers | Worst case |
| --- | ---: | ---: | --- |
| Counting | 416 | 2,300 | O(n + k) |
| Radix | 360 | 6,000 | O(d · n) |
| Merge | 281 | 8,705 | O(n log n) |
| Quick | 453 | 12,426 | O(n²) |
| Shell | 392 | 14,206 | O(n²) |
| Heap | 526 | 16,850 | O(n log n) |
| Comb | 608 | 21,710 | O(n²) |
| Insertion | 942 | 249,126 | O(n²) |
| Cocktail | 1,230 | 332,749 | O(n²) |
| Bubble | 1,660 | 496,111 | O(n²) |
| Gnome | 1,828 | 497,258 | O(n²) |
| Selection | 1,770 | 499,500 | O(n²) |

The figures are steps, the average of 20 sets of random numbers. A step is one comparison; counting and radix sort do not compare, so for them it is one look at a number or a counter.

- **Among the sorts that compare, merge needs the fewest steps.** It splits the numbers in half again and again.
- **Counting sort wins on a thousand numbers and loses to merge on sixty:** it has to look through all the possible values from 1 to 300 in any case.
- **Bubble, gnome and selection sort are the slowest.** They split nothing.

The string does not depend on the order, so it is the same before and after any sort.

![The quiz and the cheat sheet](docs/quiz.png)

## Results

| Set | Characters before | After | Ratio |
| --- | ---: | ---: | ---: |
| 1000 random numbers | 3633 | 156 | 23.29 |
| 900 numbers with three digits | 3599 | 150 | 23.99 |
| Every number 3 times | 3275 | 150 | 21.83 |
| 1000 times the number 300 | 3999 | 156 | 25.63 |
| Five nines | 9 | 5 | 1.80 |

The first line is one run with random numbers, so it changes a little every time. Very small sets of one-digit numbers are the hard case: five to ten nines get less than 2 times shorter.

## Run locally

This is a static site made of ES modules, so it needs an HTTP server. With Node.js 22 or later:

```bash
npm run dev     # Wrangler with the production headers
npm run check   # syntax and local file references
npm test        # tests of the method and of the sort
```

Without Node.js, run `python3 -m http.server 8000` and open [http://localhost:8000](http://localhost:8000).

## Structure

```text
src/
  app/                     entry point that connects the features, global styles
  features/codec/          the method: combinations, string, input
  features/press/          heap, bottle and their motion
  features/sorting/        twelve sorts, facts about them, sorting of the heap, race
  features/quiz/           interview questions and drawings to recognise
  features/workbench/      numbers, string, way back
  features/shelf/          model of the method
  features/benchmark/      ten checks
  features/language/       translations: Russian, English, Spanish
  features/design-prompt/  description of the design
  shared/                  storage of the browser
  fonts/                   fonts (SIL OFL 1.1)
  img/                     icons
```

Folders named `domain` have no browser APIs and are covered by tests. Features do not import each other; `src/app/main.js` connects them.

## Author

Denis Gutsuliak ([d9911.org](https://d9911.org/)), 2026.

## License

Code: [GPL-3.0-or-later](LICENSE). Fonts: SIL Open Font License 1.1, texts in [src/fonts](src/fonts).
