# Technology Stack

## Core Technologies
- **HTML** — Semantic markup for all structure and content.
- **CSS** — All styling, layout, and responsive design. No CSS preprocessors.
- **Vanilla JavaScript** — All interactivity and application logic. No frameworks or libraries except where explicitly listed below.

## Allowed Libraries
- **Chart.js** (CDN) — Permitted solely for rendering the expense pie chart. Load via `<script>` tag; do not install via npm.

## Data Persistence
- **Browser localStorage API** — All transaction data and user preferences (e.g. theme) must be stored and retrieved using `localStorage`. No backend, no server, no database.

## Constraints
- No JavaScript frameworks (React, Vue, Angular, Svelte, etc.).
- No CSS frameworks (Bootstrap, Tailwind, etc.).
- No backend runtime (Node.js, Python, PHP, etc.).
- No build tools (Webpack, Vite, Parcel, etc.).
- No package manager dependencies (`package.json` is not needed).

## Browser Compatibility
- Must work correctly in modern evergreen browsers: Chrome, Firefox, Edge, and Safari (current and one version back).
- No polyfills required for legacy browsers (IE is not a target).

## Responsive Design
- The layout must be functional and visually coherent on both desktop (≥ 768 px) and mobile (< 768 px) screen widths.
- Use CSS media queries or a fluid/grid layout to achieve responsiveness.
