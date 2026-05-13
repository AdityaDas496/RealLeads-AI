import fs from "fs";

const localities = [

  {
    city: "Bangalore",
    locality: "Whitefield",
    lat: 12.9698,
    lng: 77.7499
  },

  {
    city: "Bangalore",
    locality: "HSR Layout",
    lat: 12.9116,
    lng: 77.6474
  },

  {
    city: "Bangalore",
    locality: "Koramangala",
    lat: 12.9352,
    lng: 77.6245
  },

  {
    city: "Bangalore",
    locality: "Electronic City",
    lat: 12.8399,
    lng: 77.6770
  },

  {
    city: "Bangalore",
    locality: "Sarjapur",
    lat: 12.9131,
    lng: 77.6876
  }
];

const propertyTypes = [
  "apartment",
  "villa",
  "penthouse"
];

const lifestyleTags = [

  "luxury gated community near metro and tech parks",

  "family-friendly apartment with schools and greenery",

  "premium villa with peaceful surroundings and clubhouse",

  "investment-focused property with strong connectivity",

  "modern apartment near IT hubs and shopping malls",

  "green residential project with parks and jogging tracks"
];

const properties = [];

for (let i = 1; i <= 200; i++) {

  const area =
    localities[
      Math.floor(
        Math.random() *
        localities.length
      )
    ];

  const type =
    propertyTypes[
      Math.floor(
        Math.random() *
        propertyTypes.length
      )
    ];

  const description =
    lifestyleTags[
      Math.floor(
        Math.random() *
        lifestyleTags.length
      )
    ];

  const bhk =
    Math.ceil(
      Math.random() * 4
    );

  const price =
    Math.floor(
      4000000 +
      Math.random() * 30000000
    );

  properties.push({

    id: i,

    name:
      `${area.locality} ${type} ${i}`,

    city:
      area.city,

    locality:
      area.locality,

    description,

    price,

    bhk,

    propertyType:
      type,

    latitude:
      area.lat +
      (Math.random() - 0.5) * 0.02,

    longitude:
      area.lng +
      (Math.random() - 0.5) * 0.02
  });
}

fs.writeFileSync(
  "./src/generatedProperties.json",
  JSON.stringify(
    properties,
    null,
    2
  )
);

console.log(
  "Generated 200 properties"
);