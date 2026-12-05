import { SpaceEnum, TaskStatusEnum, TeamRoleEnum } from "./enums";

export const AppConstants = {
  APP_NAME: "Team Planner",
  API_BASE_URL: "/api/",
  API_TIMEOUT_MS: 15_000,
  /** Shared demo team. Swap for a real team id once auth/teams exist. */
  DEFAULT_TEAM_ID: "demo-team",
  DEFAULT_TASK_LIMIT: 5,
  TITLE_MAX_LENGTH: 120,
} as const;

export const HeaderKeys = {
  CLIENT_ID: "x-client-id",
  TEAM_ROLE: "x-team-role",
} as const;

export const StorageKeys = {
  CLIENT_ID: "tp_client_id",
  ACTIVE_SPACE: "tp_active_space",
  TEAM_ROLE: "tp_team_role",
} as const;

export const SPACE_LABELS: Record<SpaceEnum, string> = {
  [SpaceEnum.PERSONAL]: "Personal",
  [SpaceEnum.TEAM]: "Team",
};

export const STATUS_LABELS: Record<TaskStatusEnum, string> = {
  [TaskStatusEnum.TODO]: "To do",
  [TaskStatusEnum.DOING]: "Doing",
  [TaskStatusEnum.DONE]: "Done",
};

export const STATUS_ORDER: readonly TaskStatusEnum[] = [
  TaskStatusEnum.TODO,
  TaskStatusEnum.DOING,
  TaskStatusEnum.DONE,
];

export const ROLE_LABELS: Record<TeamRoleEnum, string> = {
  [TeamRoleEnum.OWNER]: "Owner",
  [TeamRoleEnum.MEMBER]: "Member",
  [TeamRoleEnum.GUEST]: "Guest",
};

export const ROLE_DESCRIPTIONS: Record<TeamRoleEnum, string> = {
  [TeamRoleEnum.OWNER]: "Full access",
  [TeamRoleEnum.MEMBER]: "Can't delete",
  [TeamRoleEnum.GUEST]: "View only",
};
