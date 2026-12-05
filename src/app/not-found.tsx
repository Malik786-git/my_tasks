"use client";

import Link from "next/link";
import { StateView } from "@/components/common/state-view/state-view";
import { InboxIcon } from "@/components/ui/icons";
import styles from "./fallback.module.scss";

export default function NotFound() {
  return (
    <main className={styles.wrap}>
      <StateView
        icon={<InboxIcon size={22} />}
        title="Page not found"
        description="The page you're looking for doesn't exist."
        action={<Link className={styles.link} href="/">Back to your tasks</Link>}
      />
    </main>
  );
}
