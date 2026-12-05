import { SpaceEnum, TeamRoleEnum } from "@/utils/enums";
import ApiProvider from "./api-provider.service";
import { Task } from "./api/model/task.model";
import { ICreateTaskRequest, IUpdateTaskRequest } from "./api/request/task.request";
import {
  IDeleteTaskResponse,
  ITaskListMeta,
  ITaskListResponse,
  ITaskResponse,
} from "./api/response/task.response";

export interface ISpaceContext {
  space: SpaceEnum;
  role: TeamRoleEnum;
}

export interface ITaskListResult {
  tasks: Task[];
  meta: ITaskListMeta;
}

const opts = (ctx: ISpaceContext, signal?: AbortSignal) => ({
  query: { space: ctx.space },
  role: ctx.role,
  signal,
});

export default class ApiServices {
  public static tasks = {
    list: async (ctx: ISpaceContext, signal?: AbortSignal): Promise<ITaskListResult> => {
      const res = await ApiProvider.get<ITaskListResponse>("tasks", opts(ctx, signal));
      return {
        tasks: res.data.map(Task.from),
        meta: res.meta ?? { count: res.data.length, limit: 0 },
      };
    },

    create: async (ctx: ISpaceContext, payload: ICreateTaskRequest): Promise<Task> => {
      const res = await ApiProvider.post<ITaskResponse>("tasks", payload, opts(ctx));
      return Task.from(res.data);
    },

    update: async (ctx: ISpaceContext, id: string, payload: IUpdateTaskRequest): Promise<Task> => {
      const res = await ApiProvider.patch<ITaskResponse>(`tasks/${encodeURIComponent(id)}`, payload, opts(ctx));
      return Task.from(res.data);
    },

    remove: async (ctx: ISpaceContext, id: string): Promise<string> => {
      const res = await ApiProvider.delete<IDeleteTaskResponse>(`tasks/${encodeURIComponent(id)}`, opts(ctx));
      return res.data.id;
    },
  };
}
