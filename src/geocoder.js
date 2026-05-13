import axios from "axios";

export async function geocodeLocation(location) {

  try {

    const response =
      await axios.get(
        "https://maps.googleapis.com/maps/api/geocode/json",
        {
          params: {
            address: location,
            key: process.env.GOOGLE_MAPS_API_KEY
          }
        }
      );

    const result =
      response.data.results[0];

    if (!result) {
      return null;
    }

    return {
      latitude:
        result.geometry.location.lat,

      longitude:
        result.geometry.location.lng
    };

  } catch (error) {

    console.error(
      "Geocoding failed:",
      error.message
    );

    return null;
  }
}