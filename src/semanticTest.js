import {
    semanticSearch
  }
  from "./semanticSearch.js";
  
  const results =
    await semanticSearch(
      "peaceful luxury apartment near tech parks"
    );
  
  console.log(
    results.slice(0, 3)
  );