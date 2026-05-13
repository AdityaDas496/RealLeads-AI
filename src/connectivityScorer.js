import {
    getCachedConnectivityScore,
    cacheConnectivityScore
  }
  from "./connectivityCache.js";

import {
    getNearbyPlaces
  }
  from "./nearbyPlaces.js";
  
  export async function getConnectivityScore(
    property,
    userNeeds
  ) {
  
    let score = 0;
  
    for (const need of userNeeds) {
  
      let type = null;
  
      if (need === "metro") {
        type = "subway_station";
      }
  
      else if (need === "school") {
        type = "school";
      }
  
      else if (need === "hospital") {
        type = "hospital";
      }
  
      else if (need === "airport") {
        type = "airport";
      }
  
      if (!type) {
        continue;
      }

      const cached =
        await getCachedConnectivityScore(
            property.id,
            type
        );

      if (cached !== null) {
            score += cached;
            continue;
            }
  
      const places =
        await getNearbyPlaces(
          property.latitude,
          property.longitude,
          type
        );
  
      if (places.length > 0) {
        score += 10;
      }
      await cacheConnectivityScore(
        property.id,
        type,
        places.length > 0 ? 10 : 0
      );
    }
  
    return score;
  }