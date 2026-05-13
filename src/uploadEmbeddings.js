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
      .update({
        embedding:
          property.embedding,
      
        description:
          property.description,
      
        locality:
          property.locality
      })
      .eq("id", property.id);

  if (error) {

    console.error(error);

  } else {

    console.log(
      `Uploaded embedding for ${property.name}`
    );
  }
}