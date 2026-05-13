import fs from "fs";

const properties =
  JSON.parse(
    fs.readFileSync(
      "./src/propertiesWithEmbeddings.json",
      "utf-8"
    )
  );

import {
  generateEmbedding
}
from "./embeddingService.js";

import {
  cosineSimilarity
}
from "./similarity.js";

export async function semanticSearch(
  query
) {

  const queryEmbedding =
    await generateEmbedding(query);

  return properties

    .map(property => {

      const similarity =
        cosineSimilarity(
          queryEmbedding,
          property.embedding
        );

      return {
        property,
        similarity
      };
    })

    .sort(
      (a, b) =>
        b.similarity - a.similarity
    );
}