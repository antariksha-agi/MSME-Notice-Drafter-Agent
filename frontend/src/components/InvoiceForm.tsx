import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { ApiError } from "../api/client";
import { BUSINESS_TYPES } from "../types/invoice";
import {
  EARLIEST_INVOICE_DATE,
  MAX_RAW_INVOICE_CHARS,
  validate,
  type FormErrors,
  type FormValues,
} from "../lib/validation";
import { Alert } from "./Alert";
import { Button } from "./Button";
import { Field, describedBy, inputClass } from "./Field";
import { ArrowLeftIcon, ArrowRightIcon, ChevronDownIcon } from "./Icons";
import { LoadingPanel } from "./LoadingPanel";

interface InvoiceFormProps {
  initialValues: FormValues;
  submitting: boolean;
  error: ApiError | null;
  onSubmit: (values: FormValues) => void;
  onCancel: () => void;
  onBack: () => void;
}

const FIELD_ORDER: (keyof FormValues)[] = [
  "supplier_name",
  "buyer_name",
  "invoice_date",
  "amount",
  "agreed_terms",
  "is_udyam",
  "business_type",
  "raw_invoice",
];

export function InvoiceForm({ initialValues, submitting, error, onSubmit, onCancel, onBack }: InvoiceFormProps) {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [touched, setTouched] = useState<Partial<Record<keyof FormValues, boolean>>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);

  const errors: FormErrors = validate(values);
  const visibleError = (name: keyof FormValues) =>
    submitAttempted || touched[name] ? errors[name] : undefined;

  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  const set = <K extends keyof FormValues>(name: K, value: FormValues[K]) =>
    setValues((v) => ({ ...v, [name]: value }));
  const blur = (name: keyof FormValues) => setTouched((t) => ({ ...t, [name]: true }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);
    const firstInvalid = FIELD_ORDER.find((name) => errors[name]);
    if (firstInvalid) {
      const el =
        document.getElementById(firstInvalid === "is_udyam" ? "is_udyam-yes" : firstInvalid) ?? null;
      el?.focus();
      return;
    }
    onSubmit(values);
  };

  const errorCount = Object.keys(errors).length;

  return (
    <div className="mx-auto max-w-3xl">
      <button
        type="button"
        onClick={onBack}
        className="focus-ring -ml-2 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-ink-500 hover:text-ink-900"
      >
        <ArrowLeftIcon width={16} height={16} /> Back
      </button>
      <div className="mt-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">New notice</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">Invoice details</h1>
        <p className="mt-2 text-ink-500">
          Enter the unpaid invoice exactly as issued. All fields are required unless marked optional.
        </p>
      </div>

      {error && (
        <div ref={errorRef} tabIndex={-1} className="mt-6 outline-none">
          <Alert tone="danger" role="alert" title={error.message}>
            {error.details.length > 0 && (
              <ul className="list-disc space-y-0.5 pl-5">
                {error.details.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            )}
          </Alert>
        </div>
      )}

      {submitAttempted && errorCount > 0 && (
        <p className="sr-only" role="alert">
          {errorCount === 1 ? "1 field needs attention." : `${errorCount} fields need attention.`}
        </p>
      )}

      <form noValidate onSubmit={handleSubmit} className="mt-8" aria-describedby="form-help">
        <p id="form-help" className="sr-only">
          Submitting sends these details to the MSME Shield API for eligibility, interest and notice drafting.
        </p>
        <fieldset disabled={submitting} className="space-y-6">
          <Section title="Parties" description="Who issued the invoice and who owes payment.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="supplier_name" label="Supplier name" error={visibleError("supplier_name")} hint="Your business — the party demanding payment.">
                <input
                  id="supplier_name"
                  name="supplier_name"
                  type="text"
                  autoComplete="organization"
                  value={values.supplier_name}
                  onChange={(e) => set("supplier_name", e.target.value)}
                  onBlur={() => blur("supplier_name")}
                  aria-invalid={!!visibleError("supplier_name")}
                  aria-describedby={describedBy("supplier_name", visibleError("supplier_name"), true)}
                  required
                  className={inputClass(!!visibleError("supplier_name"))}
                  placeholder="e.g. Raj Enterprises"
                />
              </Field>
              <Field id="buyer_name" label="Buyer name" error={visibleError("buyer_name")} hint="The party that has not paid.">
                <input
                  id="buyer_name"
                  name="buyer_name"
                  type="text"
                  value={values.buyer_name}
                  onChange={(e) => set("buyer_name", e.target.value)}
                  onBlur={() => blur("buyer_name")}
                  aria-invalid={!!visibleError("buyer_name")}
                  aria-describedby={describedBy("buyer_name", visibleError("buyer_name"), true)}
                  required
                  className={inputClass(!!visibleError("buyer_name"))}
                  placeholder="e.g. Metro Corp"
                />
              </Field>
            </div>
          </Section>

          <Section title="Invoice" description="Used to work out the statutory due date and interest.">
            <div className="grid gap-5 sm:grid-cols-3">
              <Field id="invoice_date" label="Invoice date" error={visibleError("invoice_date")}>
                <input
                  id="invoice_date"
                  name="invoice_date"
                  type="date"
                  min={EARLIEST_INVOICE_DATE}
                  value={values.invoice_date}
                  onChange={(e) => set("invoice_date", e.target.value)}
                  onBlur={() => blur("invoice_date")}
                  aria-invalid={!!visibleError("invoice_date")}
                  aria-describedby={describedBy("invoice_date", visibleError("invoice_date"))}
                  required
                  className={inputClass(!!visibleError("invoice_date"))}
                />
              </Field>
              <Field id="amount" label="Invoice amount" error={visibleError("amount")}>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-ink-400" aria-hidden="true">
                    ₹
                  </span>
                  <input
                    id="amount"
                    name="amount"
                    type="text"
                    inputMode="decimal"
                    value={values.amount}
                    onChange={(e) => set("amount", e.target.value.replace(/,/g, ""))}
                    onBlur={() => blur("amount")}
                    aria-invalid={!!visibleError("amount")}
                    aria-describedby={describedBy("amount", visibleError("amount"))}
                    required
                    className={`${inputClass(!!visibleError("amount"))} pl-8 tabular-nums`}
                    placeholder="50000.00"
                  />
                </div>
              </Field>
              <Field
                id="agreed_terms"
                label="Payment terms"
                error={visibleError("agreed_terms")}
                hint="Days. Capped at 45 under the Act."
              >
                <div className="relative">
                  <input
                    id="agreed_terms"
                    name="agreed_terms"
                    type="text"
                    inputMode="numeric"
                    value={values.agreed_terms}
                    onChange={(e) => set("agreed_terms", e.target.value)}
                    onBlur={() => blur("agreed_terms")}
                    aria-invalid={!!visibleError("agreed_terms")}
                    aria-describedby={describedBy("agreed_terms", visibleError("agreed_terms"), true)}
                    required
                    className={`${inputClass(!!visibleError("agreed_terms"))} pr-14 tabular-nums`}
                    placeholder="30"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-ink-400" aria-hidden="true">
                    days
                  </span>
                </div>
              </Field>
            </div>
          </Section>

          <Section title="Supplier status" description="Determines whether the MSMED Act delayed-payment provisions apply.">
            <div className="grid gap-5 sm:grid-cols-2">
              <fieldset aria-describedby={visibleError("is_udyam") ? "is_udyam-error" : undefined}>
                <legend className="text-sm font-medium text-ink-800">Udyam registered?</legend>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(["yes", "no"] as const).map((opt) => {
                    const checked = values.is_udyam === opt;
                    return (
                      <label
                        key={opt}
                        htmlFor={`is_udyam-${opt}`}
                        className={`flex h-[46px] cursor-pointer items-center justify-center gap-2 rounded-lg text-[15px] font-medium ring-1 ring-inset transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-teal-600 ${
                          checked
                            ? "bg-teal-50 text-teal-900 ring-teal-600"
                            : visibleError("is_udyam")
                              ? "bg-white text-ink-700 ring-rose-400"
                              : "bg-white text-ink-700 ring-ink-200 hover:ring-ink-300"
                        }`}
                      >
                        <input
                          id={`is_udyam-${opt}`}
                          type="radio"
                          name="is_udyam"
                          value={opt}
                          checked={checked}
                          onChange={() => set("is_udyam", opt)}
                          onBlur={() => blur("is_udyam")}
                          className="sr-only"
                        />
                        <span
                          className={`grid size-4 place-items-center rounded-full ring-1 ring-inset ${checked ? "bg-teal-600 ring-teal-600" : "ring-ink-300"}`}
                          aria-hidden="true"
                        >
                          {checked && <span className="size-1.5 rounded-full bg-white" />}
                        </span>
                        {opt === "yes" ? "Yes" : "No"}
                      </label>
                    );
                  })}
                </div>
                {visibleError("is_udyam") && (
                  <p id="is_udyam-error" className="mt-1.5 text-sm text-rose-700">
                    {visibleError("is_udyam")}
                  </p>
                )}
              </fieldset>

              <Field id="business_type" label="Business activity" error={visibleError("business_type")}>
                <div className="relative">
                  <select
                    id="business_type"
                    name="business_type"
                    value={values.business_type}
                    onChange={(e) => set("business_type", e.target.value)}
                    onBlur={() => blur("business_type")}
                    aria-invalid={!!visibleError("business_type")}
                    aria-describedby={describedBy("business_type", visibleError("business_type"))}
                    required
                    className={`${inputClass(!!visibleError("business_type"))} h-[46px] appearance-none pr-10`}
                  >
                    <option value="" disabled>
                      Select activity…
                    </option>
                    {BUSINESS_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon
                    width={18}
                    height={18}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-400"
                  />
                </div>
              </Field>
            </div>
          </Section>

          <Section title="Original invoice" description="Paste the invoice text to give the notice drafter precise source facts.">
            <Field
              id="raw_invoice"
              label="Invoice text"
              optional
              error={visibleError("raw_invoice")}
              hint={
                <>
                  Include invoice number, currency and line items if you have them. If left blank, a summary of the
                  fields above is used. {values.raw_invoice.length > 0 && (
                    <span className="tabular-nums">
                      ({values.raw_invoice.length.toLocaleString("en-IN")}/{MAX_RAW_INVOICE_CHARS.toLocaleString("en-IN")})
                    </span>
                  )}
                </>
              }
            >
              <textarea
                id="raw_invoice"
                name="raw_invoice"
                rows={6}
                value={values.raw_invoice}
                onChange={(e) => set("raw_invoice", e.target.value)}
                onBlur={() => blur("raw_invoice")}
                aria-invalid={!!visibleError("raw_invoice")}
                aria-describedby={describedBy("raw_invoice", visibleError("raw_invoice"), true)}
                className={`${inputClass(!!visibleError("raw_invoice"))} resize-y font-mono text-sm leading-6`}
                placeholder={"INVOICE #INV-2041\nDate: 01-01-2026\nBill to: Metro Corp\n…"}
              />
            </Field>
          </Section>
        </fieldset>

        <div className="mt-8">
          {submitting ? (
            <LoadingPanel onCancel={onCancel} />
          ) : (
            <div className="flex flex-col-reverse gap-3 border-t border-ink-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-ink-500">
                Eligibility, interest and the notice are all calculated by the server.
              </p>
              <Button type="submit" size="lg" trailingIcon={<ArrowRightIcon width={18} height={18} />}>
                Generate notice
              </Button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-5 ring-1 ring-ink-200/70 sm:p-7">
      <div className="mb-5">
        <h2 className="font-semibold text-ink-900">{title}</h2>
        <p className="mt-0.5 text-sm text-ink-500">{description}</p>
      </div>
      {children}
    </section>
  );
}
