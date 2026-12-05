import { SpaceEnum, TaskStatusEnum } from "@/utils/enums";
import { daysUntil } from "@/utils/date.utils";
import { ITask } from "../response/task.response";

export class Task implements ITask {
  id: string;
  space: SpaceEnum;
  title: string;
  dueDate: string;
  status: TaskStatusEnum;
  createdAt: string;
  updatedAt: string;

  constructor(data?: Partial<ITask>) {
    this.id = data?.id ?? "";
    this.space = data?.space ?? SpaceEnum.PERSONAL;
    this.title = data?.title ?? "";
    this.dueDate = data?.dueDate ?? "";
    this.status = data?.status ?? TaskStatusEnum.TODO;
    this.createdAt = data?.createdAt ?? "";
    this.updatedAt = data?.updatedAt ?? "";
  }

  static from(data: ITask): Task {
    return new Task(data);
  }

  get isDone(): boolean {
    return this.status === TaskStatusEnum.DONE;
  }

  get isOverdue(): boolean {
    const diff = daysUntil(this.dueDate);
    return !this.isDone && diff !== null && diff < 0;
  }

  /** Open tasks first, then by due date, then newest. */
  static compare(a: Task, b: Task): number {
    if (a.isDone !== b.isDone) return a.isDone ? 1 : -1;
    if (a.dueDate !== b.dueDate) return a.dueDate < b.dueDate ? -1 : 1;
    return a.createdAt < b.createdAt ? 1 : -1;
  }
}
