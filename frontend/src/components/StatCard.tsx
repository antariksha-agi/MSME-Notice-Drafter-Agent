import type { ReactNode } from "react";

export type StatTone = "neutral" | "positive" | "negative" | "caution";

const toneDot: Record<StatTone, string> = {
  neutral: "bg-ink-300",
  positive: "bg-emerald-500",
  negative: "bg-rose-500",
  caution: "bg-amber-500",
};

interface StatCardProps {
  label: string;
  value: ReactNode;
  caption?: ReactNode;
  tone?: StatTone;
}

export function StatCard({ label, value, caption, tone = "neutral" }: StatCardProps) {
  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-ink-200/70">
      <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-ink-500">
        <span className={`size-1.5 rounded-full ${toneDot[tone]}`} aria-hidden="true" />
        {label}
      </dt>
      <dd className="mt-3">
        <span className="block text-xl font-semibold tracking-tight text-ink-900 tabular-nums sm:text-2xl">{value}</span>
        {caption && <span className="mt-1 block text-sm text-ink-500">{caption}</span>}
      </dd>
    </div>
  );
}
