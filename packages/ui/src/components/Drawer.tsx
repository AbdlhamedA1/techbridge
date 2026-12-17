import { useEffect, useId, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";

export interface DrawerProps {
  open: boolean;
  eyebrow?: ReactNode;
  title: string;
  onClose: () => void;
  footer?: ReactNode;
  children?: ReactNode;
}

/**
 * Side panel for detail-on-top-of-a-list, docked to the inline end. Same native
 * <dialog> behaviour as Dialog, so Escape and focus trapping come for free.
 */
export function Drawer({ open, eyebrow, title, onClose, footer, children }: DrawerProps) {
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
      className="tb-drawer"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
    >
      <div className="tb-drawer__panel">
        <header className="tb-drawer__head">
          <div>
            {eyebrow ? <p className="tb-eyebrow">{eyebrow}</p> : null}
            <h2 className="tb-drawer__title" id={titleId}>
              {title}
            </h2>
          </div>
          <button type="button" className="tb-drawer__close" onClick={onClose} aria-label="Close">
            <Icon name="close" size={16} />
          </button>
        </header>
        <div className="tb-drawer__body">{children}</div>
        {footer ? <footer className="tb-drawer__footer">{footer}</footer> : null}
      </div>
    </dialog>
  );
}
