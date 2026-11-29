import { useEffect, useState } from 'react';
import { fetchTickets, updateTicketStatus } from './api/mockApi.js';

const STATUSES = ['Open', 'In progress', 'Resolved'];
const FILTERS = ['All', ...STATUSES];

function statusClass(status) {
  return `badge badge-${status.toLowerCase().replace(' ', '-')}`;
}

export default function App() {
  const [tickets, setTickets] = useState(null); // null = still loading
  const [loadError, setLoadError] = useState('');
  const [filter, setFilter] = useState('All');
  // Draft status chosen in each ticket's <select>, keyed by ticket id.
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [saveError, setSaveError] = useState(null); // { ticketId, message }
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetchTickets()
      .then((data) => {
        if (!cancelled) setTickets(data);
      })
      .catch(() => {
        if (!cancelled) setLoadError('Could not load the tickets. Please reload the page.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleTickets =
    tickets === null
      ? []
      : filter === 'All'
        ? tickets
        : tickets.filter((ticket) => ticket.status === filter);

  const countFor = (status) =>
    tickets === null ? 0 : tickets.filter((t) => t.status === status).length;

  async function handleSave(ticket) {
    const newStatus = drafts[ticket.id] ?? ticket.status;
    if (newStatus === ticket.status) return;

    setSavingId(ticket.id);
    setSaveError(null);
    setSuccess('');

    try {
      const saved = await updateTicketStatus(ticket.id, newStatus);
      // Only update the displayed status AFTER the save succeeds —
      // a failed save never overwrites the last saved status.
      setTickets((prev) =>
        prev.map((t) => (t.id === saved.id ? saved : t))
      );
      setDrafts((prev) => ({ ...prev, [ticket.id]: saved.status }));
      setSuccess(
        `Ticket #${ticket.id} saved as “${saved.status}”. The filter now reflects the new status.`
      );
    } catch (err) {
      // Keep the old status visible; the draft keeps the attempted value
      // so the same change can be retried without re-selecting it.
      setSaveError({
        ticketId: ticket.id,
        message: `Save failed for ticket #${ticket.id}: ${err.message} Your last saved status (“${ticket.status}”) is unchanged — please try again.`,
      });
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="page">
      <header className="header">
        <h1>Support Ticket Dashboard</h1>
        <p className="subtitle">
          RSVR Technologies — ReactJS Development internship task
        </p>
      </header>

      <main>
        {/* Live regions: success is polite, errors are assertive. */}
        {success && (
          <p className="notice notice-success" role="status" aria-live="polite">
            {success}
          </p>
        )}
        {saveError && (
          <p className="notice notice-error" role="alert">
            {saveError.message}
          </p>
        )}

        {loadError && (
          <p className="notice notice-error" role="alert">
            {loadError}
          </p>
        )}

        {tickets === null && !loadError && (
          <p className="loading" role="status" aria-live="polite">
            <span className="spinner" aria-hidden="true" />
            Loading tickets…
          </p>
        )}

        {tickets !== null && (
          <>
            <section aria-label="Filter tickets by status" className="filters">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  className={`filter-btn${filter === f ? ' filter-btn-active' : ''}`}
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                >
                  {f === 'All'
                    ? `All (${tickets.length})`
                    : `${f} (${countFor(f)})`}
                </button>
              ))}
            </section>

            {visibleTickets.length === 0 ? (
              <p className="empty" role="status">
                No tickets match the selected filter
                {filter !== 'All' ? ` (“${filter}”). ` : '. '}
                Try a different filter.
              </p>
            ) : (
              <ul className="ticket-list">
                {visibleTickets.map((ticket) => {
                  const draft = drafts[ticket.id] ?? ticket.status;
                  const isSaving = savingId === ticket.id;
                  const hasFailed = saveError?.ticketId === ticket.id;
                  const unchanged = draft === ticket.status;

                  return (
                    <li key={ticket.id} className="ticket-card">
                      <div className="ticket-main">
                        <div className="ticket-head">
                          <span className="ticket-id">#{ticket.id}</span>
                          <span className={statusClass(ticket.status)}>
                            {ticket.status}
                          </span>
                        </div>
                        <h2 className="ticket-title">{ticket.title}</h2>
                      </div>

                      <div className="ticket-controls">
                        <label htmlFor={`status-${ticket.id}`}>
                          Change status
                        </label>
                        <select
                          id={`status-${ticket.id}`}
                          value={draft}
                          disabled={isSaving}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [ticket.id]: e.target.value,
                            }))
                          }
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="save-btn"
                          disabled={isSaving || unchanged}
                          onClick={() => handleSave(ticket)}
                        >
                          {isSaving
                            ? 'Saving…'
                            : hasFailed
                              ? 'Retry save'
                              : 'Save status'}
                        </button>
                      </div>

                      {hasFailed && (
                        <p className="ticket-error" role="alert">
                          The first save failed by design (see the note
                          below). Your last saved status is still “
                          {ticket.status}”. Press “Retry save” — the retry
                          succeeds.
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            <p className="demo-note">
              <strong>Demo note:</strong> the first status save you attempt
              fails on purpose (a deterministic flag in the mock API), so the
              failed-save behaviour can be reproduced. Retry the same save and
              it succeeds. Use “Restart demo” to reset the app and reproduce
              the failed save again.
            </p>
            <button
              type="button"
              className="restart-btn"
              onClick={() => window.location.reload()}
            >
              Restart demo
            </button>
          </>
        )}
      </main>

      <footer className="footer">
        Built with React + Vite. Data comes from a mock asynchronous API
        (see <code>src/api/mockApi.js</code>).
      </footer>
    </div>
  );
}
