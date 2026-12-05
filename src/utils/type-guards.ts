import { SpaceEnum, TaskStatusEnum, TeamRoleEnum } from "./enums";

const enumGuard =
  <T extends string>(e: Record<string, T>) =>
  (value: unknown): value is T =>
    typeof value === "string" && (Object.values(e) as string[]).includes(value);

export const isSpace = enumGuard(SpaceEnum);
export const isTaskStatus = enumGuard(TaskStatusEnum);
export const isTeamRole = enumGuard(TeamRoleEnum);
