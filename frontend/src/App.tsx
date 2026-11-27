import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, submitInvoice } from "./api/client";
import { Header } from "./components/Header";
import { InvoiceForm } from "./components/InvoiceForm";
import { Landing } from "./components/Landing";
import { ResultsView } from "./components/ResultsView";
import { EMPTY_FORM, toRequest, type FormValues } from "./lib/validation";
import type { InvoiceRequest, InvoiceResponse } from "./types/invoice";

type View = "home" | "form" | "result";

export default function App() {
  const [view, setView] = useState<View>("home");
  const [formValues, setFormValues] = useState<FormValues>(EMPTY_FORM);
  const [formKey, setFormKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [submission, setSubmission] = useState<{ request: InvoiceRequest; result: InvoiceResponse } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const runRequest = useCallback(async (values: FormValues) => {
    const request = toRequest(values);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setFormValues(values);
    setError(null);
    setSubmitting(true);
    try {
      const result = await submitInvoice(request, controller.signal);
      setSubmission({ request, result });
      setView("result");
    } catch (err) {
      // Aborted by the user (Cancel, New notice, Home) — not an error to show.
      if (controller.signal.aborted) return;
      setError(err instanceof ApiError ? err : new ApiError("Something went wrong. Please try again."));
      setView("form");
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setSubmitting(false);
      }
    }
  }, []);

  const startNew = () => {
    abortRef.current?.abort();
    setFormValues(EMPTY_FORM);
    setFormKey((k) => k + 1);
    setError(null);
    setSubmission(null);
    setView("form");
  };

  const editCurrent = () => {
    setError(null);
    setFormKey((k) => k + 1);
    setView("form");
  };

  const cancel = () => {
    abortRef.current?.abort();
  };

  const goHome = () => {
    abortRef.current?.abort();
    setError(null);
    setView("home");
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg"
      >
        Skip to content
      </a>
      <Header onHome={goHome} onNew={startNew} showNewAction={view !== "form"} />
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {view === "home" && <Landing onStart={startNew} />}
        {view === "form" && (
          <InvoiceForm
            key={formKey}
            initialValues={formValues}
            submitting={submitting}
            error={error}
            onSubmit={runRequest}
            onCancel={cancel}
            onBack={submission ? () => setView("result") : goHome}
          />
        )}
        {view === "result" && submission && (
          <ResultsView
            request={submission.request}
            result={submission.result}
            onNew={startNew}
            onEdit={editCurrent}
            onRetry={() => {
              setView("form");
              void runRequest(formValues);
            }}
          />
        )}
      </main>
      <footer className="border-t border-ink-200/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-xs text-ink-400 sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>MSME Shield drafts notices for human review. It does not provide legal advice.</p>
          <p>Calculations follow the MSMED Act, 2006 as implemented by the server.</p>
        </div>
      </footer>
    </div>
  );
}
