import type { ReactNode } from "react";
import { AlertIcon, CheckIcon, ClockIcon, InfoIcon } from "./Icons";

export type AlertTone = "success" | "info" | "warning" | "danger";

const tones: Record<AlertTone, { box: string; icon: string; Icon: typeof InfoIcon }> = {
  success: { box: "bg-emerald-50 ring-emerald-200/80 text-emerald-950", icon: "bg-emerald-600 text-white", Icon: CheckIcon },
  info: { box: "bg-sky-50 ring-sky-200/80 text-sky-950", icon: "bg-sky-600 text-white", Icon: ClockIcon },
  warning: { box: "bg-amber-50 ring-amber-200/80 text-amber-950", icon: "bg-amber-500 text-white", Icon: AlertIcon },
  danger: { box: "bg-rose-50 ring-rose-200/80 text-rose-950", icon: "bg-rose-600 text-white", Icon: AlertIcon },
};

interface AlertProps {
  tone: AlertTone;
  title: string;
  children?: ReactNode;
  role?: "alert" | "status";
  action?: ReactNode;
}

export function Alert({ tone, title, children, role = "status", action }: AlertProps) {
  const { box, icon, Icon } = tones[tone];
  return (
    <div role={role} className={`flex gap-4 rounded-xl p-4 ring-1 ring-inset sm:p-5 ${box}`}>
      <span className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg ${icon}`}>
        <Icon width={18} height={18} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold leading-6">{title}</p>
        {children && <div className="mt-1 text-sm leading-6 opacity-85">{children}</div>}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}
