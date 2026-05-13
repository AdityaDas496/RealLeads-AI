import { LOG_LEVEL } from "./config.js";

const LEVELS = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3
};

const activeLevel =
  LEVELS[LOG_LEVEL?.toLowerCase()] ?? LEVELS.info;

function log(level, message, meta) {

  if (LEVELS[level] < activeLevel) {
    return;
  }

  const entry = {
    ts: new Date().toISOString(),
    level,
    message,
    ...(meta !== undefined ? { meta } : {})
  };

  const output = JSON.stringify(entry);

  if (level === "error" || level === "warn") {
    console.error(output);
  } else {
    console.log(output);
  }
}

export const logger = {
  debug: (message, meta) => log("debug", message, meta),
  info:  (message, meta) => log("info",  message, meta),
  warn:  (message, meta) => log("warn",  message, meta),
  error: (message, meta) => log("error", message, meta)
};
