import {
    supabase
  }
  from "./supabase.js";
  
  import {
    generateEmbedding
  }
  from "./embeddingService.js";
  
  export async function vectorSearch(
    query
  ) {
  
    const queryEmbedding =
      await generateEmbedding(query);
  
    const { data, error } =
      await supabase.rpc(
        "match_properties",
        {
          query_embedding:
            queryEmbedding,
  
          match_threshold:
            0.5,
  
          match_count:
            5
        }
      );
  
    if (error) {
  
      console.error(error);
  
      return [];
    }
  
    return data;
  }