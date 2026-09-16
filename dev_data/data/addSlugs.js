const mongoose = require("mongoose");
const slugify = require("slugify");

const PropertyModel = require("../../models/propertyModel");

const dotenv = require("dotenv");

dotenv.config({ path: `${__dirname}/../../config.env` });

const DB = process.env.DATABASE;
mongoose.connect(DB).then(() => console.log("DB connection successful"));

const addPropertySlugs = async () => {
  try {
    // const properties = await PropertyModel.find({
    //   $or: [{ slug: { $exists: false } }, { slug: null }, { slug: "" }],
    // });
    const properties = await PropertyModel.find();

    console.log(`Found ${properties.length} properties`);

    for (const property of properties) {
      let baseSlug = slugify(property.title, { lower: true, strict: true });
      let slug = baseSlug;

      const existing = await PropertyModel.findOne({ slug: slug });
      console.log(`Existing: ${existing}`);

      if (existing) {
        slug = `${baseSlug}-${property._id.toString().slice(-4)}`;
      }

      property.slug = slug;
      await property.save({ validateBeforeSave: false });

      console.log(`Updated: ${property.title} -> ${slug} `);
    }

    console.log(`${properties.length} slugs added`);
  } catch (err) {
    console.log(err);
  }

  process.exit();
};

addPropertySlugs();
