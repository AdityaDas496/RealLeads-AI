import fs from "fs";

export async function getProperties() {

  return JSON.parse(
    fs.readFileSync(
      "./src/propertiesWithEmbeddings.json",
      "utf-8"
    )
  );
}