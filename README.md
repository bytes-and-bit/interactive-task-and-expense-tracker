# Interactive Task & Expense Tracker

**Live Demo:** https://classy-dolphin-c40962.netlify.app  
**Tech Stack:** HTML5, CSS3 (Grid/Flexbox), Vanilla JavaScript (ES6+), Web Storage API (`localStorage`)

A lightweight, zero-dependency productivity and expense tracking web application built with semantic HTML, responsive CSS, and modular vanilla JavaScript.

## Key Features
- **Task Management:** Create tasks via form submission or `Enter` key, toggle completion states, filter by `All`, `Active`, or `Completed`, and delete individual items.
- **Expense Logging:** Log categorized expenses with live USD currency formatting (`Intl.NumberFormat`), real-time metric summaries, and bulk clearing.
- **Client-Side Persistence:** Automatically syncs tasks and expenses to `localStorage` with safe fallback handling for restricted browser environments.

## Technical Decisions & Edge-Case Handling
- **XSS Prevention:** User-generated strings are rendered strictly via `document.createElement()` and `textContent` rather than `innerHTML`, neutralizing raw HTML or script injection.
- **Whitespace Validation:** Inputs are sanitized with `.trim()` before state updates to reject empty or whitespace-only entries.
- **Event Delegation:** Uses `closest()` listeners on parent `<ul>` containers rather than attaching individual listeners to every dynamic row, keeping memory usage flat.
- **Accessibility:** Includes semantic landmarks, `aria-live="polite"` status regions, screen-reader labels, and visible keyboard focus states.

## Run Locally
1. Clone the repository:
   ```bash
   git clone [https://github.com/](https://github.com/)bytes-and-bit/task-expense-tracker.git
