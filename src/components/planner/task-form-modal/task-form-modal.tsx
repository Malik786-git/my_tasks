"use client";

import { FormEvent, useId, useState } from "react";
import { Modal } from "@/components/ui/modal/modal";
import { Button } from "@/components/ui/button/button";
import { SegmentedControl, SegmentOption } from "@/components/ui/segmented-control/segmented-control";
import { AlertIcon } from "@/components/ui/icons";
import { Task } from "@/services/api/model/task.model";
import { ICreateTaskRequest } from "@/services/api/request/task.request";
import { AppConstants, STATUS_LABELS, STATUS_ORDER } from "@/utils/constants";
import { TaskStatusEnum } from "@/utils/enums";
import { toDateInputValue } from "@/utils/date.utils";
import { getErrorMessage } from "@/utils/errors";
import { createTaskSchema } from "@/validators/task.schema";
import styles from "./task-form-modal.module.scss";

const STATUS_OPTIONS: readonly SegmentOption<TaskStatusEnum>[] = STATUS_ORDER.map((s) => ({
  value: s,
  label: STATUS_LABELS[s],
}));

type FieldErrors = Partial<Record<keyof ICreateTaskRequest, string>>;

interface TaskFormModalProps {
  open: boolean;
  /** Present when editing. */
  task?: Task | null;
  onClose: () => void;
  /** Should throw on failure; the form shows the error and lets the user retry. */
  onSubmit: (values: Required<ICreateTaskRequest>) => Promise<void>;
}

export function TaskFormModal({ open, task, onClose, onSubmit }: TaskFormModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={task ? "Edit task" : "New task"}
      description={task ? undefined : "Give it a clear title and a due date."}
    >
      {/* Keyed so every open starts from fresh values */}
      {open && <TaskForm key={task?.id ?? "new"} task={task} onCancel={onClose} onSubmit={onSubmit} />}
    </Modal>
  );
}

interface TaskFormProps {
  task?: Task | null;
  onCancel: () => void;
  onSubmit: TaskFormModalProps["onSubmit"];
}

function TaskForm({ task, onCancel, onSubmit }: TaskFormProps) {
  const ids = { title: useId(), due: useId(), status: useId() };
  const [title, setTitle] = useState(task?.title ?? "");
  const [dueDate, setDueDate] = useState(task?.dueDate ?? toDateInputValue());
  const [status, setStatus] = useState<TaskStatusEnum>(task?.status ?? TaskStatusEnum.TODO);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const parsed = createTaskSchema.safeParse({ title, dueDate, status });
    if (!parsed.success) {
      const errors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors;
        errors[key] ??= issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitError(null);
    setSubmitting(true);
    try {
      await onSubmit(parsed.data);
    } catch (error) {
      setSubmitError(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <label htmlFor={ids.title} className={styles.label}>Title</label>
        <input
          id={ids.title}
          className={styles.input}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Prepare sprint review"
          maxLength={AppConstants.TITLE_MAX_LENGTH}
          autoFocus
          autoComplete="off"
          aria-invalid={!!fieldErrors.title}
          aria-describedby={fieldErrors.title ? `${ids.title}-err` : undefined}
          disabled={submitting}
        />
        {fieldErrors.title && <p id={`${ids.title}-err`} className={styles.error}>{fieldErrors.title}</p>}
      </div>

      <div className={styles.field}>
        <label htmlFor={ids.due} className={styles.label}>Due date</label>
        <input
          id={ids.due}
          type="date"
          className={styles.input}
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          aria-invalid={!!fieldErrors.dueDate}
          aria-describedby={fieldErrors.dueDate ? `${ids.due}-err` : undefined}
          disabled={submitting}
        />
        {fieldErrors.dueDate && <p id={`${ids.due}-err`} className={styles.error}>{fieldErrors.dueDate}</p>}
      </div>

      <div className={styles.field}>
        <span id={ids.status} className={styles.label}>Status</span>
        <SegmentedControl
          ariaLabel="Status"
          options={STATUS_OPTIONS}
          value={status}
          onChange={setStatus}
          disabled={submitting}
        />
      </div>

      {submitError && (
        <div className={styles.submitError} role="alert">
          <AlertIcon size={16} />
          <span>{submitError}</span>
        </div>
      )}

      <div className={styles.footer}>
        <Button variant="secondary" size="lg" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="lg" loading={submitting}>
          {submitError ? "Try again" : task ? "Save changes" : "Add task"}
        </Button>
      </div>
    </form>
  );
}
