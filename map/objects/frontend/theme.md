---
type: object
cluster: frontend
universe: live
status: verified
verified_on: 2026-12-06
revision: main@358b453
entity: ../../../src/index.css
---

# Frontend theme

The app-wide theme is a browser preference controlled by a `budgetelite-theme` localStorage value and rendered through the `data-theme` attribute on `<html>`.

## Why this shape

Theme state is kept in `BudgetPlannerApp` so it is available before and after authentication. CSS variables and `data-theme="light"` rules apply the same palette across every routed page.

## Shape

- The shell reads a saved `light`/`dark` preference, otherwise the system light-mode preference: `../../../src/BudgetPlannerApp.jsx:32-38`.
- An effect writes `document.documentElement.dataset.theme`, color-scheme, and the saved preference: `../../../src/BudgetPlannerApp.jsx:42-45`.
- The shell renders a Light/Dark button beside account actions and passes the toggle to the login/register screen: `../../../src/BudgetPlannerApp.jsx:48-66`, `../../../src/BudgetPlannerApp.jsx:118`.
- The auth screen places the same toggle beside the card title in a flex header: `../../../src/pages/AuthScreen.jsx:24-38`.
- Shared glow-button pseudo-elements are disabled to prevent hover compositing artifacts; compact auth sizing prevents the title and theme switcher from clipping on narrow screens: `../../../src/index.css:87-100`, `../../../src/index.css:399-420`.
- `:root` defines the dark palette and `:root[data-theme="light"]` defines light surfaces, text, borders, cards, and controls: `../../../src/index.css:4-31`, `../../../src/index.css:399-494`.
- Light-mode rules also cover tax result surfaces and the email-verification banner: `../../../src/index.css:424-470`, `../../../src/BudgetPlannerApp.jsx:75-91`, `../../../src/pages/TaxCalculator.jsx:52-57`.

## Connected to

- **owns:** Theme selection, preference persistence, light/dark CSS variables, and toggle controls.
- **owned-by:** `src/BudgetPlannerApp.jsx`; auth state may change whether the shell or `AuthScreen` is rendered.
- **joins:** [`client-shell.md`](client-shell.md); all page components use shared Tailwind and CSS classes.
- **looks-like-but-is-not:** Budget or account persistence. This preference is UI-only browser state and must not replace the server budget or session database.

## If you change this

- **Hits:** Auth/login presentation, authenticated header, global cards, inputs, tables, text contrast, and mobile layout.
- **Does not hit:** API authorization, SQLite records, tax calculations, or budget values.

## Surfaces

| Surface | Role |
|---|---|
| Browser localStorage | Stores only the `budgetelite-theme` UI preference |
| `<html>` | Receives `data-theme` and `colorScheme` |
| Auth and app shells | Render the theme toggle |
| Shared CSS | Applies the selected palette to every page |

## See

- Source: `../../../src/BudgetPlannerApp.jsx`
- Source: `../../../src/pages/AuthScreen.jsx`
- Source: `../../../src/index.css`
- Related: [`client-shell.md`](client-shell.md)
