# Support Ticket Dashboard

A small support ticket dashboard built for the **RSVR Technologies
ReactJS Development internship** task.

- View three support tickets loaded from a mock asynchronous API.
- Filter tickets by status.
- Change a ticket's status from the list (keyboard-friendly controls).
- The first save attempt fails in a predictable way; retrying succeeds
  (see "How to reproduce the failed save" below).

## How to run the app

Requirements: Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Then open the URL shown in the terminal (usually
http://localhost:5173). The app runs entirely in the browser — no
backend server is needed; the "API" is a mock module inside the project
(`src/api/mockApi.js`).

To build for production:

```bash
npm run build
npm run preview
```

## How to reproduce the failed save

The mock API is deliberately designed so the **first status update in a
page session always fails** with a simulated network error. This is a
deterministic flag (`failNextSave` in `src/api/mockApi.js`), not a
random failure, so anyone can reproduce it exactly:

1. Run the app and wait for the tickets to load.
2. Pick any ticket — for example ticket **#101 "Invoice PDF fails to
   download"** (Open).
3. Change its status in the dropdown — for example to **"In progress"**.
4. Click **"Save status"**.
5. The save fails and a red error message appears:
   *"Save failed for ticket #101 … Your last saved status ("Open") is
   unchanged — please try again."*
   The status badge still shows **Open** — the failed save does **not**
   overwrite the last saved status.
6. To reproduce it again from the start, click **"Restart demo"** (this
   reloads the page and resets the flag) and repeat the steps above.

## How to verify the retry works

1. After the failed save above, click **"Retry save"** on the same
   ticket (the dropdown still holds the status you chose, so you do not
   need to re-select it).
2. The save succeeds and a green confirmation appears.
3. The ticket's status badge now shows the new status (e.g.
   **In progress**).
4. Change the filter at the top — for example to **"In progress"** —
   and confirm the ticket now appears under that filter. Filter to
   **"Open"** and confirm it no longer appears there.
5. To check the empty-filter message: move every ticket out of a status
   (for example change #103 from "Resolved" to "Open"), then filter by
   **"Resolved"** — the app shows *"No tickets match the selected
   filter"*.

Keyboard access: the filters are buttons, the status changer is a
native `<select>` with a `<label>`, and focus is always visible.
Everything on the page works with Tab / arrow keys / Enter / Space,
and status and error messages are announced through `aria-live`
regions.

## Project structure

```
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx            # React entry point
│   ├── App.jsx             # Dashboard UI (list, filter, status change)
│   ├── App.css             # Styling
│   └── api/
│       └── mockApi.js      # Mock async API + deterministic failed save
└── README.md
```

## AI tools

This project was built with AI assistance: the code was written with
**Muse** (an AI coding assistant), following the task brief from RSVR
Technologies. The mock API, the failed-save behaviour and the UI were
all implemented to the brief, and the code was checked by building the
app and running its mock API logic.

Checks verified during development (build, mock API logic tests, and
the working preview of every state):

- `npm install`, `npm run dev` and `npm run build` all complete
  without errors.
- The three tickets load and display with a loading state first.
- Filtering by each status shows the right tickets, and an empty filter
  shows the "no tickets" message.
- The first save fails with the error message, the old status stays
  visible, and the retry succeeds and updates the filter.
- Every control works from the keyboard alone (native buttons and
  selects, with a visible focus style).

I reviewed the working preview and a marked step-by-step tour of the
dashboard before submitting, and I will run the app myself
(`npm install`, `npm run dev`) before any interview.
