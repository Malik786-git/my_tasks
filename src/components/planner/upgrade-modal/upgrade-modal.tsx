"use client";

import { Modal } from "@/components/ui/modal/modal";
import { Button } from "@/components/ui/button/button";
import { CheckIcon, SparkIcon } from "@/components/ui/icons";
import styles from "./upgrade-modal.module.scss";

interface UpgradeModalProps {
  open: boolean;
  limit: number;
  spaceLabel: string;
  onClose: () => void;
  onUpgrade: () => void;
}

const PERKS = ["Unlimited tasks in every space", "Unlimited team members", "Priority support"];

export function UpgradeModal({ open, limit, spaceLabel, onClose, onUpgrade }: UpgradeModalProps) {
  return (
    <Modal open={open} onClose={onClose} size="sm" title="You've hit the free limit">
      <div className={styles.hero}>
        <span className={styles.badge}><SparkIcon size={22} /></span>
        <p>
          Your <strong>{spaceLabel}</strong> space already has <strong>{limit} tasks</strong> — the maximum on the
          Free plan. Upgrade to Pro to keep adding.
        </p>
      </div>
      <ul className={styles.perks}>
        {PERKS.map((perk) => (
          <li key={perk}>
            <CheckIcon size={16} /> {perk}
          </li>
        ))}
      </ul>
      <div className={styles.actions}>
        <Button variant="primary" size="lg" block icon={<SparkIcon size={16} />} onClick={onUpgrade}>
          Upgrade to Pro
        </Button>
        <Button variant="ghost" size="lg" block onClick={onClose}>
          Maybe later
        </Button>
      </div>
    </Modal>
  );
}
