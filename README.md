## Quick translation

Click **中英翻译** in the Paseo sidebar to open the translation box. Enter a word or sentence, choose **英 → 中** or **中 → 英**, then click **翻译**. The box sends the entered text to the same Google Translate endpoint only when you submit it.

## PDF selection translation

Read PDFs in Paseo and translate selected text into Simplified Chinese. Open a PDF with **PDF.js 划词翻译**, turn on the selection translation switch, then select a word, sentence, or paragraph. The translation appears next to the selection. Press Escape or click × to dismiss it.

The switch is off each time a file tab opens. With it enabled, the selected text (up to 800 characters) is sent from the Paseo host to the unofficial Google Translate web endpoint at `translate.google.com.hk`. Translation requests do not include the PDF file, its path, or the surrounding text. No API key is required. The endpoint can be rate-limited or unavailable.

The viewer also supports text search, zoom, and selectable text. Scanned pages need a text layer before their text can be selected. Works in Paseo Desktop and web. The viewer requires Paseo 0.13.0 or later on both the client and the daemon. Installation needs Node.js and npm on the daemon host.

Based on Josh Bendavid's [PDF viewer (PDF.js)](https://github.com/bendavid/paseo-pdfjs-viewer), with its original MIT license and third-party notices retained.

## Build and install locally

```sh
npm ci --ignore-scripts
node scripts/embed-pdfjs.mjs
npm run typecheck
npm test
paseo plugin install /absolute/path/to/paseo-pdf-translate
```

When installed from Git, Paseo runs the manifest's build commands on the daemon host. They install the locked PDF.js runtime dependencies and embed its scripts, fonts and other assets so the viewer can load them from the daemon.

See [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
