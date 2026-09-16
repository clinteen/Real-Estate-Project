const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");

const UserModel = require("../../models/userModel");
const AgentModel = require("../../models/agentModel");
const PropertyModel = require("../../models/propertyModel");

const dotenv = require("dotenv");

dotenv.config({ path: `${__dirname}/../../config.env` });

const DB = process.env.DATABASE;
mongoose.connect(DB).then(() => console.log("DB connection successful"));

const createAgents = async () => {
  try {
    const users = await UserModel.find({
      role: "agent",
      // _id: { $ne: "6a78f92560a25df52e396d6f" },
    });
    console.log(`Found ${users.length} of users`);

    for (const user of users) {
      // 1.) Check if the user is already an agent

      const existingAgent = await AgentModel.find({ user: user._id });
      if (!existingAgent) return new AppError("You are already an Agent", 400);

      // 2.) Create and link the user to an agent model

      const newAgent = await AgentModel.create({
        user: user._id,
        agencyName: faker.company.name(),
        licenseNo: `RE-${faker.string.numeric(6)}`,
        phoneNo: faker.helpers.replaceSymbols("###########"),
        whatsappNo: faker.helpers.replaceSymbols("###########"),
        officeAddress: faker.location.streetAddress({ useFullAddress: true }),
        bio: faker.lorem.paragraph(),
        rating: faker.number.float({ min: 1, max: 5, fractionDigits: 1 }),
      });
    }
  } catch (err) {
    console.log(err);
  }

  process.exit();
};

createAgents();
