import type { InvoiceRequest, InvoiceResponse } from "../types/invoice";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").trim().replace(/\/+$/, "");

/** Drafting runs a vector search plus an LLM call, so allow generous time. */
const REQUEST_TIMEOUT_MS = 120_000;

export class ApiError extends Error {
  readonly status?: number;
  readonly details: string[];

  constructor(message: string, opts: { status?: number; details?: string[] } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = opts.status;
    this.details = opts.details ?? [];
  }
}

export function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

/** Turn FastAPI's 422 `detail` array into readable lines. */
function formatValidationDetail(detail: unknown): string[] {
  if (!Array.isArray(detail)) return [];
  return detail.map((item) => {
    if (item && typeof item === "object") {
      const { loc, msg } = item as { loc?: unknown; msg?: unknown };
      const field = Array.isArray(loc) ? loc.filter((p) => p !== "body").join(".") : "";
      return field ? `${field}: ${String(msg ?? "invalid value")}` : String(msg ?? "Invalid value");
    }
    return String(item);
  });
}

async function readErrorBody(res: Response): Promise<{ message?: string; details: string[] }> {
  const text = await res.text().catch(() => "");
  if (!text) return { details: [] };
  try {
    const body = JSON.parse(text) as { detail?: unknown };
    if (typeof body.detail === "string") return { message: body.detail, details: [] };
    return { details: formatValidationDetail(body.detail) };
  } catch {
    // Non-JSON body, e.g. FastAPI's plain "Internal Server Error".
    return { message: text.length < 300 ? text : undefined, details: [] };
  }
}

function isInvoiceResponse(value: unknown): value is InvoiceResponse {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.due_date === "string" &&
    typeof v.interest_owed === "number" &&
    typeof v.is_overdue === "boolean" &&
    typeof v.eligible === "boolean" &&
    (v.draft_message === null || v.draft_message === undefined || typeof v.draft_message === "string")
  );
}

export async function submitInvoice(
  payload: InvoiceRequest,
  externalSignal?: AbortSignal,
): Promise<InvoiceResponse> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);
  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener("abort", onExternalAbort);

  let res: Response;
  try {
    res = await fetch(apiUrl("/invoice_data"), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch (err) {
    if (controller.signal.aborted) {
      if (timedOut) {
        throw new ApiError(
          `The server did not respond within ${REQUEST_TIMEOUT_MS / 1000} seconds. Notice drafting may be slow — please try again.`,
        );
      }
      throw new ApiError("Request cancelled.");
    }
    throw new ApiError(
      "Could not reach the MSME Shield API. Check that the backend is running and the API URL is configured correctly.",
      { details: [err instanceof Error ? err.message : String(err)] },
    );
  } finally {
    window.clearTimeout(timer);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }

  if (!res.ok) {
    const { message, details } = await readErrorBody(res);
    const fallback =
      res.status === 422
        ? "The server rejected some of the invoice details."
        : res.status >= 500
          ? "The server hit an error while processing this invoice."
          : `Request failed (HTTP ${res.status}).`;
    throw new ApiError(message && res.status !== 500 ? message : fallback, {
      status: res.status,
      details: res.status === 500 && message ? [message, ...details] : details,
    });
  }

  let data: unknown;
  try {
    data = await res.json();
  } catch {
    throw new ApiError("The server returned a response that is not valid JSON.", { status: res.status });
  }
  if (!isInvoiceResponse(data)) {
    throw new ApiError("The server response did not match the expected format.", { status: res.status });
  }
  return { ...data, draft_message: data.draft_message ?? null };
}
