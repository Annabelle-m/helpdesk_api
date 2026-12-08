import pino from "pino";
import type { LogContext, Logger } from "../../application/ports/logger.port";

const base = pino({
  level: process.env.LOG_LEVEL ?? (process.env.NODE_ENV === "test" ? "silent" : "info"),
  ...(process.env.NODE_ENV === "production"
    ? {}
    : { transport: { target: "pino-pretty", options: { colorize: true, translateTime: "HH:MM:ss" } } })
});

const serialize = (context?: LogContext): LogContext =>
  context?.error instanceof Error ? { ...context, error: { message: context.error.message, stack: context.error.stack } } : (context ?? {});

export class PinoLogger implements Logger {
  constructor(private readonly scope: string) {}

  info(message: string, context?: LogContext): void {
    base.info({ scope: this.scope, ...serialize(context) }, message);
  }

  warn(message: string, context?: LogContext): void {
    base.warn({ scope: this.scope, ...serialize(context) }, message);
  }

  error(message: string, context?: LogContext): void {
    base.error({ scope: this.scope, ...serialize(context) }, message);
  }
}

export const createLogger = (scope: string): Logger => new PinoLogger(scope);
