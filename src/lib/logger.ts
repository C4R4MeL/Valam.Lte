export type LogLevel = "debug" | "info" | "warn" | "error";

export type LogContext = Record<string, unknown>;

export type Logger = {
  debug: (message: string, context?: LogContext) => void;
  info: (message: string, context?: LogContext) => void;
  warn: (message: string, context?: LogContext) => void;
  error: (message: string, context?: LogContext) => void;
  child: (baseContext: LogContext) => Logger;
};

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const RESERVED_KEYS = new Set(["timestamp", "level", "message"]);

function getMinLevel(): LogLevel {
  const raw =
    typeof process !== "undefined" ? process.env.LOG_LEVEL?.toLowerCase() : undefined;
  if (raw === "debug" || raw === "info" || raw === "warn" || raw === "error") {
    return raw;
  }
  return "info";
}

function isSensitiveKey(key: string): boolean {
  const lower = key.toLowerCase();
  return (
    lower === "key" ||
    lower.endsWith("key") ||
    lower.endsWith("_key") ||
    lower.includes("password") ||
    lower.includes("token") ||
    lower.includes("authorization") ||
    lower.includes("cookie")
  );
}

function redactValue(value: unknown, seen: WeakSet<object>): unknown {
  if (
    value === null ||
    value === undefined ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }

  if (typeof value === "bigint") {
    return value.toString();
  }

  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
      ...(value.stack
        ? { stack: value.stack.split("\n").slice(0, 4).join(" | ") }
        : {}),
    };
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value !== "object") {
    return String(value);
  }

  if (seen.has(value)) {
    return "[CIRCULAR]";
  }
  seen.add(value);

  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item, seen));
  }

  const result: Record<string, unknown> = {};
  for (const [key, entryVal] of Object.entries(value)) {
    result[key] = isSensitiveKey(key) ? "[REDACTED]" : redactValue(entryVal, seen);
  }
  return result;
}

function sanitizeContext(context: LogContext): LogContext {
  const seen = new WeakSet<object>();
  const redacted = redactValue(context, seen);
  if (typeof redacted !== "object" || redacted === null || Array.isArray(redacted)) {
    return {};
  }

  const clean: LogContext = {};
  for (const [key, val] of Object.entries(redacted)) {
    if (!RESERVED_KEYS.has(key) && val !== undefined) {
      clean[key] = val;
    }
  }
  return clean;
}

function emitLog(level: LogLevel, message: string, context: LogContext): void {
  if (LEVEL_PRIORITY[level] < LEVEL_PRIORITY[getMinLevel()]) {
    return;
  }

  const entry: LogContext = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...sanitizeContext(context),
  };

  let line: string;
  try {
    line = JSON.stringify(entry);
  } catch {
    line = JSON.stringify({
      timestamp: entry.timestamp,
      level,
      message,
      error: "Gagal melakukan serialisasi context log",
    });
  }

  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export function createLogger(baseContext: LogContext = {}): Logger {
  return {
    debug: (message, context = {}) =>
      emitLog("debug", message, { ...baseContext, ...context }),
    info: (message, context = {}) =>
      emitLog("info", message, { ...baseContext, ...context }),
    warn: (message, context = {}) =>
      emitLog("warn", message, { ...baseContext, ...context }),
    error: (message, context = {}) =>
      emitLog("error", message, { ...baseContext, ...context }),
    child: (childContext) => createLogger({ ...baseContext, ...childContext }),
  };
}

export const logger: Logger = createLogger();
