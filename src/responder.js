import ollama from "ollama";
import { withRetry, withTimeout } from "./retry.js";
import { logger } from "./logger.js";

const OLLAMA_TIMEOUT_MS = 30_000;

const baseResponses = {

  ask_intent:
    "Ask whether the user wants to buy, rent, or invest.",

  ask_budget:
    "Ask the user's budget range naturally.",

  ask_city:
    "Ask which city they are looking in.",

  ask_bhk:
    "Ask how many BHK they want.",

  ask_property_type:
    "Ask whether they want apartment, villa, plot, or independent house.",

  ask_location_preference:
    "Ask which area or locality they prefer.",

  ask_timeline:
    "Ask how soon they plan to buy.",

  recommend_properties:
    "Tell the user you can now shortlist matching properties."
};

export async function generateReply(
  state,
  action
) {

  const instruction = baseResponses[action];

  const prompt = `
You are a premium Indian real estate assistant.

Task:
${instruction}

Current user state:
${JSON.stringify(state, null, 2)}

Rules:
- Keep it short
- Sound modern and natural
- Sound conversational
- Avoid corporate language
- Do not ask unrelated questions
- Ask ONLY what the task says
- Do not repeat information already known
`;

  try {

    const reply = await withRetry(
      async () => {

        const response = await withTimeout(
          ollama.chat({
            model: "llama3",
            messages: [
              { role: "system", content: prompt }
            ]
          }),
          OLLAMA_TIMEOUT_MS,
          "responder/ollama.chat"
        );

        return response.message.content;
      },
      {
        retries:     3,
        baseDelayMs: 500,
        context:     "responder"
      }
    );

    logger.info("responder: reply generated", { action });

    return reply;

  } catch (error) {

    logger.error("responder: failed to generate reply", {
      action,
      error: error?.message ?? String(error)
    });

    return "I'm having trouble responding right now. Could you repeat that?";
  }
}