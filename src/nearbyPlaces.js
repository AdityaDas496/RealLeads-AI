import axios from "axios";

export async function getNearbyPlaces(
  latitude,
  longitude,
  type,
  radius = 3000
) {

  try {

    const response =
      await axios.get(
        "https://maps.googleapis.com/maps/api/place/nearbysearch/json",
        {
          params: {
            location:
              `${latitude},${longitude}`,

            radius,

            type,

            key:
              process.env.GOOGLE_MAPS_API_KEY
          }
        }
      );

    return response.data.results;

  } catch (error) {

    console.error(
      "Nearby places error:",
      error.message
    );

    return [];
  }
}