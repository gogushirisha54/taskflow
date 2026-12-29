# TaskFlow Bug Fix Report

## Summary
All 13 intentional bugs in the TaskFlow full-stack application have been identified, fixed, and verified with an automated test suite (`tests/taskflow.test.js` — 13/13 passing).

## Bugs Fixed

1. **`server.js` — Missing JSON body parser order**
   - **Fix:** Mounted `express.json()` middleware before `/api/tasks` routes so POST/PATCH request bodies are parsed properly.

2. **`public/index.html` — Form ID mismatch & wrapping**
   - **Fix:** Corrected the form ID from `taskForm` to `task-form` and fixed the wrapping form tags so form submission works as expected.

3. **`public/app.js` — XSS vulnerability**
   - **Fix:** Added `escapeHtml()` helper and escaped user-provided task content before rendering to the DOM.

4. **`public/app.js` — Status filter bug**
   - **Fix:** Changed assignment to strict equality (`t.status === status`) so filtering tasks by status works accurately.

5. **`public/app.js` — Duplicate event listeners**
   - **Fix:** Moved the board click event listener outside `render()` to prevent duplicate handlers from stacking on re-renders.

6. **`public/style.css` — Broken CSS reset**
   - **Fix:** Corrected the reset selector typo from `-` to `*`.

7. **`public/style.css` — Mobile layout overflow**
   - **Fix:** Updated the board grid columns to use `minmax(0, 1fr)` for clean mobile responsiveness.

8. **`public/style.css` — Toast overlay blocking clicks**
   - **Fix:** Added `pointer-events: none` to `.toast-stack` so toast notifications do not block interactions underneath.

9. **`src/routes/tasks.js` — Duplicate task IDs**
   - **Fix:** Updated ID generation to use `Math.max` over existing IDs to guarantee unique IDs after deletions.

10. **`src/routes/tasks.js` — Incorrect PATCH route path**
    - **Fix:** Fixed the PATCH endpoint path to `/:id`.

11. **`src/routes/tasks.js` & `public/app.js` — Search delay & race condition**
    - **Fix:** Removed the artificial search delay (`sleep`) on the backend and added stale query response guards on the frontend.

12. **`src/routes/tasks.js` — Invalid date acceptance**
    - **Fix:** Added strict UTC calendar date validation (`isValidDate`) to reject invalid dates.

13. **`src/db.js` — Concurrent write race condition**
    - **Fix:** Serialized concurrent write operations using a promise queue to ensure safe persistence.

## Verification
- Automated tests: `npm test` (13/13 passing in `tests/taskflow.test.js`)
- Local app tested via `npm start` at `http://localhost:4102`
