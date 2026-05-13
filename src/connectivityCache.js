import { supabase }
from "./supabase.js";

export async function getCachedConnectivityScore(
  propertyId,
  placeType
) {

  const { data, error } =
    await supabase
      .from("property_place_cache")
      .select("*")
      .eq("property_id", propertyId)
      .eq("place_type", placeType)
      .single();

  if (error || !data) {
    return null;
  }

  return data.score;
}

export async function cacheConnectivityScore(
  propertyId,
  placeType,
  score
) {

  await supabase
    .from("property_place_cache")
    .insert([
      {
        property_id: propertyId,
        place_type: placeType,
        score
      }
    ]);
}