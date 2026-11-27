import { ShieldIcon } from "./Icons";

interface HeaderProps {
  onHome: () => void;
  onNew: () => void;
  showNewAction: boolean;
}

export function Header({ onHome, onNew, showNewAction }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-ink-200/70 bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onHome}
          className="focus-ring -ml-1 flex items-center gap-2.5 rounded-lg px-1 py-1"
          aria-label="MSME Shield home"
        >
          <span className="grid size-8 place-items-center rounded-lg bg-ink-900 text-teal-300">
            <ShieldIcon width={18} height={18} />
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-ink-900">
            MSME <span className="text-teal-700">Shield</span>
          </span>
        </button>
        <nav className="flex items-center gap-2" aria-label="Primary">
          <span className="hidden text-xs font-medium uppercase tracking-[0.14em] text-ink-400 md:inline">
            MSMED Act, 2006 · Delayed payments
          </span>
          {showNewAction && (
            <button
              type="button"
              onClick={onNew}
              className="focus-ring ml-4 rounded-lg px-3 py-2 text-sm font-medium text-ink-700 hover:bg-ink-100 hover:text-ink-900"
            >
              New notice
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
