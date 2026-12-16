import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { cx } from "../lib/cx";

export interface TableShellProps extends Omit<HTMLAttributes<HTMLDivElement>, "className" | "title"> {
  /** Card-style header above the table. */
  title?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  className?: string;
  children: ReactNode;
}

/**
 * The table container used across workspaces: rounded frame, toolbar row,
 * horizontal scroll on narrow screens, optional footer (pagination, totals).
 */
export function TableShell({ title, actions, footer, className, children, ...rest }: TableShellProps) {
  return (
    <div className={cx("tb-table-shell", className)} {...rest}>
      {title || actions ? (
        <div className="tb-table-shell__bar">
          <div className="tb-table-shell__title">{title}</div>
          {actions ? <div className="tb-table-shell__actions">{actions}</div> : null}
        </div>
      ) : null}
      <div className="tb-table-shell__scroll">
        <table className="tb-table">{children}</table>
      </div>
      {footer ? <div className="tb-table-shell__footer">{footer}</div> : null}
    </div>
  );
}

export function Th({ className, children, ...rest }: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th scope="col" className={className} {...rest}>
      {children}
    </th>
  );
}

export interface TdProps extends TdHTMLAttributes<HTMLTableCellElement> {
  strong?: boolean;
}

export function Td({ strong, className, children, ...rest }: TdProps) {
  return (
    <td className={cx(strong && "tb-table__cell-strong", className)} {...rest}>
      {children}
    </td>
  );
}
