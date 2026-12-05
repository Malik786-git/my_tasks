import "server-only";
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { ZodError, ZodType } from "zod";
import { ApiErrorCodeEnum } from "@/utils/enums";
import { HttpError } from "./http-error";
import { simulateNetwork } from "./simulate";

type RouteParams = Record<string, string>;
type Handler<P extends RouteParams> = (req: NextRequest, params: P) => Promise<NextResponse>;

function errorResponse(status: number, code: ApiErrorCodeEnum, message: string, details?: unknown) {
  return NextResponse.json(
    { error: { code, message, ...(details !== undefined && { details }) } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

function toErrorResponse(error: unknown): NextResponse {
  if (error instanceof HttpError) {
    return errorResponse(error.status, error.code, error.message, error.details);
  }
  if (error instanceof ZodError) {
    const first = error.issues[0];
    return errorResponse(400, ApiErrorCodeEnum.VALIDATION_ERROR, first?.message ?? "Invalid request", error.issues);
  }
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    return errorResponse(400, ApiErrorCodeEnum.VALIDATION_ERROR, "Invalid task data");
  }
  if (
    error instanceof mongoose.Error.MongooseServerSelectionError ||
    (error instanceof Error && /ECONNREFUSED|ENOTFOUND|MONGO_DB_URI/.test(error.message))
  ) {
    console.error("[api] database unavailable:", error);
    return errorResponse(503, ApiErrorCodeEnum.SERVICE_UNAVAILABLE, "Database is unavailable. Please try again shortly.");
  }
  console.error("[api] unhandled error:", error);
  return errorResponse(500, ApiErrorCodeEnum.INTERNAL_ERROR, "Something went wrong on our side.");
}

/**
 * Wraps a route handler with: fake-API simulation, uniform error responses
 * and no-store caching. Handlers just throw `HttpError`s.
 */
export function apiHandler<P extends RouteParams = RouteParams>(handler: Handler<P>) {
  return async (req: NextRequest, ctx: { params: Promise<P> }): Promise<NextResponse> => {
    try {
      await simulateNetwork();
      const res = await handler(req, (await ctx.params) ?? ({} as P));
      res.headers.set("Cache-Control", "no-store");
      return res;
    } catch (error) {
      return toErrorResponse(error);
    }
  };
}

export async function parseJson<T>(req: NextRequest, schema: ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw HttpError.badRequest("Request body must be valid JSON");
  }
  return schema.parse(body);
}
