/**
 * Minimal structured logger.
 *
 * Architecture note: The full OpenClaw logging system used tslog
 * with subsystem loggers, structured JSON output, and log-level
 * filtering. This template keeps a simple console wrapper.
 */

export type LogLevel = "debug" | "info" | "warn" | "error";

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

function currentLevel(): LogLevel {
  return (process.env.LOG_LEVEL as LogLevel) ?? "info";
}

function shouldLog(level: LogLevel): boolean {
  return LEVEL_PRIORITY[level] >= LEVEL_PRIORITY[currentLevel()];
}

function timestamp(): string {
  return new Date().toISOString();
}

export const logger = {
  debug(msg: string, meta?: Record<string, unknown>) {
    if (shouldLog("debug")) console.debug(`[${timestamp()}] DEBUG ${msg}`, meta ?? "");
  },
  info(msg: string, meta?: Record<string, unknown>) {
    if (shouldLog("info")) console.info(`[${timestamp()}] INFO  ${msg}`, meta ?? "");
  },
  warn(msg: string, meta?: Record<string, unknown>) {
    if (shouldLog("warn")) console.warn(`[${timestamp()}] WARN  ${msg}`, meta ?? "");
  },
  error(msg: string, meta?: Record<string, unknown>) {
    if (shouldLog("error")) console.error(`[${timestamp()}] ERROR ${msg}`, meta ?? "");
  },
};
