"use client";

import { Task } from "@/services/api/model/task.model";
import { TaskStatusEnum } from "@/utils/enums";
import { IPermissionSet } from "@/utils/permissions";
import { TaskCard } from "../task-card/task-card";
import styles from "./task-list.module.scss";

interface TaskListProps {
  tasks: Task[];
  permissions: IPermissionSet;
  isPending: (id: string) => boolean;
  onToggleComplete: (task: Task) => void;
  onStatusChange: (task: Task, status: TaskStatusEnum) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskList({ tasks, isPending, ...handlers }: TaskListProps) {
  return (
    <ul className={styles.list} aria-label="Tasks">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} pending={isPending(task.id)} {...handlers} />
      ))}
    </ul>
  );
}
