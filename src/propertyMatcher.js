import {
  generateEmbedding
}
from "./embeddingService.js";

import {
  cosineSimilarity
}
from "./similarity.js";

import {
  calculateDistance
}
from "./locationMatcher.js";

import {
  getConnectivityScore
}
from "./connectivityScorer.js";

export async function matchProperties(
  state,
  properties
) {

  const matches =
    await Promise.all(

      properties.map(async property => {

        const scores = {
          city: 0,
          locality: 0,
          budget: 0,
          bhk: 0,
          distance: 0,
          connectivity: 0,
          semantic: 0
        };

        // City score
        if (
          property.city?.toLowerCase() ===
          state.city?.toLowerCase()
        ) {
          scores.city = 30;
        }

        // Locality score
        if (
          state.locationPreference &&
          property.locality?.toLowerCase()
            .includes(
              state.locationPreference.toLowerCase()
            )
        ) {
          scores.locality = 40;
        }

        // Budget score
        if (
          state.budget &&
          property.price <= state.budget
        ) {

          const difference =
            state.budget - property.price;

          scores.budget =
            Math.max(
              5,
              20 - (
                difference /
                state.budget
              ) * 10
            );
        }

        // BHK score
        if (
          state.bhk &&
          property.bhk === state.bhk
        ) {
          scores.bhk = 20;
        }

        // Distance score
        if (
          state.userLatitude &&
          state.userLongitude
        ) {

          const distance =
            calculateDistance(
              state.userLatitude,
              state.userLongitude,
              property.latitude,
              property.longitude
            );

          scores.distance =
            Math.max(
              0,
              30 - distance * 2
            );
        }

        // Connectivity score
        scores.connectivity =
          await getConnectivityScore(
            property,
            state.connectivityNeeds || []
          );

          if (
            state.semanticPreference &&
            property.embedding
          ) {
          
            const queryEmbedding =
              await generateEmbedding(
                state.semanticPreference
              );
          
            const similarity =
              cosineSimilarity(
                queryEmbedding,
                property.embedding
              );
          
            scores.semantic =
              similarity * 30;
          }
          if (
            state.recommendationMode ===
            "budget"
          ) {
          
            scores.dynamic =
              Math.max(
                0,
                20 -
                (
                  property.price /
                  state.budget
                ) * 10
              );
          }
          
          else if (
            state.recommendationMode ===
            "luxury"
          ) {
          
            if (
              property.description
                ?.toLowerCase()
                .includes("luxury")
            ) {
          
              scores.dynamic = 20;
            }
          }
          
          else if (
            state.recommendationMode ===
            "connectivity"
          ) {
          
            scores.dynamic =
              scores.connectivity * 2;
          }
          
          else if (
            state.recommendationMode ===
            "space"
          ) {
          
            scores.dynamic =
              property.bhk * 5;
          }

        const finalScore =
          Object.values(scores)
            .reduce(
              (sum, value) => sum + value,
              0
            );

            console.log(
              property.name,
              scores,
              finalScore
            );

        return {
          property,
          scores,
          finalScore
        };
      })
    );

  return matches.sort(
    (a, b) =>
      b.finalScore - a.finalScore
  );
}
