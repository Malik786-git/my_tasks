import { AppConstants, HeaderKeys } from "@/utils/constants";
import { ApiErrorCodeEnum, TeamRoleEnum } from "@/utils/enums";
import { ApiError } from "@/utils/errors";
import { IApiErrorBody } from "./api/response/common.response";
import StorageService from "./storage.service";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface RequestOptions {
  query?: Record<string, string | number | undefined>;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /** Team role to assert for this request (demo: no auth yet). */
  role?: TeamRoleEnum;
}

interface RequestConfig extends RequestOptions {
  method: HttpMethod;
  url: string;
  body?: unknown;
}

function isErrorBody(value: unknown): value is IApiErrorBody {
  return (
    typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof (value as IApiErrorBody).error?.message === "string"
  );
}

export default class ApiProvider {
  private static buildUrl(url: string, query?: RequestOptions["query"]): string {
    const params = new URLSearchParams();
    Object.entries(query ?? {}).forEach(([k, v]) => v !== undefined && params.set(k, String(v)));
    const qs = params.toString();
    return `${AppConstants.API_BASE_URL}${url}${qs ? `?${qs}` : ""}`;
  }

  private static async request<T>(config: RequestConfig): Promise<T> {
    const timeout = new AbortController();
    const timer = setTimeout(() => timeout.abort(), AppConstants.API_TIMEOUT_MS);
    const signal = config.signal ? AbortSignal.any([config.signal, timeout.signal]) : timeout.signal;

    const headers: Record<string, string> = {
      Accept: "application/json",
      [HeaderKeys.CLIENT_ID]: StorageService.clientId.get(),
      ...(config.role && { [HeaderKeys.TEAM_ROLE]: config.role }),
      ...(config.body !== undefined && { "Content-Type": "application/json" }),
      ...config.headers,
    };

    let response: Response;
    try {
      response = await fetch(this.buildUrl(config.url, config.query), {
        method: config.method,
        headers,
        body: config.body !== undefined ? JSON.stringify(config.body) : undefined,
        signal,
        cache: "no-store",
      });
    } catch (error) {
      // Caller-initiated aborts propagate untouched so they can be ignored.
      if (config.signal?.aborted) throw error;
      if (timeout.signal.aborted) {
        throw new ApiError("The request timed out. Please try again.", 0, ApiErrorCodeEnum.TIMEOUT);
      }
      throw new ApiError("Network error. Check your connection and try again.", 0, ApiErrorCodeEnum.NETWORK_ERROR);
    } finally {
      clearTimeout(timer);
    }

    const payload = await this.parseBody(response);

    if (!response.ok) {
      if (isErrorBody(payload)) {
        const { message, code, details } = payload.error;
        throw new ApiError(message, response.status, code, details);
      }
      throw new ApiError(
        "Unexpected server response. Please try again.",
        response.status,
        response.status >= 500 ? ApiErrorCodeEnum.INTERNAL_ERROR : ApiErrorCodeEnum.VALIDATION_ERROR,
      );
    }

    return payload as T;
  }

  private static async parseBody(response: Response): Promise<unknown> {
    const text = await response.text().catch(() => "");
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }

  static get<T>(url: string, options?: RequestOptions) {
    return this.request<T>({ method: "GET", url, ...options });
  }

  static post<T>(url: string, body: unknown, options?: RequestOptions) {
    return this.request<T>({ method: "POST", url, body, ...options });
  }

  static patch<T>(url: string, body: unknown, options?: RequestOptions) {
    return this.request<T>({ method: "PATCH", url, body, ...options });
  }

  static put<T>(url: string, body: unknown, options?: RequestOptions) {
    return this.request<T>({ method: "PUT", url, body, ...options });
  }

  static delete<T>(url: string, options?: RequestOptions) {
    return this.request<T>({ method: "DELETE", url, ...options });
  }
}
