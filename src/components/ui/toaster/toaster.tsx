"use client";

import { useToastList } from "@/context/toast-context";
import { cn } from "@/utils/cn";
import { AlertIcon, CheckIcon, XIcon } from "../icons";
import styles from "./toaster.module.scss";

export function Toaster() {
  const { toasts, dismiss } = useToastList();

  return (
    <div className={styles.region} aria-live="polite" aria-relevant="additions">
      {toasts.map((t) => (
        <div key={t.id} className={cn(styles.toast, styles[t.variant])} role={t.variant === "error" ? "alert" : "status"}>
          <span className={styles.icon}>{t.variant === "error" ? <AlertIcon size={16} /> : <CheckIcon size={16} />}</span>
          <p className={styles.message}>{t.message}</p>
          {t.action && (
            <button
              type="button"
              className={styles.action}
              onClick={() => {
                dismiss(t.id);
                t.action?.onClick();
              }}
            >
              {t.action.label}
            </button>
          )}
          <button type="button" className={styles.dismiss} onClick={() => dismiss(t.id)} aria-label="Dismiss">
            <XIcon size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
