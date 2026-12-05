import { NextResponse } from "next/server";
import { apiHandler, parseJson } from "@/server/http/api-handler";
import { getRequestContext } from "@/server/http/request-context";
import { TaskService } from "@/server/services/task.service";
import { updateTaskSchema } from "@/validators/task.schema";

export const dynamic = "force-dynamic";

type Params = { id: string };

/** PATCH /api/tasks/:id?space=personal|team */
export const PATCH = apiHandler<Params>(async (req, { id }) => {
  const ctx = getRequestContext(req);
  const input = await parseJson(req, updateTaskSchema);
  const task = await TaskService.update(ctx, id, input);
  return NextResponse.json({ data: task });
});

/** DELETE /api/tasks/:id?space=personal|team */
export const DELETE = apiHandler<Params>(async (req, { id }) => {
  const result = await TaskService.remove(getRequestContext(req), id);
  return NextResponse.json({ data: result });
});
