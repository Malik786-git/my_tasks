"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal/modal";
import { Button } from "@/components/ui/button/button";
import { AlertIcon } from "@/components/ui/icons";
import { Task } from "@/services/api/model/task.model";
import { getErrorMessage } from "@/utils/errors";
import styles from "./confirm-delete-modal.module.scss";

interface ConfirmDeleteModalProps {
  task: Task | null;
  onClose: () => void;
  /** Should throw on failure so the modal can offer a retry. */
  onConfirm: (task: Task) => Promise<void>;
}

export function ConfirmDeleteModal({ task, onClose, onConfirm }: ConfirmDeleteModalProps) {
  return (
    <Modal open={!!task} onClose={onClose} size="sm" title="Delete task?">
      {task && <ConfirmBody key={task.id} task={task} onClose={onClose} onConfirm={onConfirm} />}
    </Modal>
  );
}

function ConfirmBody({ task, onClose, onConfirm }: { task: Task } & Omit<ConfirmDeleteModalProps, "task">) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await onConfirm(task);
    } catch (e) {
      setError(getErrorMessage(e));
      setBusy(false);
    }
  };

  return (
    <>
      <p className={styles.text}>
        <strong>“{task.title}”</strong> will be permanently removed. This can&apos;t be undone.
      </p>
      {error && (
        <div className={styles.error} role="alert">
          <AlertIcon size={16} />
          <span>{error}</span>
        </div>
      )}
      <div className={styles.footer}>
        <Button variant="secondary" size="lg" onClick={onClose} disabled={busy}>
          Cancel
        </Button>
        <Button variant="danger" size="lg" loading={busy} onClick={confirm}>
          {error ? "Try again" : "Delete"}
        </Button>
      </div>
    </>
  );
}
