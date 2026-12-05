"use client";

import { STATUS_LABELS, STATUS_ORDER } from "@/utils/constants";
import { TaskStatusEnum } from "@/utils/enums";
import { isTaskStatus } from "@/utils/type-guards";
import { cn } from "@/utils/cn";
import styles from "./status-select.module.scss";

interface StatusSelectProps {
  value: TaskStatusEnum;
  onChange: (status: TaskStatusEnum) => void;
  disabled?: boolean;
  label: string;
}

/** Native select styled as a status pill – best UX on mobile. Read-only badge when disabled. */
export function StatusSelect({ value, onChange, disabled, label }: StatusSelectProps) {
  if (disabled) {
    return (
      <span className={cn(styles.pill, styles[value])}>
        <span className={styles.dot} aria-hidden="true" />
        {STATUS_LABELS[value]}
      </span>
    );
  }

  return (
    <label className={cn(styles.pill, styles.interactive, styles[value])}>
      <span className="sr-only">{label}</span>
      <span className={styles.dot} aria-hidden="true" />
      <span aria-hidden="true">{STATUS_LABELS[value]}</span>
      <select
        className={styles.select}
        value={value}
        onChange={(e) => isTaskStatus(e.target.value) && onChange(e.target.value)}
      >
        {STATUS_ORDER.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABELS[s]}
          </option>
        ))}
      </select>
      <svg className={styles.chevron} width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
        <path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </label>
  );
}
