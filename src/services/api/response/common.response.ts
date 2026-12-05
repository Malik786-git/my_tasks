import { ApiErrorCodeEnum } from "@/utils/enums";

export interface IApiSuccess<T, M = undefined> {
  data: T;
  meta?: M;
}

export interface IApiErrorBody {
  error: {
    code: ApiErrorCodeEnum;
    message: string;
    details?: unknown;
  };
}
