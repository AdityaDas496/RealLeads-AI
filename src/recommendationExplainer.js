export function generateExplanation(
    match
  ) {
  
    const reasons = [];
  
    const {
      scores,
      property
    } = match;
  
    if (scores.bhk > 0) {
      reasons.push(
        `matches your ${property.bhk}BHK preference`
      );
    }
  
    if (scores.budget > 0) {
      reasons.push(
        "fits within your budget"
      );
    }
  
    if (scores.distance > 15) {
      reasons.push(
        "is very close to your preferred location"
      );
    }
  
    if (scores.connectivity > 0) {
      reasons.push(
        "has strong connectivity options nearby"
      );
    }
  
    if (scores.semantic > 15) {
      reasons.push(
        "matches your lifestyle preferences"
      );
    }
  
    return reasons;
  }