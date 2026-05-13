import { logger } from "./logger.js";

/**
 * Retries an async function with exponential backoff.
 *
 * @param {() => Promise<any>} fn        - The async function to retry
 * @param {object}             options
 * @param {number}             options.retries      - Max retry attempts (default 3)
 * @param {number}             options.baseDelayMs  - Base delay in ms (default 500)
 * @param {string}             options.context      - Label for log messages
 */
export async function withRetry(fn, {
  retries = 3,
  baseDelayMs = 500,
  context = "withRetry"
} = {}) {

  for (let attempt = 1; attempt <= retries; attempt++) {

    try {

      return await fn();

    } catch (error) {

      const isLastAttempt = attempt === retries;

      if (isLastAttempt) {
        logger.error(`${context}: all ${retries} attempts failed`, {
          error: error?.message ?? String(error)
        });
        throw error;
      }

      const delayMs = baseDelayMs * Math.pow(2, attempt - 1);

      logger.warn(`${context}: attempt ${attempt}/${retries} failed — retrying in ${delayMs}ms`, {
        error: error?.message ?? String(error)
      });

      await sleep(delayMs);
    }
  }
}

/**
 * Races a promise against a timeout.
 * Throws if the timeout fires first.
 *
 * @param {Promise<any>} promise
 * @param {number}       timeoutMs
 * @param {string}       context
 */
export function withTimeout(promise, timeoutMs, context = "withTimeout") {

  const timeout = new Promise((_, reject) =>
    setTimeout(
      () => reject(new Error(`${context}: timed out after ${timeoutMs}ms`)),
      timeoutMs
    )
  );

  return Promise.race([promise, timeout]);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
