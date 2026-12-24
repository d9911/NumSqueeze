# Design: a juice bar for data

Apply this design to the interface I describe next. If I have not described one yet, ask me what to build. Keep the existing behaviour and texts of the project; change only the presentation. Source: https://numsqueeze.d9911.org/

## Idea

The data are fruit and the result is juice. The first screen shows the whole input at once as a real heap: one item is one fruit, and its colour is its value. The main button turns the heap into one bottle, and the result stands on its label. The way back shows what the method keeps and what it loses: here the heap returns sorted, as a smooth rainbow.

## Colours

- Bands from edge to edge, one colour each: leaf `#0f5c40`, lemon `#ffd84a`, pink `#ffb7c0`, footer `#0b3b2b`.
- Text `#2a0f18` on lemon, pink and white; white on leaf. The main action is berry `#b31244` with white.
- Fruit by value, from the smallest to the largest: `#ffe24a`, `#ff991c`, `#ff5c4a`, `#f04278`, `#963e9e`, mixed smoothly. The juice has the colour of the average value.

## Typography

- Dela Gothic One for the name, headings and large figures; Rubik for everything else; the system monospace for data. Both fonts are SIL OFL with Latin and Cyrillic; host them with the project.
- Main heading `clamp(2rem, min(6vw, 10svh), 5rem)`, section headings `clamp(1.8rem, 4.4vw, 3.4rem)`, large figures up to 3.2rem, text 1 to 1.25rem. Sentence case, no spaced capitals.

## Layout

- First screen is the full height of the window: words at the top left, the heap grows from the bottom left, the bottle stands at the bottom right. The fruit is as large as the free place allows.
- Below: a band with the tool in two columns, a band that explains the method with a small model one can touch, a band with a table of proof.
- No cards. A section is a colour, not a box. Fields have a 2px line and a radius of 14px; buttons are fully round.

## Drawing

- The drop-down list is drawn, not native: a round button, a white list with a radius of 24px, a lemon row under the pointer, and an orange next to the chosen option. It works with arrows, Enter, Escape and letters.
- Flat shapes: a circle, one light spot, one leaf. A number is written on a fruit when its radius is at least 9px.
- The bottle is one SVG path with a flat level of juice and a white paper label.

## Motion

- Squeezing takes 2.1s: fruit leaves from the top row, flies along a low arc and shrinks at the neck, while the level rises. The way back is the same film in reverse, a third faster.
- Sorting is shown on the heap itself: the two fruits being compared have a white ring, the rest of the heap outside the working part is dimmed, and a counter runs under the buttons. Five fruits take a few seconds, a thousand about nine.
- A race stands on its own dark band `#2a0f18`: twelve lanes in two groups with 60 bars each, coloured like the fruit. The places being looked at are white, the working part is bright, the winner's line turns lemon.
- A quiz stands on an orange band `#ff9a3d`: a film of bars in a dark frame with a radius of 20px and four round buttons. A right answer turns leaf green, a wrong one turns berry and is struck through, so colour is not the only sign.
- A pressed button is slightly flattened. Nothing moves by itself. Reduced motion shows the result at once.

## Accessibility

- Text contrast of at least 4.5:1, targets of 44px, visible focus. The heap and the bottle are hidden from assistive technology, because the same numbers and the same string are in the fields.
- An error names the exact word that does not fit and says what to do.
