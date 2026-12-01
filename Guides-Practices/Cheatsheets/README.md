# Cheatsheets

Open [index.html](index.html) to browse all topics through the shared sidebar. Each HTML page also works on its own.

## File layout

- HTML pages at the root keep their existing URLs.
- `css/` contains the stylesheets loaded by the pages, including isolated demo styles.
- `css/source/` contains the Tailwind input files for the hub and shared reference styles.
- `js/` contains navigation and shared demo behavior.
- `assets/images/` contains the original images and custom cursor PNGs.
- `assets/videos/` contains the original video.

## Rebuilding shared styles

Run these commands from this folder after changing shared styles or adding Tailwind utility classes:

```powershell
npx @tailwindcss/cli@4.1.17 -i ./css/source/cheatsheets.input.css -o ./css/cheatsheets.css --minify
npx @tailwindcss/cli@4.1.17 -i ./css/source/reference-sheet.input.css -o ./css/reference-sheet.css --minify
```

Edit `css/appearance-demos.css` and `css/interaction-demos.css` directly for their scoped demo styling. Asset URLs inside external CSS are relative to the CSS file; URLs in HTML and inline styles are relative to the HTML page.

Grid and Flexbox share `css/layout-guides.css` and `js/layout-guides.js`. Each guide includes presets, a live preview and layout source, practical patterns, and exercises. Its controls and scenario presets are initialized from that page's defaults.

The original cursor and transform effects are scoped separately from the shared reference interface. Preserve their colors, dimensions, hover targets, and transition rules when changing the surrounding layout.
