import { useRef, type KeyboardEvent } from "react";
import { cx } from "../lib/cx";

export interface TabItem<T extends string> {
  value: T;
  label: string;
  /** Optional count shown after the label, for queues and boards. */
  count?: number;
}

export interface TabsProps<T extends string> {
  /** Accessible name for the tab list. */
  label: string;
  items: readonly TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

/**
 * Pill tab bar. Arrow keys move between tabs, and only the selected tab is in
 * the tab order, which is the pattern assistive technology expects.
 */
export function Tabs<T extends string>({ label, items, value, onChange, className }: TabsProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (step === 0) return;

    event.preventDefault();
    const index = items.findIndex((item) => item.value === value);
    const next = items[(index + step + items.length) % items.length];
    if (!next) return;

    onChange(next.value);

    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    buttons?.[items.indexOf(next)]?.focus();
  }

  return (
    <div
      ref={listRef}
      className={cx("tb-tabs", className)}
      role="tablist"
      aria-label={label}
      onKeyDown={handleKeyDown}
    >
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          role="tab"
          className="tb-tab"
          aria-selected={item.value === value}
          tabIndex={item.value === value ? 0 : -1}
          onClick={() => onChange(item.value)}
        >
          {item.label}
          {typeof item.count === "number" ? <span className="tb-tab__count">{item.count}</span> : null}
        </button>
      ))}
    </div>
  );
}

/** The panel a tab controls. Labelled by its tab, so the pair reads as one unit. */
export function TabPanel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="tabpanel" aria-label={label} tabIndex={-1}>
      {children}
    </div>
  );
}
