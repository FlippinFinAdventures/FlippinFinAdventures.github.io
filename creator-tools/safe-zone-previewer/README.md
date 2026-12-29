# Shorts & Thumbnail Safe-Zone Previewer

See whether text, faces, and logos in your vertical videos and thumbnails get covered by platform buttons and captions before you post — free, and 100% in your browser.

- **Live Tool:** https://flippinfinadventures.com/creator-tools/safe-zone-previewer/
- **Creator Tools Hub:** https://flippinfinadventures.com/creator-tools/

**Your files never leave your device.** Every step runs locally in the browser. Nothing is uploaded.

## Features
- **Load media:** drag-and-drop, file picker, or paste (Ctrl+V / ⌘V). Videos the browser can play (MP4, MOV, WebM) and images (JPG, PNG, WebP). Play, pause, mute, and scrub a video while the overlays stay on top.
- **Vertical 9:16 overlay modes:** YouTube Shorts, TikTok, Instagram Reels, Instagram / Facebook Stories, and a Universal safe zone (the area that stays clear on all of them). Each mode draws a simple, generic mock of the platform layout (top bar, right-side action column, bottom username/caption/audio area, progress bar), a shaded unsafe area, and a dashed safe-area guide. Toggles: platform UI mock, unsafe shading, safe-box guide, center & thirds grid, and overlay opacity. The keep-clear margins for the selected mode are listed in pixels on a 1080 × 1920 frame.
- **Thumbnail mode (16:9):** previews the image as a thumbnail at realistic sizes side by side: home grid (360 × 202), search result (500 × 281), suggested sidebar (168 × 94), mobile feed, and tiny (120 × 68). Options: generic duration badge with custom text, optional watch-progress bar, light or dark page background, a mock title line you can type, and a squint test (blur and shrink). Warns when the image isn't 16:9 or is under 1280 × 720.
- **Text-box check:** drag on the preview to draw boxes where your captions or titles sit, or add a box. Move and resize with the pointer or keyboard (arrows move, Shift+arrows resize, Delete removes). Any box that overlaps an unsafe area gets a red outline and a message naming the platform UI that covers it.
- **Exports:** a PNG snapshot of the current preview with overlays (vertical modes at 1080 × 1920; thumbnail mode as the size grid), and a transparent PNG guide template (1080 × 1920 for vertical modes, 1920 × 1080 for thumbnails) to drop on a top track in CapCut or another editor as a guide layer. Clean file names such as `safe-zone-guide-shorts-1080x1920.png`.
- **Saved settings:** only tool settings are remembered in `localStorage` (`ff_safezone_v1`). **Clear saved settings** restores the defaults. Videos and images are never stored.
- **Compact phone layout:** on screens up to 760 px wide, the preview mode is a dropdown and Guides, Text check, and Export open as pull-up sheets from a bottom bar. FAQ and tips are collapsed.

## Safe-zone figures (1080 × 1920)
Unofficial guide. Platform layouts vary by device and change over time. Where published figures disagree, the more cautious (larger) margin is used.

| Mode | Top | Bottom | Left | Right | Right action column |
| --- | --- | --- | --- | --- | --- |
| YouTube Shorts | 288 | 672 | 65 | 65 | 232 wide, from y 710 down to y 1248 |
| TikTok | 240 | 660 | 120 | 120 | x 780–960, y 840–1260 |
| Instagram Reels | 269 | 672 | 65 | 65 | 227 wide, from y 1152 down to y 1248 |
| Instagram / Facebook Stories | 269 | 672 | 65 | 65 | — |
| Universal safe zone | 288 | 672 | 120 | 300 | included in the 300 right margin |

Notes:
- **YouTube Shorts:** YouTube Help's picture of the Shorts editor guides is labelled 15% top, 28% bottom, 6% each side, and a right-hand strip of about 21.5% over the lower part. Google's vertical video ad safe zone uses 288 top, 672 bottom, 48 left, 192 right. The bottom uses the larger ad figure (672) because descriptions and ads cover more. Measured organic figures published elsewhere are smaller (about 144–180 top, 190–470 bottom).
- **TikTok:** TikTok Creator Academy's safe-zone guide, drawn on 720 × 1280, scales to 240 top, 660 bottom, 120 each side, plus 300 from the right over the lower part. TikTok's in-feed ad template gives the same margins, with the button column at x 780–960, y 840–1260.
- **Instagram Reels and Stories:** Meta's ads guidance says to keep 14% top, 35% bottom, and 6% each side clear (269, 672, 65 px), and its diagram marks the right 21% over the bottom 40% for Reels. Meta publishes no figures for organic Reels or Stories; measured organic margins are smaller, so these are cautious.
- **Universal:** the largest margin on each side across the modes above.

### Sources
- BUBI Productions, social media safe zones compared (platform pages checked 19 December 2026): https://bubiproductions.com/insights/social-media-safe-zones
- Google Ads Help, About video ad specs (universal safe zones for video ads on YouTube): https://support.google.com/google-ads/answer/13547298?hl=en
- Softphoria, YouTube Shorts safe zone measured margins: https://softphoria.com/tools/youtube-shorts-safe-zone
- Faceless, YouTube Shorts safe zone: https://faceless.so/tools/youtube-shorts-safe-zone
- Chipscat, TikTok safe zone pixel margins: https://www.chipscat.com/en/blog/tiktok-safe-zone/
- CaptionCraft, Instagram Reels safe zone: https://www.captioncraft.studio/tools/instagram-reels-safe-zone
- PostingCat, Instagram Story and Reels safe zone guide: https://postingcat.com/blog/instagram-story-and-reels-safe-zone-guide

Platform names are used only to describe each layout. This tool is not affiliated with YouTube, Google, TikTok, Instagram, Facebook, or Meta.

## Privacy
Your files stay on your device. Videos and images are opened and previewed entirely inside your own browser and are never uploaded to Flippin Fin Adventures or any other server; we never store them, and no one else can see, access, or use them through this tool. No account or sign-up is needed. Only your tool settings (like the selected mode, overlay toggles, and thumbnail options) are remembered in your own browser, and the **Clear saved settings** button clears them. Once the page has loaded, previewing and downloading work offline. The page uses privacy-friendly, cookie-free Cloudflare Web Analytics only for anonymous page-view counts and page-performance stats; it never receives your files or their data. You can verify this in your browser's developer tools Network tab while using the tool.

## Usage
Open the tool in any modern desktop or mobile browser, add a vertical video or image, pick a platform mode, draw text boxes over your captions if you like, then download a snapshot or a transparent guide.

## Credits
See [CREDITS.md](./CREDITS.md).

## License
See [LICENSE](./LICENSE).
