import "./config.js";

import fs from "fs";

import {
  supabase
}
from "./supabase.js";

const properties =
  JSON.parse(
    fs.readFileSync(
      "./src/propertiesWithEmbeddings.json",
      "utf-8"
    )
  );

for (const property of properties) {

  const { error } =
    await supabase
      .from("properties")
      .upsert({
        id: property.id,

        name: property.name,

        city: property.city,

        locality:
          property.locality,

        description:
          property.description,

        price: property.price,

        bhk: property.bhk,

        property_type:
          property.propertyType,

        latitude:
          property.latitude,

        longitude:
          property.longitude,

        embedding:
          property.embedding
      });

  if (error) {

    console.error(error);

  } else {

    console.log(
      `Uploaded ${property.name}`
    );
  }
}

console.log(
  "Property upload complete"
);