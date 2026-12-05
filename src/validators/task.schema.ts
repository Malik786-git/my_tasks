import { z } from "zod";
import { AppConstants } from "@/utils/constants";
import { SpaceEnum, TaskStatusEnum, TeamRoleEnum } from "@/utils/enums";
import { isValidDateOnly } from "@/utils/date.utils";

const title = z
  .string({ error: "Title is required" })
  .trim()
  .min(1, "Title is required")
  .max(AppConstants.TITLE_MAX_LENGTH, `Title must be ${AppConstants.TITLE_MAX_LENGTH} characters or less`);

const dueDate = z
  .string({ error: "Due date is required" })
  .refine(isValidDateOnly, "Enter a valid due date");

const status = z.enum(TaskStatusEnum, { error: "Invalid status" });

export const createTaskSchema = z.object({
  title,
  dueDate,
  status: status.default(TaskStatusEnum.TODO),
});

export const updateTaskSchema = z
  .object({ title, dueDate, status })
  .partial()
  .refine((v) => Object.keys(v).length > 0, "Nothing to update");

export const spaceSchema = z.enum(SpaceEnum, { error: "Invalid space" });
export const teamRoleSchema = z.enum(TeamRoleEnum, { error: "Invalid role" });
export const clientIdSchema = z.uuid({ error: "Missing or invalid client id" });
export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid task id");

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
