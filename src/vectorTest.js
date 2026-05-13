import "./config.js";

import {
    vectorSearch
  }
  from "./vectorSearch.js";
  
  const results =
    await vectorSearch(
      "peaceful luxury apartment near metro"
    );
  
  console.log(results);