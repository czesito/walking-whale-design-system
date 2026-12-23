# Walking Whale web library

[取用網頁元件](../../assets/downloads/Walking-Whale-Web.zip) · [排印](../../foundations/typography.md) · [按鈕](../../components/button/button.prompt.md) · [動態](../../foundations/motion.md)

After `npm run build`, run `python tools/web/package.py` to package the HTML examples and their local dependencies. Run `python tools/web/package.py --check` to verify the archive. The zip includes [the usage guide](guide.md) with a generated index.

## Traditional Chinese web titles

Use `lang="zh-Hant"` and `ww-hant` together. The title face is [GenRyuMin2 TW Medium](https://github.com/ButTaiwan/genryu-font), weight 500. `css/fonts.css` imports [hant-fonts.css](../../css/hant-fonts.css). If body and interface fonts are already installed, include just the latter and `dist/ww.css`. Keep the relative path to `assets/fonts/hant`. See [the upstream OFL notice](../../assets/fonts/hant/GenRyuMin2TW-OFL.txt).

`tools/web/hant.py` takes [the v2.100 TW OTF archive](https://github.com/ButTaiwan/genryu-font/releases/download/v2.100/GenRyuMin2TW-otf.zip). The checked-in files cover the ideographs and CJK punctuation used by the web title style. The first range covers common title characters and punctuation. Remaining ranges load on demand. Latin letters inherit Marcellus. The complete source archive is only needed to rebuild or check these fonts.

```sh
python tools/web/hant.py /path/to/GenRyuMin2TW-otf.zip --check
```

Omit `--check` to rebuild the font files with fontTools 4.61.1 and Brotli 1.1.0. The script checks the source digest, the coverage of each web file and its weight. Sorting the characters in [title-characters.txt](title-characters.txt) keeps the common range independent of changes to example page wording. A browser requested to render text outside the ranges will continue down the font stack.
