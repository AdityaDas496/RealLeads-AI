export function rerankResults(
    matches
  ) {
  
    const reranked = [];
  
    const seenLocalities =
      new Set();
  
    const seenTypes =
      new Set();
  
    for (const match of matches) {
  
      const locality =
        match.property.locality;
  
      const type =
        match.property.propertyType;
  
      let diversityPenalty = 0;
  
      if (
        seenLocalities.has(locality)
      ) {
  
        diversityPenalty += 10;
      }
  
      if (
        seenTypes.has(type)
      ) {
  
        diversityPenalty += 5;
      }
  
      match.finalScore -=
        diversityPenalty;
  
      reranked.push(match);
  
      seenLocalities.add(locality);
      seenTypes.add(type);
    }
  
    return reranked.sort(
      (a, b) =>
        b.finalScore - a.finalScore
    );
  }