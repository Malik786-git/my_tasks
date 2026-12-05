export enum SpaceEnum {
  PERSONAL = "personal",
  TEAM = "team",
}

export enum TaskStatusEnum {
  TODO = "todo",
  DOING = "doing",
  DONE = "done",
}

export enum TeamRoleEnum {
  OWNER = "owner",
  MEMBER = "member",
  GUEST = "guest",
}

export enum PermissionEnum {
  VIEW = "view",
  CREATE = "create",
  EDIT = "edit",
  DELETE = "delete",
}

export enum ApiErrorCodeEnum {
  VALIDATION_ERROR = "VALIDATION_ERROR",
  UNAUTHORIZED = "UNAUTHORIZED",
  FORBIDDEN = "FORBIDDEN",
  NOT_FOUND = "NOT_FOUND",
  LIMIT_REACHED = "LIMIT_REACHED",
  SIMULATED_FAILURE = "SIMULATED_FAILURE",
  SERVICE_UNAVAILABLE = "SERVICE_UNAVAILABLE",
  NETWORK_ERROR = "NETWORK_ERROR",
  TIMEOUT = "TIMEOUT",
  INTERNAL_ERROR = "INTERNAL_ERROR",
}
