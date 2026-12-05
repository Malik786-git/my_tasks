"use client";

import { useEffect } from "react";
import { StateView } from "@/components/common/state-view/state-view";
import { Button } from "@/components/ui/button/button";
import { AlertIcon, RefreshIcon } from "@/components/ui/icons";
import styles from "./fallback.module.scss";

/** Route-level boundary: catches anything the section boundaries miss. */
export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[RouteError]", error);
  }, [error]);

  return (
    <main className={styles.wrap}>
      <StateView
        tone="danger"
        icon={<AlertIcon size={22} />}
        title="Something went wrong"
        description="The page hit an unexpected error. Your tasks are safe."
        action={
          <Button variant="primary" icon={<RefreshIcon size={16} />} onClick={reset}>
            Try again
          </Button>
        }
      />
    </main>
  );
}
