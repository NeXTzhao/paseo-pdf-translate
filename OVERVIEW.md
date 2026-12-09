Read PDFs in Paseo and translate selected text into Simplified Chinese. Open a PDF with **PDF.js 划词翻译**, turn on the selection translation switch, then select a word, sentence, or paragraph. The translation appears next to the selection. Press Escape or click × to dismiss it.

The switch is off each time a file tab opens. With it enabled, the selected text (up to 800 characters) is sent from the Paseo host to the unofficial Google Translate web endpoint at `translate.googleapis.com`. Translation requests do not include the PDF file, its path, or the surrounding text. No API key is required. The endpoint can be rate-limited or unavailable.

The viewer also supports text search, zoom, and selectable text. Scanned pages need a text layer before their text can be selected. Works in Paseo Desktop and web. The viewer requires Paseo 0.13.0 or later on both the client and the daemon. Installation needs Node.js and npm on the daemon host.

Based on Josh Bendavid's [PDF viewer (PDF.js)](https://github.com/bendavid/paseo-pdfjs-viewer), with its original MIT license and third-party notices retained.
