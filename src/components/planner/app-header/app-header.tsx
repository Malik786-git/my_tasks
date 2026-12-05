import { AppConstants } from "@/utils/constants";
import styles from "./app-header.module.scss";

export function AppHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <span className={styles.mark} aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className={styles.name}>{AppConstants.APP_NAME}</span>
        </div>
        <span className={styles.plan}>Free plan</span>
      </div>
    </header>
  );
}
