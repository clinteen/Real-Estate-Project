const mongoose = require("mongoose");
const slugify = require("slugify");

const AgentModel = require("./agentModel");

const propertySchema = new mongoose.Schema(
  {
    // 1.) Basic Info

    title: {
      type: String,
      required: [true, "Please input a title for the property"],
    },
    description: {
      type: String,
    },
    propertyType: {
      type: String,
      enum: ["Duplex", "Bungalow", "Flat", "Land", "Office", "Shop"],
      required: [true, "Please input a property type"],
    },
    ListingType: {
      type: String,
      enum: ["For Sale", "Rent", "Shortlet"],
    },

    // 2.) Price and Payments

    price: {
      type: Number,
      required: [true, "Please input a price for the house"],
    },
    paymentDuration: {
      type: String,
      enum: ["Year", "Month", "One-time"],
      default: "Year",
    },

    // 3.) Location

    address: {
      type: String,
      required: [true, "Please input an address for the property"],
    },
    city: String,
    state: String,
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },

    // 4.) Property Details

    bedrooms: {
      type: Number,
      default: 0,
    },
    bathrooms: {
      type: Number,
      default: 0,
    },
    yearBuilt: Number,
    squareFoot: Number,
    amenities: [String],

    // 5.) Media

    imageCover: String,
    images: [String],
    videos: [String],

    // 6.) Relationship + Status

    agent: {
      type: mongoose.Schema.ObjectId,
      ref: "Agent",
      required: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["Available", "Rented", "Not Furnished", "Building in Progress"],
      default: "Available",
    },

    // 7.) Views

    views: {
      type: Number,
      default: 0,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    slug: String,
  },
  { timestamps: true },
);

propertySchema.index(
  {
    title: "text",
    description: "text",
    propertyType: "text",
    ListingType: "text",
    address: "text",
    amenities: "text",
  },
  { weights: { title: 10, address: 5, amenities: 4, description: 2 } },
);
propertySchema.index({ location: "2dsphere" });
propertySchema.index({ slug: 1 });

propertySchema.pre("save", async function () {
  if (!this.isNew) return;

  this.slug = slugify(this.title, { lower: true, strict: true });
});

propertySchema.pre("save", async function () {
  const agent = await AgentModel.findByIdAndUpdate(
    this.agent._id,
    { $push: { properties: this._id } },
    { returnDocument: "after" },
  );

  // console.log(agent);
});

propertySchema.pre(/^findOne/, async function () {
  this.populate({
    path: "agent",
    populate: { path: "user" },
  });
});

const Property = new mongoose.model("Property", propertySchema);

module.exports = Property;
