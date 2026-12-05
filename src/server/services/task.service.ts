import "server-only";
import { connectDB } from "@/config/db";
import { getEnv } from "@/config/env";
import { TaskDocument, TaskModel } from "@/models/task.model";
import { ITask, ITaskListMeta } from "@/services/api/response/task.response";
import { PermissionEnum } from "@/utils/enums";
import { can } from "@/utils/permissions";
import { CreateTaskInput, UpdateTaskInput, objectIdSchema } from "@/validators/task.schema";
import { HttpError } from "../http/http-error";
import { RequestContext } from "../http/request-context";

function toDto(doc: TaskDocument): ITask {
  return {
    id: doc._id.toString(),
    space: doc.space as ITask["space"],
    title: doc.title,
    dueDate: doc.dueDate,
    status: doc.status as ITask["status"],
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function assertCan(ctx: RequestContext, permission: PermissionEnum) {
  if (!can(ctx.role, permission)) {
    throw HttpError.forbidden(`Your role (${ctx.role}) can't ${permission} tasks in this space.`);
  }
}

function assertTaskId(id: string): string {
  const parsed = objectIdSchema.safeParse(id);
  if (!parsed.success) throw HttpError.notFound();
  return parsed.data;
}

/** Business rules for tasks. Every query is scoped to `ctx.workspaceKey`. */
export const TaskService = {
  async list(ctx: RequestContext): Promise<{ tasks: ITask[]; meta: ITaskListMeta }> {
    assertCan(ctx, PermissionEnum.VIEW);
    await connectDB();
    const docs = await TaskModel.find({ workspaceKey: ctx.workspaceKey })
      .sort({ createdAt: -1 })
      .lean<TaskDocument[]>();
    return {
      tasks: docs.map(toDto),
      meta: { count: docs.length, limit: getEnv().TASK_LIMIT_PER_SPACE },
    };
  },

  async create(ctx: RequestContext, input: CreateTaskInput): Promise<ITask> {
    assertCan(ctx, PermissionEnum.CREATE);
    await connectDB();
    const limit = getEnv().TASK_LIMIT_PER_SPACE;
    const count = await TaskModel.countDocuments({ workspaceKey: ctx.workspaceKey });
    if (count >= limit) throw HttpError.limitReached(limit);

    const doc = await TaskModel.create({
      ...input,
      workspaceKey: ctx.workspaceKey,
      space: ctx.space,
      createdBy: ctx.clientId,
    });
    return toDto(doc.toObject() as TaskDocument);
  },

  async update(ctx: RequestContext, id: string, input: UpdateTaskInput): Promise<ITask> {
    assertCan(ctx, PermissionEnum.EDIT);
    await connectDB();
    const doc = await TaskModel.findOneAndUpdate(
      { _id: assertTaskId(id), workspaceKey: ctx.workspaceKey },
      { $set: input },
      { returnDocument: "after", runValidators: true },
    ).lean<TaskDocument>();
    if (!doc) throw HttpError.notFound();
    return toDto(doc);
  },

  async remove(ctx: RequestContext, id: string): Promise<{ id: string }> {
    assertCan(ctx, PermissionEnum.DELETE);
    await connectDB();
    const doc = await TaskModel.findOneAndDelete({
      _id: assertTaskId(id),
      workspaceKey: ctx.workspaceKey,
    }).lean<TaskDocument>();
    if (!doc) throw HttpError.notFound();
    return { id: doc._id.toString() };
  },
};
