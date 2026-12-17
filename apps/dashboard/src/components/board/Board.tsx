import type { ReactNode } from "react";
import { BOARD_COLUMN_LABELS, type BoardColumn } from "@techbridge/core";
import { cx } from "@techbridge/ui";

export interface BoardProps {
  label: string;
  children: ReactNode;
}

/** The status board frame: five columns on desktop, scrollable when narrow. */
export function Board({ label, children }: BoardProps) {
  return (
    <div className="board" role="group" aria-label={label}>
      {children}
    </div>
  );
}

export interface BoardColumnShellProps {
  column: BoardColumn;
  count: number;
  emptyLabel?: string;
  isEmpty?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}

export function BoardColumnShell({
  column,
  count,
  emptyLabel = "Nothing here yet.",
  isEmpty = false,
  footer,
  children,
}: BoardColumnShellProps) {
  return (
    <section
      className={cx("board__column", `board__column--${column}`)}
      aria-label={BOARD_COLUMN_LABELS[column]}
    >
      <header className="board__head">
        <h2 className="board__title">{BOARD_COLUMN_LABELS[column]}</h2>
        <span className="board__count">{count}</span>
      </header>

      <div className="board__cards">
        {isEmpty ? <p className="board__empty">{emptyLabel}</p> : children}
      </div>

      {footer}
    </section>
  );
}
