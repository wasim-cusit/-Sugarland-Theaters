# Sugarland Theaters – Responsive Seat Booking Prototype

A front-end prototype demonstrating a responsive, accessible seat booking UI for cinemas/theatres. It adapts across desktop, tablet, and mobile with sector-based layouts and tap-to-zoom drill-in on small screens.

## Quick Start
- Option 1: Open `index.html` directly in your browser.
- Option 2: Serve locally for best results (recommended):
  - Use VS Code Live Server extension, or
  - Run any static server (e.g., `npx serve` or `python -m http.server`) in the project directory and open the shown URL.

## Files
- `index.html` – App shell, structure, and regions for different screen sizes.
- `styles.css` – Visual design, responsive breakpoints, and component styles.
- `app.js` – Layout generation, seat selection logic, and mobile sector overlay.
- `README.md` – This file.

## Features
- Desktop/Tablet: Full seating map with 3x3 sectors (similar to the provided image layout).
- Mobile: Sector list cards. Tap a sector to open a bottom-sheet overlay with a zoomed seat grid.
- Adaptive Controls:
  - Desktop: Right sidebar with live selection summary and action buttons.
  - Tablet: Header toolbar with quick actions and an inline legend.
  - Mobile: Sticky footer showing selection count and actions.
- Seat States: Available, Selected, Occupied (demo occupied seats randomized at load with a seeded RNG).
- Accessibility:
  - Buttons for each seat with `aria-label`.
  - Live region updates for selection summary.
  - Focus-visible outlines and decent contrast.

## Breakpoints
- Mobile: `< 600px`
  - Sector cards (`#mobileSectors`) displayed; full seat map hidden.
  - Sticky footer controls visible.
- Tablet: `600px – 1023px`
  - Full seat map visible with larger seat size.
  - Header toolbar visible; sidebar hidden.
- Desktop: `>= 1024px`
  - Full seat map + sidebar visible.

## Interaction
- Click/tap any available seat to toggle selection.
- Occupied seats are disabled visually and logically.
- Use Clear/Reset to remove all selections.
- Proceed buttons surface a summary (alert) with selected seat IDs (e.g., `A2-RowColKey`).

## Data Model
- Sectors: 3x3 grid defined in `app.js > layoutConfig.sectors` with `{ id, rows, cols }`.
- Seats: Identified by key `sector-row-col` (e.g., `A2-3-7`).
- Demo occupancy: Generated via `generateOccupied()` using a seeded pseudo-random function for stable results across reloads.

## How to Customize
- Change the layout: edit `layoutConfig.sectors` to add/remove sectors or tweak rows/cols.
- Adjust occupied percentage: tweak the ratio in `generateOccupied()`.
- Styles: modify CSS variables in `:root` for quick theme changes.

## Roadmap / Next Steps
- Keyboard navigation across seats (arrow keys) and grid semantics per sector.
- Seat labels and row/column headers on demand.
- Price categories and best-seat suggestions.
- Persist selections in localStorage or via API.
- Integrate with backend seat availability and booking endpoints.

## Notes
This is a UI prototype intended for usability tests and iteration. The Proceed action shows an alert with the current selection; integrate this with your app’s booking flow and APIs as needed.
