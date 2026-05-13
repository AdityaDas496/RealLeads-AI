// Calculate the score manually
export function calculateLeadScore(state) {

    let score = 0;
  
    // Budget exists
    if (state.budget) {
      score += 20;
    }
  
    // Timeline urgency
    if (state.timeline === "immediate") {
      score += 30;
    }
  
    else if (
      state.timeline === "1-3 months"
    ) {
      score += 20;
    }
  
    // Motivation
    if (state.motivation === "high") {
      score += 30;
    }
  
    else if (
      state.motivation === "medium"
    ) {
      score += 15;
    }
  
    // Investment buyer
    if (state.intent === "invest") {
      score += 10;
    }
  
    // Specific preferences = serious buyer
    if (
      state.amenities.length > 0
    ) {
      score += 5;
    }
  
    if (
      state.connectivityNeeds.length > 0
    ) {
      score += 5;
    }
  
    return score;
  }

  export function getLeadCategory(score) {

    if (score >= 70) {
      return "hot";
    }
  
    if (score >= 40) {
      return "warm";
    }
  
    return "cold";
  }