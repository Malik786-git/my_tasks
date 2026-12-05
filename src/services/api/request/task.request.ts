import { TaskStatusEnum } from "@/utils/enums";

export interface ICreateTaskRequest {
  title: string;
  dueDate: string;
  status?: TaskStatusEnum;
}

export type IUpdateTaskRequest = Partial<Required<ICreateTaskRequest>>;
