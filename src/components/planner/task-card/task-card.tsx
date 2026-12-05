"use client";

import { memo } from "react";
import { Task } from "@/services/api/model/task.model";
import { Button } from "@/components/ui/button/button";
import { Spinner } from "@/components/ui/spinner/spinner";
import { CalendarIcon, CheckIcon, PencilIcon, TrashIcon } from "@/components/ui/icons";
import { TaskStatusEnum } from "@/utils/enums";
import { IPermissionSet } from "@/utils/permissions";
import { formatDueDate } from "@/utils/date.utils";
import { cn } from "@/utils/cn";
import { StatusSelect } from "../status-select/status-select";
import styles from "./task-card.module.scss";

interface TaskCardProps {
  task: Task;
  pending: boolean;
  permissions: IPermissionSet;
  onToggleComplete: (task: Task) => void;
  onStatusChange: (task: Task, status: TaskStatusEnum) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

function TaskCardBase({ task, pending, permissions, onToggleComplete, onStatusChange, onEdit, onDelete }: TaskCardProps) {
  const { canEdit, canDelete } = permissions;
  const locked = pending || !canEdit;

  return (
    <li className={cn(styles.card, task.isDone && styles.done, pending && styles.pending)} aria-busy={pending}>
      <button
        type="button"
        className={styles.check}
        role="checkbox"
        aria-checked={task.isDone}
        aria-label={task.isDone ? `Mark "${task.title}" as not done` : `Complete "${task.title}"`}
        disabled={locked}
        onClick={() => onToggleComplete(task)}
      >
        {pending ? <Spinner size={12} label="Saving" /> : task.isDone && <CheckIcon size={14} strokeWidth={3} />}
      </button>

      <div className={styles.body}>
        <p className={styles.title}>{task.title}</p>
        <div className={styles.meta}>
          <span className={cn(styles.due, task.isOverdue && styles.overdue)}>
            <CalendarIcon size={13} />
            <time dateTime={task.dueDate}>{formatDueDate(task.dueDate)}</time>
            {task.isOverdue && <span className="sr-only">(overdue)</span>}
          </span>
          <StatusSelect
            value={task.status}
            disabled={locked}
            label={`Status for "${task.title}"`}
            onChange={(status) => onStatusChange(task, status)}
          />
        </div>
      </div>

      {(canEdit || canDelete) && (
        <div className={styles.actions}>
          {canEdit && (
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              icon={<PencilIcon size={16} />}
              aria-label={`Edit "${task.title}"`}
              disabled={pending}
              onClick={() => onEdit(task)}
            />
          )}
          {canDelete && (
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              className={styles.delete}
              icon={<TrashIcon size={16} />}
              aria-label={`Delete "${task.title}"`}
              disabled={pending}
              onClick={() => onDelete(task)}
            />
          )}
        </div>
      )}
    </li>
  );
}

export const TaskCard = memo(TaskCardBase);
