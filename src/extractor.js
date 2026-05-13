import ollama from "ollama";
import { withRetry, withTimeout } from "./retry.js";
import { logger } from "./logger.js";

const OLLAMA_TIMEOUT_MS = 30_000;

const MAX_INPUT_LENGTH = 2_000;

const EMPTY_EXTRACTION = {
  intent: null,
  budget: null,
  city: null,
  timeline: null,
  bhk: null,
  propertyType: null,
  squareFeet: null,
  facingDirection: null,
  amenities: [],
  connectivityNeeds: [],
  investmentGoal: null,
  motivation: null
};

const SCHEMA_TYPES = {
  intent:            "string",
  budget:            "number",
  city:              "string",
  timeline:          "string",
  bhk:               "number",
  propertyType:      "string",
  squareFeet:        "number",
  facingDirection:   "string",
  amenities:         "array",
  connectivityNeeds: "array",
  investmentGoal:    "string",
  motivation:        "string"
};

function buildPrompt(currentAction) {
  return `
  You extract structured information
  from Indian real estate conversations.
  
  Return ONLY valid JSON.
  
  Rules:
  - Never explain
  - Never add text outside JSON
  - Unknown fields must be null
  - Arrays must be empty arrays if unknown
  - Never use "|" separated values
  - Never guess missing information
  
  Allowed intent values:
  buy
  rent
  invest
  unknown
  
  Allowed timeline values:
  immediate
  1-3 months
  3-6 months
  just exploring
  unknown
  
  Allowed motivation values:
  high
  medium
  low
  
  Allowed propertyType values:
  apartment
  villa
  plot
  independent house
  
  Schema:
  
  {
    "intent": string | null,
    "budget": number | null,
    "city": string | null,
    "timeline": string | null,
    "bhk": number | null,
    "propertyType": string | null,
    "squareFeet": number | null,
    "facingDirection": string | null,
    "amenities": string[],
    "connectivityNeeds": string[],
    "investmentGoal": string | null,
    "motivation": string | null
  }
  
  Current expected information:
  ${currentAction}
  `;
}

// Pulls the first JSON object out of a model response
// and repairs a missing closing brace if needed
function extractJson(content) {

  const first = content.indexOf("{");

  if (first === -1) {
    return null;
  }

  let json = content.slice(first).trim();

  if (!json.endsWith("}")) {
    json += "}";
  }

  return json;
}

// Validates and sanitizes the parsed JSON against the schema.
// Wrong-typed fields are coerced where possible, otherwise nulled.
function validateSchema(parsed) {

  const result = { ...EMPTY_EXTRACTION };

  for (const [key, expectedType] of Object.entries(SCHEMA_TYPES)) {

    const value = parsed[key];

    if (value === null || value === undefined) {
      result[key] = expectedType === "array" ? [] : null;
      continue;
    }

    if (expectedType === "array") {

      if (Array.isArray(value)) {
        result[key] = value;
      } else {
        logger.warn("extractor: schema mismatch — expected array", { key, got: typeof value });
        result[key] = [];
      }

    } else if (expectedType === "number") {

      const num = Number(value);

      if (!isNaN(num)) {
        result[key] = num;
      } else {
        logger.warn("extractor: schema mismatch — expected number", { key, got: value });
        result[key] = null;
      }

    } else if (expectedType === "string") {

      if (typeof value === "string") {
        result[key] = value;
      } else {
        logger.warn("extractor: schema mismatch — expected string", { key, got: typeof value });
        result[key] = null;
      }
    }
  }

  return result;
}

export async function extractInformation(
  message,
  currentAction
) {

  // Guard against excessively long inputs
  let sanitizedMessage = message
    .replace(/\{[\s\S]*?\}/g, "")
    .trim();

  if (sanitizedMessage.length > MAX_INPUT_LENGTH) {
    logger.warn("extractor: input truncated", {
      original: sanitizedMessage.length,
      limit: MAX_INPUT_LENGTH
    });
    sanitizedMessage = sanitizedMessage.slice(0, MAX_INPUT_LENGTH);
  }

  const prompt = buildPrompt(currentAction);

  try {

    const parsed = await withRetry(
      async () => {

        const response = await withTimeout(
          ollama.chat({
            model: "llama3",
            messages: [
              { role: "system", content: prompt },
              { role: "user",   content: sanitizedMessage }
            ]
          }),
          OLLAMA_TIMEOUT_MS,
          "extractor/ollama.chat"
        );

        const content = response.message.content;

        logger.debug("extractor: raw model output", { content });

        const cleanJson = extractJson(content);

        if (!cleanJson) {
          throw new Error("No JSON found in model output");
        }

        return JSON.parse(cleanJson);
      },
      {
        retries:     3,
        baseDelayMs: 500,
        context:     "extractor"
      }
    );

    const validated = validateSchema(parsed);

    logger.info("extractor: extraction successful", { result: validated });

    return validated;

  } catch (error) {

    logger.error("extractor: returning empty extraction after all retries", {
      error: error?.message ?? String(error)
    });

    return { ...EMPTY_EXTRACTION };
  }
}