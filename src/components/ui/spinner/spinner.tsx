import { cn } from "@/utils/cn";
import styles from "./spinner.module.scss";

interface SpinnerProps {
  size?: number;
  className?: string;
  label?: string;
}

export function Spinner({ size = 16, className, label = "Loading" }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn(styles.spinner, className)}
      style={{ width: size, height: size }}
    />
  );
}
