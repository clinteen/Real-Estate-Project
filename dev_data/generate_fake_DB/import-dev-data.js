// dev-data/data/import-dev-data.js
// Creates fake agent Users, then imports properties.json and assigns each
// property a random agent's _id.
//
// Usage:
//   node dev-data/data/import-dev-data.js --import   -> creates agents + properties
//   node dev-data/data/import-dev-data.js --delete   -> wipes Property + fake Users (agents only)

const fs = require("fs");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const { faker } = require("@faker-js/faker");

dotenv.config({ path: `${__dirname}/../../config.env` });

// ⚠️ Adjust these paths/names to match your actual model files
const Property = require("../../models/propertyModel");
const User = require("../../models/userModel");
const Agent = require("../../models/agentModel");

const DB = process.env.DATABASE;

mongoose.connect(DB).then(() => console.log("DB connection successful"));

const properties = JSON.parse(
  fs.readFileSync(`${__dirname}/properties.json`, "utf-8"),
);

const NUM_AGENTS = 20;

// Matches userModel.js: name, email, password (min 12 chars), role.
// No passwordConfirm field on this schema.
function generateFakeUsers() {
  return {
    name: faker.person.fullName(),
    email: faker.internet.email().toLowerCase(),
    role: "agent",
    password: "testpassword123",
    confirmPassword: "testpassword123", // 16 chars, clears the 12-char minlength
  };
}

function generateFakeAgents(user) {
  return {
    user: user._id,
    agencyName: faker.company.name(),
    licenseNo: `RE-${faker.string.numeric(6)}`,
    phoneNo: faker.helpers.replaceSymbols("###########"),
    whatsappNo: faker.helpers.replaceSymbols("###########"),
    officeAddress: faker.location.streetAddress({ useFullAddress: true }),
    bio: faker.lorem.paragraph(),
    rating: faker.number.float({ min: 1, max: 5, fractionDigits: 1 }),
  };
}

const agentProperties = async (agentId) => {
  const propertiesOfAgent = await Property.find({ agent: agentId });
  // console.log(`${propertiesOfAgent.length} properties found`);

  return propertiesOfAgent;
};

const importData = async () => {
  try {
    // 1. Create fake users
    const users = await User.create(
      Array.from({ length: NUM_AGENTS }, generateFakeUsers),
      { validateBeforeSave: true },
    );

    // Create fake agents from the fake users
    const agents = await Agent.create(Array.from(users, generateFakeAgents), {
      validateBeforeSave: true,
    });

    console.log(`✅ Created ${agents.length} fake agent users`);

    // 2. Assign a random agent to each property
    const propertiesWithAgents = properties.map((property) => ({
      ...property,
      agent: faker.helpers.arrayElement(agents)._id,
    }));

    await Property.create(propertiesWithAgents);
    console.log(
      `✅ ${propertiesWithAgents.length} properties successfully loaded`,
    );

    await Promise.all(
      agents.map(async (agent) => {
        const props = await agentProperties(agent._id);

        agent.properties = props.map((item) => item._id);
        await agent.save({ validateBeforeSave: false });
      }),
    );
  } catch (err) {
    console.error(err);
  }
  process.exit();
};

const deleteData = async () => {
  try {
    await Property.deleteMany();
    await User.deleteMany({ role: "agent" });
    await Agent.deleteMany();
    console.log("🗑️  Properties and fake agents successfully deleted");
  } catch (err) {
    console.error(err);
  }
  process.exit();
};

if (process.argv[2] === "--import") {
  importData();
} else if (process.argv[2] === "--delete") {
  deleteData();
}
