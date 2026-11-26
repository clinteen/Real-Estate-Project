const mongoose = require("mongoose");

const propertyQuery = (q) => {
  let filter = {};
  let text = q;

  const propertyType = ["duplex", "bungalow", "flat", "land", "office", "shop"];
  const listingType = ["For Sale", "Rent", "Shortlet"];

  const bedrooms = q.match(/(\d+)\s*bed(room)?s?/i);
  const bathrooms = q.match(/(\d+)\s*bath(room)?s?/i);

  filter.$text = { $search: q };

  propertyType.forEach((prop) => {
    if (q.toLowerCase().includes(prop)) {
      filter.propertyType = prop.replace(
        prop.charAt(0),
        prop.charAt(0).toUpperCase(),
      );
      filter.$text = { $search: text.replace(prop, "").trim() };

      text = text.replace(prop, "").trim();
    }
  });

  if (bedrooms) {
    filter.bedrooms = bedrooms[1];
    filter.$text = { $search: text.replace(bedrooms[0], "").trim() };

    text = text.replace(bedrooms[0], "").trim();
  }

  if (bathrooms) {
    filter.bathrooms = bathrooms[1];
    filter.$text = { $search: text.replace(bathrooms[0], "").trim() };

    text = text.replace(bathrooms[0], "").trim();
  }

  if (filter.$text.$search === "") delete filter.$text;

  return filter;
};

const ApiFeatures = class {
  constructor(query, Model) {
    this.Model = Model;
    this.query = query;
    this.filterQuery = { ...this.query };
    this.queryString = this.Model.find();
  }

  filter() {
    if (this.query) {
      //   let filterQuery = { ...this.query };
      //   let geo_search_query = { ...this.query };

      const excludedFields = ["page", "sort", "limit", "fields", "q", "geo"];
      const excludedFields_geo_search = ["q", "geo"];

      // const allowed_fields = ['propertyType', 'ListingType', 'bedrooms', 'bathrooms', 'price', ]
      const allowed_ops = ["gte", "gt", "lte", "lt"];
      const filter = {};

      excludedFields.forEach((el) => delete this.filterQuery[el]);
      excludedFields_geo_search.forEach((el) => {
        if (!el === "geo" || !el === "q") delete this.geo_search_query[el];
      });

      for (const [key, value] of Object.entries(this.filterQuery)) {
        if (typeof value === "object") {
          const ops = {};
          for (const [op, v] of Object.entries(value)) {
            if (allowed_ops.includes(op)) {
              ops[`$${op}`] = Number(v);
            }
          }
          this.filterQuery[key] = mongoose.trusted(ops);
        } else {
          this.filterQuery[key] = String(value);
        }
      }
      console.log("first:", this.filterQuery);

      // this.filterQuery = JSON.stringify(this.filterQuery);

      // this.filterQuery = this.filterQuery.replace(
      //   /\b(gt|gte|lt|lte)\b/g,
      //   (match) => `$${match}`,
      // );
      // this.filterQuery = JSON.parse(this.filterQuery);
      this.queryString = this.Model.find(this.filterQuery);
    }

    return this;
  }

  textSearch() {
    if (this.query.q) {
      const q = propertyQuery(String(this.query.q));

      if (q.$text && this.query.geo) delete q.$text;
      if (q.$text) q.$text = mongoose.trusted(q.$text);

      this.queryString = this.queryString.find(q);

      // only ask for the score if $text is really in the query
      if (this.queryString.getFilter().$text) {
        this.queryString = this.queryString
          .select({ score: { $meta: "textScore" } })
          .sort({ score: { $meta: "textScore" } });
      }
    }
    return this;
  }

  geoSearch() {
    if (this.query.geo) {
      const [lat, lng] = this.query.geo.split(",");
      console.log(lng, lat);

      this.queryString = this.queryString.find({
        location: mongoose.trusted({
          $near: {
            $geometry: {
              type: "Point",
              coordinates: [lng, lat],
            },
            $maxDistance: 200000,
          },
        }),
      });

      // console.log({
      //   ...this.geo_search_query.q,
      //   ...this.geo_search_query.geo,
      // });
    }
    return this;
  }

  sort() {
    // console.log(this.query);
    if (this.query.sort) {
      this.queryString = this.queryString.sort(
        String(this.query.sort).split(",").join(" "),
      );
    } else if (!this.query.geo) {
      this.queryString = this.queryString.sort("-_id");
    }

    return this;
  }

  select() {
    if (this.query.fields) {
      const QueryFields = this.queryString.fields.split(",").join(" ");
      this.queryString = this.queryString.select(QueryFields);
    } else {
      this.queryString = this.queryString.select("-__v");
    }

    return this;
  }

  paginate(num) {
    if (this.query) {
      const page = this.query.page || 1;
      const limit = this.query.limit || num || 10;
      const skip = Number((page - 1) * limit);

      this.queryString = this.queryString.skip(skip).limit(limit);

      return this;
    } else {
      const page = 1;
      const limit = num || 10;
      const skip = Number((page - 1) * limit);

      this.queryString = this.Model.skip(skip).limit(limit);

      return this;
    }
  }
};

module.exports = ApiFeatures;
