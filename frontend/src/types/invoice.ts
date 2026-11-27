/** Request body for POST /invoice_data — mirrors `InvoiceData` in main.py. */
export interface InvoiceRequest {
  /** ISO date, YYYY-MM-DD (the backend parses it with "%Y-%m-%d"). */
  invoice_date: string;
  amount: number;
  /** Whole days. */
  agreed_terms: number;
  supplier_name: string;
  buyer_name: string;
  is_udyam: boolean;
  business_type: string;
  raw_invoice?: string | null;
}

/** Response body — mirrors `InvoiceResponse` in main.py. */
export interface InvoiceResponse {
  due_date: string;
  interest_owed: number;
  is_overdue: boolean;
  eligible: boolean;
  draft_message: string | null;
}

/**
 * Business activity values sent to the backend.
 * The backend's eligibility agent compares `business_type.lower()` against
 * "manufacturer" and "service provider"; every other value is ineligible.
 */
export const BUSINESS_TYPES = [
  { value: "manufacturer", label: "Manufacturer" },
  { value: "service provider", label: "Service provider" },
  { value: "trader", label: "Trader (wholesale / retail)" },
] as const;

export type Outcome =
  | "notice_ready" // eligible + overdue + draft returned
  | "notice_missing" // eligible + overdue but no draft returned
  | "not_overdue" // eligible, not yet overdue
  | "not_eligible";

export function getOutcome(res: InvoiceResponse): Outcome {
  if (!res.eligible) return "not_eligible";
  if (!res.is_overdue) return "not_overdue";
  return res.draft_message && res.draft_message.trim() ? "notice_ready" : "notice_missing";
}
