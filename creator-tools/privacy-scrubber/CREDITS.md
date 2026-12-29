# Privacy Image Scrubber & Resizer — Credits & Licenses

Everything runs in your browser. No photos are uploaded, and the tool makes no calls to map services, CDNs, or other third parties.

## Open-Source Libraries
- **fflate 0.8.4** (`vendor/fflate.js`) — used to bundle multiple scrubbed photos into a ZIP download.
  - **Source:** https://github.com/101arrowz/fflate
  - **License:** MIT License — full text in [`vendor/fflate-LICENSE.txt`](./vendor/fflate-LICENSE.txt)

## Built In-House
- **Metadata reader** (`meta.js`): EXIF/TIFF, GPS, XMP, IPTC, JPEG comments, PNG text/eXIf chunks, and WebP EXIF/XMP chunks are parsed by our own code, with no external library.
- **Scrubbing, orientation, resizing, redaction, and file naming:** plain HTML canvas and JavaScript.

## Card Art
- `assets/preview.png`: AI-generated illustration created for Flippin Fin Adventures, with the title "Privacy Image Scrubber & Resizer" added by us. All metadata removed.
