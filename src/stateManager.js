import { logger } from "./logger.js";

const TYPE_RULES = {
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
  motivation:        "string",
  locationPreference:"string",
  leadScore:         "number",
  leadCategory:      "string",
  pushLevel:         "number"
};

// Keep memory of the conversation
export const initialState = {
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
  motivation: "low",
  pushLevel: 0,
  leadScore: 0,
  locationPreference: null,
  semanticPreference: null,
  lastRecommendations: [],
  recommendationMode: null
};

function isValidValue(key, value) {

  const expected = TYPE_RULES[key];

  if (!expected) {
    return true; // unknown keys pass through
  }

  if (expected === "array") {
    return Array.isArray(value);
  }

  return typeof value === expected;
}

function coerce(key, value) {

  const expected = TYPE_RULES[key];

  if (expected === "number") {
    const n = Number(value);
    if (!isNaN(n)) return n;
  }

  if (expected === "array") {
    return [];
  }

  if (expected === "string") {
    return String(value);
  }

  return null;
}

export function updateState(
  currentState,
  extractedData
) {

  const updatedState = {
    ...currentState
  };

  for (const key in extractedData) {

    const value = extractedData[key];

    // Ignore null / undefined
    if (value === null || value === undefined) {
      continue;
    }

    // Ignore empty string
    if (value === "") {
      continue;
    }

    // Ignore "unknown"
    if (value === "unknown") {
      continue;
    }

    // Ignore empty arrays
    if (
      Array.isArray(value) &&
      value.length === 0
    ) {
      continue;
    }

    // Type guard — coerce if wrong type, drop if uncoercible
    if (!isValidValue(key, value)) {

      const coerced = coerce(key, value);

      if (coerced !== null && coerced !== undefined) {

        logger.warn("stateManager: coerced wrong-typed field", {
          key,
          original: value,
          coerced
        });

        updatedState[key] = coerced;

      } else {

        logger.warn("stateManager: dropped uncoercible field", {
          key,
          value
        });
      }

      continue;
    }

    updatedState[key] = value;
  }

  return updatedState;
}