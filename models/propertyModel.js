const mongoose = require("mongoose");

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
    amenities: [String],

    // 5.) Media

    imageCover: String,
    images: [String],
    videoUrl: String,

    // 6.) Relationship + Status

    agent: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["Available", "Rented", "Sold"],
      default: "Available",
    },

    // 7.) Views

    views: {
      type: Number,
      default: 0,
    },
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

const Property = new mongoose.model("Property", propertySchema);

module.exports = Property;
