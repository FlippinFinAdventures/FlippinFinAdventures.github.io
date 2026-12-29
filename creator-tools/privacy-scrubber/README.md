# Privacy Image Scrubber & Resizer

Remove GPS location, camera, and other hidden metadata from photos, blur or pixelate private details, and resize images for any platform — free, and 100% in your browser.

- **Live Tool:** https://flippinfinadventures.com/creator-tools/privacy-scrubber/
- **Creator Tools Hub:** https://flippinfinadventures.com/creator-tools/

**Your photos never leave your device.** Every step runs locally in the browser. Nothing is uploaded.

## Features
- **Load photos:** drag-and-drop, file picker, or paste (Ctrl+V / ⌘V). Batch support for JPG, PNG, and WebP. HEIC photos open only if the browser can decode them; otherwise a friendly note asks you to export as JPG first.
- **Metadata report (before scrubbing):** a built-in reader checks EXIF/TIFF, GPS, XMP, IPTC, comments, embedded thumbnails, PNG text chunks, and WebP EXIF/XMP chunks. It flags GPS coordinates with a clear warning ("This photo contains your location") and lists camera make/model, lens, serial numbers, owner name, dates, software, artist/copyright fields, orientation, and the embedded thumbnail. No map lookups or outside calls.
- **Scrub:** each photo is decoded, rotated upright using its EXIF orientation tag, redrawn as plain pixels on a canvas, and saved as a new file. Container metadata (EXIF, XMP, IPTC, comments, ICC, thumbnails, JFIF header) is then removed from the output, and the output is re-read to confirm **✓ 0 metadata fields**.
- **Resize presets:** YouTube Thumbnail 1280×720, Shorts/Reels/TikTok 1080×1920, Instagram Square 1080×1080, Instagram Portrait 1080×1350, X/Twitter 1600×900, Website/OG 1200×630, Original size, and Custom width × height.
- **Fit modes:** Crop to fill with a draggable focal point (arrow keys work too), Fit with padding (solid color or blurred photo background), and Stretch (off by default).
- **Privacy redact boxes:** draw rectangles to blur or pixelate license plates, house numbers, street signs, faces, and screens. Adjustable strength, undo, and clear. Redactions are burned into the pixels.
- **Output:** JPG, PNG, or WebP with a quality slider and a live estimated file size. Clean file names (`image-01.jpg` or a custom prefix) replace original names that may contain names, dates, or places. Download one photo or all as a ZIP.
- **Saved settings:** only tool settings are remembered in `localStorage` (`ff_privacy_scrubber_v1`).  **Clear saved settings** removes these settings and restores the defaults. Photos are never stored.

## Privacy
Your photos stay on your device. Images are opened and processed entirely inside your own browser and are never uploaded to Flippin Fin Adventures or any other server; we never store them, and no one else can see, access, or use them through this tool. No account or sign-up is needed. Nothing about your photos is saved by this tool; only your tool settings (like size preset, quality, and any custom file name prefix) are remembered in your own browser, and the **Clear saved settings** button clears them. Once the page has loaded, processing and downloading work offline. The page uses privacy-friendly, cookie-free Cloudflare Web Analytics only for anonymous page-view counts and page-performance stats; it never receives your photos or their data. You can verify this in your browser's developer tools Network tab while using the tool.

## Usage
Open the tool in any modern desktop or mobile browser, add photos, review the metadata report, draw redact boxes if needed, pick a size and format, then download.

## Credits
See [CREDITS.md](./CREDITS.md). ZIP downloads use fflate (MIT), self-hosted in `vendor/`.

## License
See [LICENSE](./LICENSE).
