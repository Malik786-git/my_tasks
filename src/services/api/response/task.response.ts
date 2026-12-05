import { SpaceEnum, TaskStatusEnum } from "@/utils/enums";
import { IApiSuccess } from "./common.response";

/** Task as serialised by the API. */
export interface ITask {
  id: string;
  space: SpaceEnum;
  title: string;
  dueDate: string; // YYYY-MM-DD
  status: TaskStatusEnum;
  createdAt: string;
  updatedAt: string;
}

export interface ITaskListMeta {
  count: number;
  limit: number;
}

export type ITaskListResponse = IApiSuccess<ITask[], ITaskListMeta>;
export type ITaskResponse = IApiSuccess<ITask>;
export type IDeleteTaskResponse = IApiSuccess<{ id: string }>;
