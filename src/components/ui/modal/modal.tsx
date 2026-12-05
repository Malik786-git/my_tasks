"use client";

import { MouseEvent, ReactNode, useEffect, useId, useRef } from "react";
import { cn } from "@/utils/cn";
import { XIcon } from "../icons";
import styles from "./modal.module.scss";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  /** Block closing (ESC / backdrop) while a request is in flight. */
  dismissible?: boolean;
  size?: "sm" | "md";
}

/**
 * Native <dialog> gives focus trapping, ESC handling and top-layer stacking
 * for free. Renders as a bottom sheet on phones and a centred card above.
 */
export function Modal({ open, onClose, title, description, children, footer, dismissible = true, size = "md" }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      try {
        dialog.showModal();
      } catch {
        dialog.setAttribute("open", "");
      }
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [open]);

  const onBackdropClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === ref.current && dismissible) onClose();
  };

  return (
    <dialog
      ref={ref}
      className={cn(styles.dialog, styles[size])}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onCancel={(e) => {
        e.preventDefault();
        if (dismissible) onClose();
      }}
      onClick={onBackdropClick}
    >
      {open && (
        <div className={styles.panel}>
          <header className={styles.header}>
            <div className={styles.headings}>
              <h2 id={titleId} className={styles.title}>{title}</h2>
              {description && <p id={descId} className={styles.description}>{description}</p>}
            </div>
            <button type="button" className={styles.close} onClick={onClose} disabled={!dismissible} aria-label="Close">
              <XIcon />
            </button>
          </header>
          {children && <div className={styles.body}>{children}</div>}
          {footer && <footer className={styles.footer}>{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}
