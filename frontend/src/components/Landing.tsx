import { Button } from "./Button";
import { ArrowRightIcon, CalculatorIcon, DocumentIcon, ScaleIcon } from "./Icons";

const steps = [
  {
    Icon: ScaleIcon,
    title: "Eligibility check",
    body: "Confirms Udyam registration and that the supplier is a manufacturer or service provider.",
  },
  {
    Icon: CalculatorIcon,
    title: "Interest calculation",
    body: "Finds the due date (agreed terms, capped at 45 days) and compounds interest monthly at three times the RBI bank rate.",
  },
  {
    Icon: DocumentIcon,
    title: "Notice drafting",
    body: "If the invoice is eligible and overdue, drafts a payment-demand notice grounded in the MSMED Act text.",
  },
];

export function Landing({ onStart }: { onStart: () => void }) {
  return (
    <div className="space-y-14 sm:space-y-20">
      <section className="relative overflow-hidden rounded-3xl bg-ink-900 px-6 py-12 text-white sm:px-12 sm:py-16 lg:px-16 lg:py-20">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:36px_36px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-teal-500/25 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/8 px-3 py-1 text-xs font-medium tracking-wide text-teal-200 ring-1 ring-inset ring-white/10">
            <span className="size-1.5 rounded-full bg-teal-400" aria-hidden="true" />
            Section 15–16, MSMED Act 2006
          </p>
          <h1 className="mt-6 text-3xl font-semibold leading-tight tracking-tight text-balance sm:text-5xl sm:leading-[1.08]">
            Turn an unpaid invoice into a ready-to-review demand notice.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-ink-200 sm:text-lg">
            Enter the invoice once. MSME Shield checks statutory eligibility, calculates the interest your buyer
            owes, and drafts a professional payment-demand notice.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onStart}
              className="focus-ring group inline-flex h-12 items-center justify-center gap-2.5 rounded-lg bg-teal-400 px-6 text-[15px] font-semibold text-ink-950 shadow-lg shadow-teal-900/30 transition-colors hover:bg-teal-300"
            >
              Generate notice
              <ArrowRightIcon width={18} height={18} className="transition-transform group-hover:translate-x-0.5" />
            </button>
            <p className="text-sm text-ink-300">Takes about a minute. No account needed.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="how-heading">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">How it works</p>
            <h2 id="how-heading" className="mt-2 text-2xl font-semibold tracking-tight text-ink-900">
              Three checks, one request
            </h2>
          </div>
        </div>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map(({ Icon, title, body }, i) => (
            <li key={title} className="relative rounded-2xl bg-white p-6 ring-1 ring-ink-200/70">
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-100">
                  <Icon />
                </span>
                <span className="font-mono text-xs text-ink-300">0{i + 1}</span>
              </div>
              <h3 className="mt-5 font-semibold text-ink-900">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-500">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-dashed border-ink-300 bg-paper p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="max-w-2xl">
          <h2 className="font-semibold text-ink-900">Drafts, not legal advice</h2>
          <p className="mt-1.5 text-sm leading-6 text-ink-500">
            Every notice is marked for human review. Check names, amounts and dates, and consult a professional
            before sending anything to a buyer.
          </p>
        </div>
        <Button variant="secondary" onClick={onStart} trailingIcon={<ArrowRightIcon width={16} height={16} />}>
          Start with an invoice
        </Button>
      </section>
    </div>
  );
}
