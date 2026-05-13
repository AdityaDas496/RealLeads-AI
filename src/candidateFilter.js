export function filterCandidates(
    state,
    properties
  ) {
  
    return properties.filter(
      property => {
  
        // City filter
        if (
          state.city &&
          property.city.toLowerCase() !==
          state.city.toLowerCase()
        ) {
          return false;
        }
  
        // BHK filter
        if (
          state.bhk &&
          property.bhk !== state.bhk
        ) {
          return false;
        }
  
        // Budget filter
        if (
          state.budget &&
          property.price > state.budget
        ) {
          return false;
        }
  
        // Property type filter
        if (
          state.propertyType &&
          property.propertyType !==
          state.propertyType
        ) {
          return false;
        }
  
        return true;
      }
    );
  }