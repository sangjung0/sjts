import { envString, env } from "@sj/sjts/util";

// Types
type Level = "debug" | "info" | "warn" | "error" | "silent";

// Functions
function enabled(lv: Level) {
  return order[lv] >= order[logger_options.level];
}

// Constants
const order: Record<Level, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
  silent: 99,
};

const envLevel =
  (envString("VITE_LOG_LEVEL") as Level | undefined) ??
  (env.DEV ? "debug" : "warn");

const logger_options = {
  level: envLevel,
};

export const logger = {
  setLevel: (lv: Level) => (logger_options.level = lv),
  debug: (...a: unknown[]) => {
    if (enabled("debug")) console.debug(...a);
  },
  info: (...a: unknown[]) => {
    if (enabled("info")) console.info(...a);
  },
  warn: (...a: unknown[]) => {
    if (enabled("warn")) console.warn(...a);
  },
  error: (...a: unknown[]) => {
    if (enabled("error")) console.error(...a);
  },
};
