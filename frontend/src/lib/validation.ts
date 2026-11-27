import type { InvoiceRequest } from "../types/invoice";
import { BUSINESS_TYPES } from "../types/invoice";

export interface FormValues {
  invoice_date: string;
  amount: string;
  agreed_terms: string;
  supplier_name: string;
  buyer_name: string;
  is_udyam: "" | "yes" | "no";
  business_type: string;
  raw_invoice: string;
}

export type FormErrors = Partial<Record<keyof FormValues, string>>;

export const EMPTY_FORM: FormValues = {
  invoice_date: "",
  amount: "",
  agreed_terms: "",
  supplier_name: "",
  buyer_name: "",
  is_udyam: "",
  business_type: "",
  raw_invoice: "",
};

/**
 * The backend's RBI bank-rate table starts on this date; earlier due dates
 * make the interest calculation fail server-side.
 */
export const EARLIEST_INVOICE_DATE = "2023-02-08";
export const MAX_RAW_INVOICE_CHARS = 20_000;
const MAX_NAME_CHARS = 200;

export function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.invoice_date) {
    errors.invoice_date = "Enter the invoice date.";
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(values.invoice_date) || Number.isNaN(Date.parse(values.invoice_date))) {
    errors.invoice_date = "Enter a valid date.";
  } else if (values.invoice_date < EARLIEST_INVOICE_DATE) {
    errors.invoice_date = "Invoices dated before 8 Feb 2023 are not supported yet.";
  }

  const amount = Number(values.amount);
  if (!values.amount.trim()) {
    errors.amount = "Enter the invoice amount.";
  } else if (!Number.isFinite(amount) || amount <= 0) {
    errors.amount = "Amount must be a number greater than zero.";
  } else if (!/^\d+(\.\d{1,2})?$/.test(values.amount.trim())) {
    errors.amount = "Use digits only, with up to two decimal places.";
  }

  const terms = values.agreed_terms.trim();
  if (!terms) {
    errors.agreed_terms = "Enter the agreed payment terms.";
  } else if (!/^\d+$/.test(terms)) {
    errors.agreed_terms = "Enter a whole number of days.";
  } else if (Number(terms) > 3650) {
    errors.agreed_terms = "That looks too long — check the number of days.";
  }

  const supplier = values.supplier_name.trim();
  if (!supplier) errors.supplier_name = "Enter the supplier's name.";
  else if (supplier.length > MAX_NAME_CHARS) errors.supplier_name = `Keep it under ${MAX_NAME_CHARS} characters.`;

  const buyer = values.buyer_name.trim();
  if (!buyer) errors.buyer_name = "Enter the buyer's name.";
  else if (buyer.length > MAX_NAME_CHARS) errors.buyer_name = `Keep it under ${MAX_NAME_CHARS} characters.`;
  else if (supplier && buyer.toLowerCase() === supplier.toLowerCase())
    errors.buyer_name = "Buyer and supplier should be different parties.";

  if (!values.is_udyam) errors.is_udyam = "Select whether the supplier is Udyam registered.";

  if (!values.business_type) errors.business_type = "Select the business activity.";
  else if (!BUSINESS_TYPES.some((t) => t.value === values.business_type))
    errors.business_type = "Select an option from the list.";

  if (values.raw_invoice.length > MAX_RAW_INVOICE_CHARS)
    errors.raw_invoice = `Keep invoice text under ${MAX_RAW_INVOICE_CHARS.toLocaleString("en-IN")} characters.`;

  return errors;
}

export function toRequest(values: FormValues): InvoiceRequest {
  const raw = values.raw_invoice.trim();
  return {
    invoice_date: values.invoice_date,
    amount: Number(values.amount),
    agreed_terms: Number.parseInt(values.agreed_terms, 10),
    supplier_name: values.supplier_name.trim(),
    buyer_name: values.buyer_name.trim(),
    is_udyam: values.is_udyam === "yes",
    business_type: values.business_type,
    raw_invoice: raw ? raw : null,
  };
}
