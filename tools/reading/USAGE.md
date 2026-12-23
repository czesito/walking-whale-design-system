# Walking Whale English reading

Open `specimens/reading-en.html` on a light background or `specimens/reading-en-reverse.html` on a dark one. Both work offline. The example story is fictional. Replace it and its caption before using the file for an article.

## Writing a new article

1. Duplicate one of the two HTML files in `specimens/`. Keep the other folders in place so that relative paths continue to work.
2. Keep `lang="en"` and `class="ww-reading"` on the article. The outer article sets the available width. The nested `ww-prose` column limits long lines to 52ch.
3. Replace the heading, introduction, sections, and caption. Keep a space between adjacent `ww-reading__phrase` spans. A phrase stays together when it fits.
4. Use `ww-em` for one upright headline accent and `em` for an italic phrase in ordinary prose. Keep a fourth-level heading at the start of its paragraph with `ww-reading__run-in`.
5. Use the supplied logo color for each background. Keep the artwork intact. Leave at least half the skeleton height around it.

## What ships with the example

- `css/reading-fonts.css` loads Marcellus, Libre Baskerville, Inter, and IBM Plex Mono from `assets/fonts/reading/`. That folder includes all four font license notices.
- `dist/ww.css` contains the compiled styles. The `reading` group in `tokens/tokens.json` records the type scale. Edit the HTML to replace content. Update styles in the design system and rebuild for changes to the scale.
- The example uses the approved B5 × G3 artwork. See `TRADEMARKS.md` for brand use and `LICENSE` for the code license.

## Type scale

At a root size of 16 px the narrow and wide article widths are 448 and 896 px. Heading and quotation sizes interpolate between them. The reading column stays at or below 52ch.

| Role | Typeface | Narrow / wide px | Line height | Tracking in em |
| --- | --- | --- | --- | --- |
| Opening | Marcellus 400 | 42 / 64 | 1.10 | −0.01 |
| Title | Marcellus 400 | 34 / 48 | 1.18 | 0 |
| Section | Marcellus 400 | 26 / 34 | 1.18 | 0 |
| Subsection | Marcellus 400 | 21 / 25 | 1.18 | 0 |
| Introduction | Libre Baskerville 400 | 19 | 1.46 | 0 |
| Body | Libre Baskerville 400 | 17 | 1.62 | 0 |
| Run-in heading | Libre Baskerville 600 | 17 | 1.62 | 0 |
| Quotation | Libre Baskerville 400 | 22 / 25 | 1.36 | 0 |
| Issue number | IBM Plex Mono 400 | 13 | 1.40 | +0.06 |
| Uppercase category | IBM Plex Mono 400 | 13 | 1.40 | +0.14 |
| Figure number and date | IBM Plex Mono 400 | 13 | 1.40 | 0 |
| Caption | Inter 400 | 14 | 1.48 | 0 |

Leave 20 px after the title, 36 px above a section heading, 12 px below it, and 1 em between body paragraphs. Put the figure number and date on their own line above the caption.
