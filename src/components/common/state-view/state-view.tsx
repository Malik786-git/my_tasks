import { ReactNode } from "react";
import { cn } from "@/utils/cn";
import styles from "./state-view.module.scss";

interface StateViewProps {
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  tone?: "neutral" | "danger" | "accent";
  compact?: boolean;
  role?: "alert" | "status";
}

/** Shared layout for empty / error / info states. */
export function StateView({ icon, title, description, action, tone = "neutral", compact, role }: StateViewProps) {
  return (
    <div className={cn(styles.state, styles[tone], compact && styles.compact)} role={role}>
      {icon && <div className={styles.icon}>{icon}</div>}
      <h3 className={styles.title}>{title}</h3>
      {description && <p className={styles.description}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
