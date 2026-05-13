export function formatRecommendations(
    matches
  ) {
  
    if (!matches.length) {
  
      return (
        "I couldn't find strong matches right now."
      );
    }
  
    let response =
      "I found some strong matches for you:\n\n";
  
    matches.forEach(
      (match, index) => {
  
        const {
          property,
          scores
        } = match;
  
        const reasons = [];
  
        if (scores.semantic > 15) {
          reasons.push(
            "matches your lifestyle preferences"
          );
        }
  
        if (scores.distance > 15) {
          reasons.push(
            "close to your preferred location"
          );
        }
  
        if (scores.connectivity > 0) {
          reasons.push(
            "good nearby connectivity"
          );
        }
  
        if (scores.budget > 0) {
          reasons.push(
            "fits your budget"
          );
        }
  
        response +=
  `${index + 1}. ${property.name}
  
  ! ${property.locality}, ${property.city}
  
  !! ₹${property.price.toLocaleString()}
  
  !!! ${property.bhk} BHK ${property.propertyType}
  
  !!!! Why it matches:
  - ${reasons.join("\n- ")}
  
  \n`;
      }
    );
  
    return response;
  }