import { cn } from "@/utils/cn";
import styles from "./usage-meter.module.scss";

interface UsageMeterProps {
  count: number;
  limit: number;
  onUpgrade: () => void;
}

export function UsageMeter({ count, limit, onUpgrade }: UsageMeterProps) {
  const ratio = limit > 0 ? Math.min(count / limit, 1) : 0;
  const full = count >= limit;
  const tone = full ? styles.full : ratio >= 0.8 ? styles.near : undefined;

  return (
    <div className={cn(styles.meter, tone)}>
      <div className={styles.text}>
        <span>
          <strong>{count}</strong> of {limit} tasks
        </span>
        {full ? (
          <button type="button" className={styles.upgrade} onClick={onUpgrade}>
            Upgrade
          </button>
        ) : (
          <span className={styles.left}>{limit - count} left</span>
        )}
      </div>
      <div
        className={styles.track}
        role="progressbar"
        aria-label="Tasks used in this space"
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={count}
      >
        <span className={styles.bar} style={{ transform: `scaleX(${ratio})` }} />
      </div>
    </div>
  );
}
