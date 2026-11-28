# Expense & Budget Visualizer

A mobile-friendly web application to record, manage, and visualize daily expenses — built with pure HTML, CSS, and Vanilla JavaScript.

---

## Features

### MVP
| Feature | Description |
|---|---|
| **Input Form** | Add transactions with item name, amount (IDR), and category (Food / Transport / Fun). Full validation on all fields. |
| **Transaction List** | Scrollable list of all transactions showing name, amount, category, and date. Each entry can be deleted individually. |
| **Total Balance** | Live total spending in Indonesian Rupiah, always visible at the top. Recalculates on every add/delete. |
| **Pie Chart** | Chart.js pie chart showing expense distribution by category. Updates automatically with every data change. |
| **Data Persistence** | All data stored in Browser `localStorage`. Survives page refresh and browser restart. |

### Optional Challenges
| Feature | Description |
|---|---|
| **Dark / Light Mode** | Toggle between dark and light themes. Preference is persisted in `localStorage`. |
| **Monthly Summary** | Overview of spending grouped by calendar month. Select a specific month for a detailed breakdown by category. |
| **Sort Transactions** | Sort the transaction list by: Latest (default), Amount ↓, Amount ↑, Category A–Z, Category Z–A. Sort preference is persisted. |

---

## Tech Stack

- **HTML5** — semantic structure
- **CSS3** — custom properties, grid, flexbox, media queries
- **Vanilla JavaScript (ES6+)** — no frameworks
- **[Chart.js 4](https://www.chartjs.org/)** — pie chart via CDN
- **Browser localStorage API** — client-side persistence

No build tools, no package manager, no backend.

---

## Project Structure

```
CodingCamp-23November26-Vella/
├── index.html          ← Application entry point
├── css/
│   └── style.css       ← All styles (single file)
├── js/
│   └── script.js       ← All logic (single file)
├── README.md
└── .kiro/
    └── steering/
        ├── product.md
        ├── tech.md
        └── structure.md
```

---

## How to Run

No installation or build step required.

1. Clone or download this repository.
2. Open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari).

That's it. The application runs entirely client-side.

> **Tip:** Use a local server (e.g. VS Code Live Server extension) if your browser restricts `file://` access to `localStorage`.

---

## Browser Compatibility

Tested on current versions of Chrome, Firefox, Edge, and Safari.  
Internet Explorer is not supported.

---

## CodingCamp Submission

This project is submitted as part of **CodingCamp 2024**.  
Submission configuration is located in `.kiro/steering/`.
