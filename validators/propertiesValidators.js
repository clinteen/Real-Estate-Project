const { z } = require("zod");

const propertyFields = z.object({
  title: z.string().min(5).max(100),
  description: z.string().max(2000),
  price: z.coerce.number().positive(),
  yearBuilt: z.coerce.number().positive(),
  squareFoot: z.coerce.number().positive(),
  bedrooms: z.coerce.number().positive(),
  city: z.string().min(2).max(60),
  state: z.string().min(2).max(60),
  address: z.string().min(10).max(150),
  status: z.string().max(50),
  amenities: z.string(),
  location: z.string(),
  status: z.string().max(30),
  paymentDuration: z.string().max(30),
  ListingType: z.string().max(30),
  propertyType: z.string().max(30),
  images: z.array(z.string()),
  videos: z.array(z.string),
  imageCover: z.string(),
});

exports.createPropertySchema = propertyFields;

exports.updatePropertySchema = propertyFields.partial();
