# Quote Studio

Turn quotes into aesthetic image cards, right in your browser. Use a plain color or your own photos, then download the cards or copy them into Substack Notes.

**Live app:** https://piyushh4881.github.io/quote-image/

## Features

- Live preview that updates as you type
- Six styles, plus custom background color, text color and font
- Shapes: 4:5, square, 9:16 and 4:3
- Author name added to every card (editable)
- Add quotes one at a time, or several at once separated by `---`
- Optional photo backgrounds, repeated if there are fewer photos than quotes
- Swap, shuffle or change images between cards
- `*highlight*` and `__underline__` text marks
- Download one card or all of them
- Copy a card and open Substack
- App-style tabbed layout on phones, sidebar layout on larger screens
- Optional UPI support panel with app buttons and an amount QR code (India)

## How to use

1. Type a quote and check the author name.
2. Pick a style, colors, font and shape.
3. Add photos if you want them.
4. Press **Download this**, or **Add to my cards** to build a batch.

**Reset** (tap twice) clears saved quotes, the author name and loaded images.

## Run locally

```bash
git clone https://github.com/piyushh4881/quote-image.git
cd quote-image
python -m http.server 8000 --bind 127.0.0.1
```

Open http://localhost:8000. No build step or installation is needed beyond Python for the local server.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | App layout and styles |
| `app.js` | Card drawing and controls |
| `support.js` | Support panel and reset |
| `config.js` | Payment settings |
| `stats.js` | Visitor statistics |
| `qrcode.js` | QR code library |
| `guide.html` | Guide and About page |

## Set up your own support button

In the browser console, run `btoa('yourname@bank')` and paste the result into `config.js`:

```js
const SUPPORT = {
  upiCode: 'YOUR_ENCODED_ID',
  indiaLink: '',
  worldLink: ''
};
```

Base64 is **not encryption**. Anyone can decode it, so never put secrets or bank details in this repo. If you fork this project, replace the existing ID with yours, along with the name in `support.js` and the page text.

## Privacy

Your photos stay on your device. Quotes and the author name are saved in your browser. Fonts load from Google Fonts. If `statsCode` is set in `config.js`, GoatCounter counts visits and button use without cookies.

## Note on quotes

Only attribute words to a person if they actually said or wrote them, and make sure you have the right to share them.

## Credits

Made by [Piyush](https://substack.com/@piyushravall).
QR codes by [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT) by Kazuhiko Arase.
