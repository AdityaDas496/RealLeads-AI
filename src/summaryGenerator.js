export function generateSummary(
    state
  ) {
  
    const parts = [];
  
    if (
      state.intent
    ) {
  
      parts.push(
  
        `Buyer wants to ${state.intent} a property`
      );
    }
  
    if (
      state.bhk
    ) {
  
      parts.push(
        `${state.bhk} BHK`
      );
    }
  
    if (
      state.propertyType
    ) {
  
      parts.push(
        state.propertyType
      );
    }
  
    if (
      state.city
    ) {
  
      parts.push(
        `in ${state.city}`
      );
    }
  
    if (
      state.locationPreference
    ) {
  
      parts.push(
        `near ${state.locationPreference}`
      );
    }
  
    if (
      state.budget
    ) {
  
      parts.push(
  
        `with budget around ₹${state.budget.toLocaleString()}`
      );
    }
  
    if (
      state.semanticPreference
    ) {
  
      parts.push(
  
        `prefers ${state.semanticPreference} lifestyle`
      );
    }
  
    if (
      state.connectivityNeeds?.length
    ) {
  
      parts.push(
  
        `needs connectivity to ${state.connectivityNeeds.join(", ")}`
      );
    }
  
    parts.push(
  
      `Lead category is ${state.leadCategory}`
    );
  
    return parts.join(". ") + ".";
  }