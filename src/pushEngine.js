export function determinePushLevel(state) {

    // Default
    let pushLevel = 0;
  
    // Highly motivated buyers
    if (
      state.motivation === "high"
    ) {
      pushLevel += 2;
    }
  
    // Immediate timeline
    if (
      state.timeline === "immediate"
    ) {
      pushLevel += 2;
    }
  
    // Strong budget
    if (
      state.budget >= 8000000
    ) {
      pushLevel += 1;
    }
  
    return pushLevel;
  }