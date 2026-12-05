import { NextResponse } from "next/server";
import { apiHandler, parseJson } from "@/server/http/api-handler";
import { getRequestContext } from "@/server/http/request-context";
import { TaskService } from "@/server/services/task.service";
import { createTaskSchema } from "@/validators/task.schema";

export const dynamic = "force-dynamic";

/** GET /api/tasks?space=personal|team */
export const GET = apiHandler(async (req) => {
  const { tasks, meta } = await TaskService.list(getRequestContext(req));
  return NextResponse.json({ data: tasks, meta });
});

/** POST /api/tasks?space=personal|team */
export const POST = apiHandler(async (req) => {
  const ctx = getRequestContext(req);
  const input = await parseJson(req, createTaskSchema);
  const task = await TaskService.create(ctx, input);
  return NextResponse.json({ data: task }, { status: 201 });
});
