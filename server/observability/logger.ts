type LogLevel = "debug" | "info" | "warn" | "error";

function shouldLog(level: LogLevel) {
  if (process.env.NODE_ENV !== "production") {
    return true;
  }

  return level !== "debug";
}

function write(level: LogLevel, message: string, meta?: Record<string, unknown>) {
  if (!shouldLog(level)) {
    return;
  }

  const payload = {
    level,
    message,
    meta,
    timestamp: new Date().toISOString(),
  };

  // Structured logs are easier to route into providers like Datadog/Sentry.
  console[level](JSON.stringify(payload));
}

export const logger = {
  debug: (message: string, meta?: Record<string, unknown>) => write("debug", message, meta),
  info: (message: string, meta?: Record<string, unknown>) => write("info", message, meta),
  warn: (message: string, meta?: Record<string, unknown>) => write("warn", message, meta),
  error: (message: string, meta?: Record<string, unknown>) => write("error", message, meta),
};
