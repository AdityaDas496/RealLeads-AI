import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Always load .env from the project root
dotenv.config({
  path: resolve(__dirname, "../.env")
});

export const OPENAI_API_KEY =
  process.env.OPENAI_API_KEY;

// "debug" | "info" | "warn" | "error" — defaults to "info"
export const LOG_LEVEL =
  process.env.LOG_LEVEL ?? "info";