# Project Structure

## Required File Layout
```
CodingCamp-23November26-Vella/
├── index.html          ← Single HTML entry point
├── css/
│   └── style.css       ← All styles (the only CSS file)
├── js/
│   └── script.js       ← All application logic (the only JS file)
├── README.md           ← Project description and usage instructions
└── .kiro/
    └── steering/
        ├── product.md
        ├── tech.md
        └── structure.md
```

## Rules
- **One HTML file** — `index.html` at the project root. No additional HTML files.
- **One CSS file** — `css/style.css`. All styles must live here. Do not create additional `.css` files or `<style>` blocks in HTML.
- **One JavaScript file** — `js/script.js`. All application logic must live here. Do not create additional `.js` files or inline `<script>` blocks beyond the CDN import for Chart.js and the single `<script src="js/script.js">` tag.
- **README.md** — Must be present at the root with at minimum: project name, description, and how to run it.
- **`.kiro/` folder** — Must be retained as-is for CodingCamp submission requirements.

## What Must Not Be Added
- Additional CSS or JavaScript files beyond those listed above.
- A `node_modules/` folder or `package.json`.
- Any backend files (e.g. `server.js`, `.php`, `.py`).
- Build output folders (`dist/`, `build/`).
- Any file or folder not described here without prior approval.
