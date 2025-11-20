import { createFileRoute } from '@tanstack/router';

export const Route = createFileRoute('/about')({
  component: AboutRoute
});

function AboutRoute() {
  return (
    <div className="prose prose-invert max-w-3xl text-slate-200">
      <h1>About Flash Cards</h1>
      <p>
        Flash Cards is a focused interview-prep companion. It blends spaced repetition with rich Markdown answers to help you
        stay sharp on front-end fundamentals, TanStack tooling, and modern web concepts.
      </p>
      <h2>Keyboard Shortcuts</h2>
      <ul>
        <li>
          <kbd className="rounded bg-slate-800 px-2 py-1 text-sm">←</kbd> /{' '}
          <kbd className="rounded bg-slate-800 px-2 py-1 text-sm">→</kbd> — Navigate between questions
        </li>
        <li>
          <kbd className="rounded bg-slate-800 px-2 py-1 text-sm">Space</kbd> — Toggle the answer visibility
        </li>
        <li>
          <kbd className="rounded bg-slate-800 px-2 py-1 text-sm">S</kbd> — Shuffle the deck
        </li>
        <li>
          <kbd className="rounded bg-slate-800 px-2 py-1 text-sm">K</kbd> — Mark a question as known
        </li>
        <li>
          <kbd className="rounded bg-slate-800 px-2 py-1 text-sm">R</kbd> — Mark a question for review later
        </li>
      </ul>
      <h2>Data Safety</h2>
      <p>
        Markdown content is rendered through <code>react-markdown</code> with <code>rehype-sanitize</code> to prevent unsafe HTML.
        All API calls are validated with Zod on both client and server.
      </p>
      <h2>Extending</h2>
      <p>
        The backend exposes a REST API under <code>/api</code>. Because there is no authentication layer yet, the app is designed
        for personal use. The architecture leaves space to integrate auth providers or multi-user support in the future.
      </p>
    </div>
  );
}
