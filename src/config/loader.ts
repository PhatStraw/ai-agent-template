import { z } from "zod";

/**
 * Configuration schema (Zod).
 *
 * The full OpenClaw config system supported JSON files, env vars, CLI
 * flags, and live-reload. This template keeps only the essentials
 * loaded from process.env.
 */
const configSchema = z.object({
  gateway: z.object({
    token: z.string().min(1),
    port: z.coerce.number().int().positive().default(18789),
  }),
  agent: z.object({
    provider: z.string().default("anthropic"),
    apiKey: z.string().optional(),
  }),
  logLevel: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

export type AppConfig = z.infer<typeof configSchema>;

let _cached: AppConfig | null = null;

export function loadConfig(): AppConfig {
  if (_cached) return _cached;

  _cached = configSchema.parse({
    gateway: {
      token: process.env.GATEWAY_TOKEN ?? "dev-token",
      port: process.env.GATEWAY_PORT ?? 18789,
    },
    agent: {
      provider: process.env.AGENT_PROVIDER ?? "anthropic",
      apiKey: process.env.ANTHROPIC_API_KEY ?? process.env.OPENAI_API_KEY,
    },
    logLevel: process.env.LOG_LEVEL ?? "info",
  });

  return _cached;
}

/** Reset the cached config (useful in tests). */
export function resetConfig(): void {
  _cached = null;
}
