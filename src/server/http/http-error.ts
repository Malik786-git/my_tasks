import { ApiErrorCodeEnum } from "@/utils/enums";

/** Error that maps 1:1 to an HTTP error response. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCodeEnum,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "HttpError";
  }

  static badRequest(message: string, details?: unknown) {
    return new HttpError(400, ApiErrorCodeEnum.VALIDATION_ERROR, message, details);
  }
  static unauthorized(message = "Missing client identity") {
    return new HttpError(401, ApiErrorCodeEnum.UNAUTHORIZED, message);
  }
  static forbidden(message = "You don't have permission to do that") {
    return new HttpError(403, ApiErrorCodeEnum.FORBIDDEN, message);
  }
  static notFound(message = "Task not found") {
    return new HttpError(404, ApiErrorCodeEnum.NOT_FOUND, message);
  }
  static limitReached(limit: number) {
    return new HttpError(
      402,
      ApiErrorCodeEnum.LIMIT_REACHED,
      `Free plan allows up to ${limit} tasks per space. Upgrade to add more.`,
      { limit },
    );
  }
}
