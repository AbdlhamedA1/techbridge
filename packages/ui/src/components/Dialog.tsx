import { useEffect, useId, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";

export interface DialogProps {
  open: boolean;
  title: string;
  description?: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
  children?: ReactNode;
}

/**
 * Centred modal on the native <dialog> element: focus is trapped, Escape
 * closes it, and the rest of the page is inert while it is open.
 */
export function Dialog({ open, title, description, onClose, footer, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="tb-dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
    >
      <div className="tb-dialog__inner">
        <div className="tb-dialog__head">
          <h2 className="tb-dialog__title" id={titleId}>
            {title}
          </h2>
          <button type="button" className="tb-dialog__close" onClick={onClose} aria-label="Close">
            <Icon name="close" size={16} />
          </button>
        </div>
        {description ? <p className="tb-dialog__description">{description}</p> : null}
        {children}
        {footer ? <div className="tb-dialog__actions">{footer}</div> : null}
      </div>
    </dialog>
  );
}
