import "server-only";
import { getEnv } from "@/config/env";
import { ApiErrorCodeEnum } from "@/utils/enums";
import { HttpError } from "./http-error";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Fake-API behaviour: adds latency and randomly fails a share of requests.
 * Runs BEFORE any DB work, so a simulated failure never leaves partial writes.
 */
export async function simulateNetwork(): Promise<void> {
  const { API_SIMULATED_DELAY_MS, API_SIMULATED_FAILURE_RATE } = getEnv();
  if (API_SIMULATED_DELAY_MS > 0) await sleep(API_SIMULATED_DELAY_MS);
  if (Math.random() < API_SIMULATED_FAILURE_RATE) {
    throw new HttpError(503, ApiErrorCodeEnum.SIMULATED_FAILURE, "The server hiccuped. Please try again.");
  }
}
