/**
 * Mock asynchronous API for the support ticket dashboard.
 *
 * This module stands in for a real backend. Every call is delayed on
 * purpose (simulated network latency) and works on an in-memory copy of
 * the ticket list, so the app can be run and reviewed without a server.
 *
 * FAILED-SAVE BEHAVIOUR (deterministic, by design — see README.md):
 * The FIRST call to updateTicketStatus() in a page session always fails
 * with a simulated network error. Every later call succeeds. This is a
 * deliberate flag (`failNextSave`), not a random failure, so the failed
 * save can be reproduced exactly and the retry can be verified.
 */

const LATENCY_MS = 600;

const INITIAL_TICKETS = [
  { id: 101, title: 'Invoice PDF fails to download', status: 'Open' },
  { id: 102, title: 'Update billing contact', status: 'In progress' },
  { id: 103, title: 'Duplicate confirmation email', status: 'Resolved' },
];

// In-memory store (a fresh copy per page load, so the demo is repeatable).
let tickets = INITIAL_TICKETS.map((ticket) => ({ ...ticket }));

// Deterministic flag: the very first update attempt fails, retries succeed.
let failNextSave = true;

/** Return a copy of all tickets after a simulated network delay. */
export function fetchTickets() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(tickets.map((ticket) => ({ ...ticket })));
    }, LATENCY_MS);
  });
}

/**
 * Update one ticket's status.
 * - The first call in the session rejects with a simulated network error.
 * - Later calls update the stored ticket and resolve with the saved ticket.
 */
export function updateTicketStatus(id, newStatus) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (failNextSave) {
        failNextSave = false;
        reject(
          new Error(
            'Simulated network error: the server could not save this change. Please try again.'
          )
        );
        return;
      }

      const ticket = tickets.find((t) => t.id === id);
      if (!ticket) {
        reject(new Error(`Ticket #${id} was not found.`));
        return;
      }

      ticket.status = newStatus;
      resolve({ ...ticket });
    }, LATENCY_MS);
  });
}

/** Reset the store (used by tests only; the app never calls this). */
export function __resetForTests() {
  tickets = INITIAL_TICKETS.map((ticket) => ({ ...ticket }));
  failNextSave = true;
}
