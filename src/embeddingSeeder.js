import "./config.js";

import fs from "fs";

import {
  generateEmbedding
}
from "./embeddingService.js";

const properties =
  JSON.parse(
    fs.readFileSync(
      "./src/generatedProperties.json",
      "utf-8"
    )
  );

const enrichedProperties = [];

for (const property of properties) {

  const embedding =
    await generateEmbedding(
      property.description
    );

  enrichedProperties.push({
    ...property,
    embedding
  });

  console.log(
    `Embedded: ${property.name}`
  );
}

fs.writeFileSync(
  "./src/propertiesWithEmbeddings.json",

  JSON.stringify(
    enrichedProperties,
    null,
    2
  )
);

console.log(
  "Embedding generation complete"
);