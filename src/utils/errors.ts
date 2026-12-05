import { ApiErrorCodeEnum } from "./enums";

/** Typed error thrown by the client API layer. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCodeEnum;
  readonly details?: unknown;

  constructor(message: string, status: number, code: ApiErrorCodeEnum, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }

  get isRetryable(): boolean {
    return (
      this.code === ApiErrorCodeEnum.SIMULATED_FAILURE ||
      this.code === ApiErrorCodeEnum.SERVICE_UNAVAILABLE ||
      this.code === ApiErrorCodeEnum.NETWORK_ERROR ||
      this.code === ApiErrorCodeEnum.TIMEOUT ||
      this.status >= 500
    );
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function getErrorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return fallback;
}
