import "server-only";
import { z } from "zod";
import { AppConstants } from "@/utils/constants";

const envSchema = z.object({
  MONGO_DB_URI: z.string().min(1, "MONGO_DB_URI is not set"),
  API_SIMULATED_DELAY_MS: z.coerce.number().int().min(0).max(10_000).default(1000),
  API_SIMULATED_FAILURE_RATE: z.coerce.number().min(0).max(1).default(0.2),
  TASK_LIMIT_PER_SPACE: z.coerce.number().int().min(1).default(AppConstants.DEFAULT_TASK_LIMIT),
});

export type ServerEnv = z.infer<typeof envSchema>;

let cached: ServerEnv | null = null;

/** Validated server env. Parsed lazily so `next build` works without secrets. */
export function getEnv(): ServerEnv {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`Invalid server environment – ${issues}`);
  }
  cached = parsed.data;
  return cached;
}
