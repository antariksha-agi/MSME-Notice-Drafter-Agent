import { useEffect, useRef } from "react";
import type { InvoiceRequest, InvoiceResponse } from "../types/invoice";
import { BUSINESS_TYPES, getOutcome } from "../types/invoice";
import { formatDate, formatINR } from "../lib/format";
import { Alert } from "./Alert";
import { Button } from "./Button";
import { ArrowLeftIcon, PlusIcon } from "./Icons";
import { NoticePreview } from "./NoticePreview";
import { StatCard } from "./StatCard";

interface ResultsViewProps {
  request: InvoiceRequest;
  result: InvoiceResponse;
  onNew: () => void;
  onEdit: () => void;
  onRetry: () => void;
}

export function ResultsView({ request, result, onNew, onEdit, onRetry }: ResultsViewProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const outcome = getOutcome(result);
  const businessLabel = BUSINESS_TYPES.find((t) => t.value === request.business_type)?.label ?? request.business_type;

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Assessment</p>
          <h1 ref={headingRef} tabIndex={-1} className="mt-2 text-2xl font-semibold tracking-tight text-ink-900 outline-none sm:text-3xl">
            <span className="break-words">{request.supplier_name}</span>
            <span className="mx-2 font-normal text-ink-300" aria-hidden="true">→</span>
            <span className="sr-only"> to </span>
            <span className="break-words">{request.buyer_name}</span>
          </h1>
          <p className="mt-2 text-sm text-ink-500">
            Invoice of <span className="font-medium text-ink-700 tabular-nums">{formatINR(request.amount)}</span> dated{" "}
            {formatDate(request.invoice_date)} · {request.agreed_terms}-day terms
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onEdit} icon={<ArrowLeftIcon width={16} height={16} />}>
            Edit details
          </Button>
          <Button onClick={onNew} icon={<PlusIcon width={16} height={16} />}>
            Generate another
          </Button>
        </div>
      </div>

      <OutcomeAlert outcome={outcome} result={result} request={request} businessLabel={businessLabel} onRetry={onRetry} />

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Due date"
          value={formatDate(result.due_date)}
          caption={request.agreed_terms > 45 ? "Terms capped at 45 days" : `${request.agreed_terms} days from invoice`}
        />
        <StatCard
          label="Payment status"
          value={result.is_overdue ? "Overdue" : "Not yet due"}
          tone={result.is_overdue ? "negative" : "positive"}
          caption={result.is_overdue ? `Past ${formatDate(result.due_date)}` : `Due by ${formatDate(result.due_date)}`}
        />
        <StatCard
          label="Interest owed"
          value={formatINR(result.interest_owed)}
          tone={result.interest_owed > 0 ? "caution" : "neutral"}
          caption="Compounded monthly, 3× RBI bank rate"
        />
        <StatCard
          label="MSMED eligibility"
          value={result.eligible ? "Eligible" : "Not eligible"}
          tone={result.eligible ? "positive" : "negative"}
          caption={`${request.is_udyam ? "Udyam registered" : "Not Udyam registered"} · ${businessLabel}`}
        />
      </dl>

      {result.draft_message && result.draft_message.trim() && (
        <NoticePreview notice={result.draft_message} buyerName={request.buyer_name} invoiceDate={request.invoice_date} />
      )}
    </div>
  );
}

function OutcomeAlert({
  outcome,
  result,
  request,
  businessLabel,
  onRetry,
}: {
  outcome: ReturnType<typeof getOutcome>;
  result: InvoiceResponse;
  request: InvoiceRequest;
  businessLabel: string;
  onRetry: () => void;
}) {
  switch (outcome) {
    case "notice_ready":
      return (
        <Alert tone="success" title="Invoice is overdue — draft notice ready">
          {request.buyer_name} is past the due date and the supplier qualifies under the MSMED Act. Review the draft
          below, fill any placeholders, and have it checked before sending.
        </Alert>
      );
    case "notice_missing":
      return (
        <Alert
          tone="warning"
          role="alert"
          title="Notice was not returned"
          action={
            <Button variant="secondary" onClick={onRetry}>
              Try again
            </Button>
          }
        >
          The invoice qualifies for a notice, but the server responded without a draft. The calculated figures below
          are still valid. Trying again usually resolves this.
        </Alert>
      );
    case "not_overdue":
      return (
        <Alert tone="info" title="Not overdue yet — no notice needed">
          Payment is due by {formatDate(result.due_date)}. Interest under the Act starts accruing after this date, so
          there is nothing to claim yet.
        </Alert>
      );
    case "not_eligible": {
      const reasons: string[] = [];
      if (!request.is_udyam) reasons.push("the supplier is not Udyam registered");
      if (!["manufacturer", "service provider"].includes(request.business_type))
        reasons.push(`"${businessLabel}" is not a manufacturer or service provider`);
      return (
        <Alert tone="danger" title="Not eligible under the MSMED Act">
          The server's eligibility check requires a Udyam-registered manufacturer or service provider
          {reasons.length ? ` — here, ${reasons.join(" and ")}` : ""}. No notice was drafted. The figures below are
          shown for reference only.
        </Alert>
      );
    }
  }
}
