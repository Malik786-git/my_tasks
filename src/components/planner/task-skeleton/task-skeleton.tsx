import styles from "./task-skeleton.module.scss";

export function TaskSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className={styles.list} role="status" aria-live="polite">
      <span className="sr-only">Loading tasks…</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={styles.card} aria-hidden="true" style={{ animationDelay: `${i * 120}ms` }}>
          <span className={styles.circle} />
          <div className={styles.lines}>
            <span className={styles.line} style={{ width: `${70 - i * 12}%` }} />
            <span className={styles.lineSm} />
          </div>
        </div>
      ))}
    </div>
  );
}
