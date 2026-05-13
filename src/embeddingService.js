import ollama from "ollama";

export async function generateEmbedding(
  text
) {

  const response =
    await ollama.embeddings({
      model: "nomic-embed-text",
      prompt: text
    });

  return response.embedding;
}