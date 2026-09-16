// dev-data/data/generate-properties.js
// Generates fake property data matching propertyModel.js exactly.
// Note: 'agent' is NOT included here since it's a required ObjectId ref to User —
// it gets assigned in import-dev-data.js after fake agents are created.
//
// Usage: node dev-data/data/generate-properties.js

const fs = require("fs");
const { faker } = require("@faker-js/faker");

const PROPERTY_TYPES = ["Duplex", "Bungalow", "Flat", "Land", "Office", "Shop"];
const LISTING_TYPES = ["For Sale", "Rent", "Shortlet"];
const PAYMENT_DURATIONS = ["Year", "Month", "One-time"];
const STATUSES = ["Available", "Rented", "Sold"];
const AMENITIES = [
  "Swimming Pool",
  "Gym",
  "Parking",
  "Garden",
  "Balcony",
  "Air Conditioning",
  "Security",
  "Elevator",
  "Pet Friendly",
  "Furnished",
  "Borehole",
  "CCTV",
  "Generator",
  "POP Ceiling",
];

function generateProperty() {
  const propertyType = faker.helpers.arrayElement(PROPERTY_TYPES);
  const isLand = propertyType === "Land";
  const bedrooms = isLand ? 0 : faker.number.int({ min: 1, max: 6 });

  return {
    title: `${faker.number.int({ min: 2, max: 6 })} Bedroom ${propertyType} in ${faker.location.city()}`,
    description: faker.lorem.paragraphs(2),
    propertyType,
    ListingType: faker.helpers.arrayElement(LISTING_TYPES),

    price: faker.number.int({ min: 500000, max: 150000000, multipleOf: 50000 }),
    paymentDuration: faker.helpers.arrayElement(PAYMENT_DURATIONS),

    address: faker.location.streetAddress(),
    city: faker.location.city(),
    state: faker.helpers.arrayElement([
      "Lagos",
      "Rivers",
      "Abuja",
      "Ogun",
      "Oyo",
      "Delta",
      "Kano",
      "Enugu",
    ]),
    location: {
      type: "Point",
      coordinates: [
        parseFloat(faker.location.longitude({ min: 3, max: 14 })),
        parseFloat(faker.location.latitude({ min: 4, max: 13 })),
      ],
    },
    bedrooms,
    bathrooms: isLand ? 0 : faker.number.int({ min: 1, max: bedrooms + 1 }),
    yearBuilt: isLand ? undefined : faker.number.int({ min: 1980, max: 2025 }),
    amenities: isLand
      ? []
      : faker.helpers.arrayElements(AMENITIES, { min: 3, max: 7 }),

    imageCover: `property-cover-${faker.number.int({ min: 1, max: 20 })}.jpg`,
    images: Array.from(
      { length: 4 },
      (_, i) =>
        `property-${faker.number.int({ min: 1, max: 20 })}-${i + 1}.jpg`,
    ),
    videoUrl: faker.datatype.boolean({ probability: 0.2 })
      ? faker.internet.url()
      : undefined,

    isVerified: faker.datatype.boolean({ probability: 0.6 }),
    status: faker.helpers.arrayElement(STATUSES),
    views: faker.number.int({ min: 0, max: 5000 }),
    featured: faker.datatype.boolean({ probability: 0.5 }),
  };
}

const properties = Array.from({ length: 30 }, generateProperty);

fs.writeFileSync(
  `${__dirname}/properties.json`,
  JSON.stringify(properties, null, 2),
);

console.log(
  `✅ Generated ${properties.length} fake properties -> dev-data/data/properties.json`,
);
