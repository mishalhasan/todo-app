# Todo List App

A simple **vanilla JavaScript Todo List** app with persistent storage, filtering, and clear completed functionality.

---

## Features

- Add, delete, and mark todos as completed
- Filter todos by:
  - All
  - Active
  - Completed
- Clear all completed todos in one click
- Todos persist across page refreshes using **localStorage**
- Accessible ARIA labels for better UX
- Dynamic todo count

---

## Usage

1. Clone the repo:

   ```bash
   git clone <repo-url>

   ```

2. Open index.html in a browser

3. Start adding todos!

---

## Contents

- `index.html` – main HTML file
- `styles.css` – basic styling for the app
- `script.js` – handles all app logic

---

### Data-First Architecture

This app uses a **data-first approach**:

1. The `todos` array is the single source of truth.
2. All user interactions (adding, updating, deleting, completing todos) modify this array first.
3. Any change to `todos` is immediately synchronized with `localStorage` and the DOM using the `synchDisplayData()` helper.
4. This ensures that **UI always reflects the current state**, avoids inconsistent rendering, and keeps storage in sync automatically.

> Core Reasoning: By thinking of the app in terms of **state changes first**, the logic is simpler, easier to maintain, and easier to extend (e.g., adding filters, sorting, or editing todos).

---
