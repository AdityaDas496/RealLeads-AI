export function determineNextAction(state) {

  if (!state.intent) {
    return "ask_intent";
  }

  if (!state.city) {
    return "ask_city";
  }

  if (!state.budget) {
    return "ask_budget";
  }

  if (
    !state.propertyType ||
    state.propertyType === "unknown"
  ) {
    return "ask_property_type";
  }

  if (!state.bhk) {
    return "ask_bhk";
  }

  if (
    !state.locationPreference
  ) {
    return "ask_location_preference";
  }

  if (
    !state.timeline ||
    state.timeline === "unknown"
  ) {
    return "ask_timeline";
  }

  return "recommend_properties";
}