import stringSimilarity from "string-similarity";
import { logger } from "./logger.js";

function fuzzyNormalize(
  value,
  validOptions,
  threshold = 0.6
) {

  if (
    !value ||
    typeof value !== "string"
  ) {
    return value;
  }

  const match =
    stringSimilarity.findBestMatch(
      value.toLowerCase(),
      validOptions.map(
        option => option.toLowerCase()
      )
    );

  if (
    match.bestMatch.rating >= threshold
  ) {

    return validOptions[
      match.bestMatchIndex
    ];
  }

  return value;
}

const validCities = [
  
  "Bangalore",
  "Hyderabad",
  "Mumbai",
  "Delhi",
  "Pune",
  "Chennai"
];

const cityAliases = {
  bengaluru: "Bangalore",
  bombay: "Mumbai",
  "delhi ncr": "Delhi"
};

const validPropertyTypes = [
  "apartment",
  "villa",
  "plot",
  "independent house"
];

const validConnectivity = [
  "metro",
  "IT park",
  "airport",
  "school",
  "hospital"
];

const validDirections = [
  "east",
  "west",
  "north",
  "south"
];

const defaultSchema = {
  intent: null,
  budget: null,
  city: null,
  timeline: null,
  bhk: null,
  propertyType: null,
  squareFeet: null,
  facingDirection: null,
  amenities: [],
  connectivityNeeds: [],
  investmentGoal: null,
  motivation: null,
  locationPreference: null,
  semanticPreference: null
};

export function normalizeExtraction(
  data,
  rawMessage
) {

  try {

    const message =
      rawMessage.toLowerCase();

    data = {
      ...defaultSchema,
      ...data
    };

    if (
      typeof data.bhk === "string"
    ) {
    
      const parsed =
        parseInt(data.bhk);
    
      if (!isNaN(parsed)) {
        data.bhk = parsed;
      }
    }

  // Phonetic BHK recovery
  const bhkPatterns = [
    "1bhk",
    "2bhk",
    "3bhk",
    "4bhk",
    "1 beechkay",
    "2 beechkay",
    "3 beechkay",
    "4 beechkay"
  ];

  for (const pattern of bhkPatterns) {

    if (
      message.includes(pattern)
    ) {

      data.bhk =
        parseInt(pattern[0]);

      break;
    }
  }

    // Remove invalid arrays
    const stringFields = [
      "intent",
      "timeline",
      "facingDirection",
      "investmentGoal",
      "motivation",
      "city"
    ];

    for (const field of stringFields) {

      if (
        Array.isArray(data[field])
      ) {
        data[field] = null;
      }
    }

    if (
      !data.propertyType
    ) {
    
      const propertyHints = {
        apartment: [
          "apartment",
          "flat",
          "aprtmnt"
        ],
    
        villa: [
          "villa",
          "vilaa",
          "vilaaa"
        ],
    
        plot: [
          "plot",
          "land"
        ]
      };
    
      for (
        const [type, hints]
        of Object.entries(
          propertyHints
        )
      ) {
    
        for (const hint of hints) {
    
          if (
            message.includes(hint)
          ) {
    
            data.propertyType =
              type;
    
            break;
          }
        }
      }
    }

    if (
      message.includes("maybe") &&
      (
        message.includes("buy") ||
        message.includes("buying")
      ) &&
      (
        message.includes("invest") ||
        message.includes("investment")
      )
    ) {
    
      data.intent = null;
    }

    // Property type array recovery
    if (
      Array.isArray(data.propertyType)
    ) {
    
      if (
        data.propertyType.length === 1
      ) {
    
        const candidate =
          data.propertyType[0];
    
        if (
          message.includes(candidate)
        ) {
    
          data.propertyType =
            candidate;
        }
    
        else {
    
          data.propertyType =
            null;
        }
      }
    
      else {
    
        data.propertyType = null;
      }
    }

    // Motivation recovery
    if (
      message.includes("loan sanctioned") ||
      message.includes("loan approved")
    ) {
      data.motivation = "high";
    }

    if (
      message.includes("just checking") ||
      message.includes("looking around") ||
      message.includes("show options")
    ) {
      data.motivation = "low";
    }

    // Intent recovery
    if (
      message.includes("family purpose")
    ) {
      data.intent = "buy";
    }

    // Timeline contradictions
    if (
      message.includes("urgent") &&
      message.includes("next year")
    ) {
      data.timeline = null;
    }

    // Timeline normalization
    else if (
      message.includes("week")
    ) {
      data.timeline = "immediate";
    }

    else if (
      message.includes("next month")
    ) {
      data.timeline = "immediate";
    }

    else if (
      message.includes("next year")
    ) {
      data.timeline = "3-6 months";
    }

    // EMI detection
    if (
      message.includes("emi")
    ) {
      data.budget = null;
    }

    // Robust budget parsing
    else {

      let totalBudget = 0;

      const croreMatch =
        message.match(
          /(\d+(\.\d+)?)\s*(cr|crore)/i
        );

      if (croreMatch) {

        totalBudget +=
          parseFloat(croreMatch[1])
          * 10000000;
      }

      const lakhMatch =
        message.match(
          /(\d+(\.\d+)?)\s*(l|lakh)/i
        );

      if (lakhMatch) {

        totalBudget +=
          parseFloat(lakhMatch[1])
          * 100000;
      }

      if (totalBudget > 0) {
        data.budget = totalBudget;
      }
    }

    // City normalization
    if (
      data.city &&
      cityAliases[
        data.city.toLowerCase()
      ]
    ) {

      data.city =
        cityAliases[
          data.city.toLowerCase()
        ];
    }

    else {

      data.city =
        fuzzyNormalize(
          data.city,
          validCities
        );
    }

    if (
      !data.city
    ) {

      for (const city of validCities) {

        if (
          message.includes(
            city.toLowerCase()
          )
        ) {

          data.city = city;
          break;
        }
      }
    }

    const localities = [
      "Powai",
      "Andheri",
      "Bandra",
      "Thane",
      "Whitefield",
      "Koramangala",
      "HSR Layout"
    ];
    
    for (const locality of localities) {
    
      if (
        message.includes(
          locality.toLowerCase()
        )
      ) {
    
        data.locationPreference =
          locality;
    
        break;
      }
    }

    // Fuzzy property type normalization
    data.propertyType =
      fuzzyNormalize(
        data.propertyType,
        validPropertyTypes
      );

    // Connectivity normalization
    data.connectivityNeeds =
      (data.connectivityNeeds || [])
      .map(item => {

        const lower =
          item.toLowerCase();

        if (
          lower.includes("school")
        ) {
          return "school";
        }

        if (
          lower.includes("metro")
        ) {
          return "metro";
        }

        if (
          lower.includes("tech park") ||
          lower.includes("it park") ||
          lower.includes("it hub")
        ) {
          return "IT park";
        }

        if (
          lower.includes("airport")
        ) {
          return "airport";
        }

        if (
          lower.includes("hospital")
        ) {
          return "hospital";
        }

        return fuzzyNormalize(
          item,
          validConnectivity
        );
      });

    // Deterministic metro recovery
    if (
      message.includes("metro")
    ) {

      if (
        !data.connectivityNeeds.includes(
          "metro"
        )
      ) {
        data.connectivityNeeds.push(
          "metro"
        );
      }
    }

    // Deterministic school recovery
    if (
      message.includes("school")
    ) {

      if (
        !data.connectivityNeeds.includes(
          "school"
        )
      ) {

        data.connectivityNeeds.push(
          "school"
        );
      }
    }

    // Fuzzy facing direction
    data.facingDirection =
      fuzzyNormalize(
        data.facingDirection,
        validDirections
      );

    // Final connectivity validation
    data.connectivityNeeds =
      [...new Set(
        data.connectivityNeeds
      )]
      .filter(item =>
        validConnectivity.includes(item)
      );

      // Prevent action names becoming city names
      if (
        data.city === "ask_city"
      ) {
        data.city = null;
      }

    // Dynamic locality extraction

const localityPatterns = [

  /near\s+([a-zA-Z\s]+)/i,

  /close to\s+([a-zA-Z\s]+)/i,

  /around\s+([a-zA-Z\s]+)/i,

  /in\s+([a-zA-Z\s]+)/i

];

for (const pattern of localityPatterns) {

  const match =
    message.match(pattern);

  if (match) {

    const locality =
      match[1]
      .trim()
      .split(" ")
      .slice(0, 3)
      .join(" ");

    data.locationPreference =
      locality;

    break;
  }
}

const semanticKeywords = [

  "luxury",
  "premium",
  "peaceful",
  "green",
  "family",
  "modern",
  "investment",
  "gated community",
  "nature",
  "spacious"

];
const refinementMap = {

  cheaper:
    "budget",

  affordable:
    "budget",

  luxury:
    "luxury",

  premium:
    "luxury",

  metro:
    "connectivity",

  connectivity:
    "connectivity",

  spacious:
    "space",

  bigger:
    "space"
};

for (
  const [keyword, mode]
  of Object.entries(refinementMap)
) {

  if (
    message.includes(keyword)
  ) {

    data.recommendationMode =
      mode;
  }
}
  const foundKeywords =
    semanticKeywords.filter(
      keyword =>
        message.includes(keyword)
  );

  if (foundKeywords.length > 0) {

  data.semanticPreference =
    foundKeywords.join(" ");
  }

    return data;

  } catch (error) {

    logger.error("normalizer: unexpected error — returning raw data", {
      error: error?.message ?? String(error)
    });

    // Return raw extraction rather than crashing
    return {
      ...defaultSchema,
      ...data
    };
  }
}