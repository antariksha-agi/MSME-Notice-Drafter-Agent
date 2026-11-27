import { useEffect, useState } from "react";
import { Spinner } from "./Spinner";

/** Shown while the request is in flight. Only reports real elapsed time. */
export function LoadingPanel({ onCancel }: { onCancel: () => void }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const started = Date.now();
    const id = window.setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col gap-4 rounded-2xl bg-ink-900 p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-6"
    >
      <div className="flex items-start gap-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-teal-300">
          <Spinner />
        </span>
        <div>
          <p className="font-semibold">Analysing invoice…</p>
          <p className="mt-0.5 text-sm leading-6 text-ink-300">
            Checking eligibility, calculating interest and, if the invoice qualifies, drafting the notice. Drafting
            can take up to a minute.
          </p>
        </div>
      </div>
      <div className="flex items-center gap-4 sm:shrink-0">
        <span className="font-mono text-sm tabular-nums text-ink-300" aria-label={`${seconds} seconds elapsed`}>
          {String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}
        </span>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg px-3 py-2 text-sm font-medium text-ink-200 ring-1 ring-inset ring-white/15 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
