import {
  generateSummary
}
from "./summaryGenerator.js";

import {
  rerankResults
}
from "./reranker.js";

import {
  filterCandidates
}
from "./candidateFilter.js";

import {
  formatRecommendations
}
from "./recommendationFormatter.js";

console.log(process.env.SUPABASE_URL);
import "./config.js"; // Load env vars first
import { logger } from "./logger.js";
import { supabase }
from "./supabase.js";
import {
  extractInformation
} from "./extractor.js";

import {
  initialState,
  updateState
} from "./stateManager.js";

import {
  determineNextAction
} from "./decisionEngine.js";

import {
  generateReply
} from "./responder.js";

import {
  calculateLeadScore,
  getLeadCategory
} from "./leadScorer.js";

import {
  normalizeExtraction
} from "./normalizer.js";

import {
  getProperties
}
from "./propertyService.js";

import {
  matchProperties
} from "./propertyMatcher.js";


import express from "express";
import whatsappRouter from "./whatsapp.js";

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
  "/webhook",
  whatsappRouter
);

app.listen(3000, () => {

  console.log(
    "Server running on 3000"
  );

});


const sessions = {};

export async function handleMessage(

  message,
  phone,
  latitude,
  longitude

) {

  if (!sessions[phone]) {
    sessions[phone] = { ...initialState };
  }
  
  let state = sessions[phone];
  await supabase
  .from("messages")
  .insert([
    {
      phone,
      sender: "user",
      message
    }
  ]);
  if (latitude && longitude) {

    state.userLatitude =
      parseFloat(latitude);
  
    state.userLongitude =
      parseFloat(longitude);
  }

  const currentAction =
    determineNextAction(state);

  let extracted =
    await extractInformation(
      message,
      currentAction
    );

  extracted =
    normalizeExtraction(
      extracted,
      message
    );

  logger.info("app: extraction complete", { extracted });

  state = updateState(state, extracted);

  sessions[phone] = state;

  const score = calculateLeadScore(state);
  const category = getLeadCategory(score);

  state.leadScore = score;
  state.leadCategory = category;

  const summary =
    generateSummary(state);

    const { error } =
    await supabase
  
      .from("leads")
  
      .upsert(
        [
          {
            city: state.city,
            budget: state.budget,
            bhk: state.bhk,
            property_type:
              state.propertyType,
            lead_score:
              state.leadScore,
            lead_category:
              state.leadCategory,
            motivation:
              state.motivation,
            phone: phone,
            updated_at:
              new Date(),
            semantic_preference:
              state.semanticPreference,
            location_preference:
              state.locationPreference,
            intent:
              state.intent,
            summary: summary
          }
        ],
        {
          onConflict:
            "phone"
        }
      );
  
  console.log(
    "UPSERT ERROR:",
    error
  );

  const action = determineNextAction(state);

  if (action === "recommend_properties") {
    const properties =
    await getProperties();

    const filteredProperties =
      filterCandidates(
        state,
        properties
      );

    logger.info(
      "app: filtered candidates",
      {
        total: properties.length,
        filtered:
          filteredProperties.length
      }
    );

    const matches =
      await matchProperties(
        state,
        filteredProperties
      );

    const reranked =
      rerankResults(matches);
    
    const topMatches =
      reranked.slice(0, 3);
    
    state.lastRecommendations =
      topMatches.map(
        match => match.property.id
      );

    logger.info(
      "app: top property matches",
      {
        matches: topMatches
      }
    );

    const recommendationReply =
      formatRecommendations(
        topMatches
      );

    await supabase
      .from("messages")
      .insert([
        {
          phone,
          sender: "ai",
          message:
            recommendationReply
        }
      ]);

    return recommendationReply;
  }

  const reply = await generateReply(
    state,
    action
  );

  logger.info("app: current state", { state });
  logger.info("app: next action", { action });

  console.log("\nAI:", reply);
  console.log("\n----------------------\n");
  await supabase
  .from("messages")
  .insert([
    {
      phone,
      sender: "ai",
      message: reply
    }
  ]);
  return reply;
}

logger.info("app: starting real-estate AI assistant");