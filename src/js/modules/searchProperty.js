import api from "../utils/api";
import { showAlert } from "./showAlert";

const prop_value = document.querySelector("#prop_value");
const list_value = document.querySelector("#list_value");
const bed_value = document.querySelector("#bed_value");
const bath_value = document.querySelector("#bath_value");
const min_price_value = document.querySelector("#min_price_value");
const max_price_value = document.querySelector("#max_price_value");

const searchRoute = async (queries) => {
  try {
    const res = await api.get(`/properties?${queries}`);
    console.log(res.data);

    if (res.data.status === "success") {
      console.log("Search successfully reached!!!");
      location.assign(`/properties?${queries}`);
    }
  } catch (err) {
    showAlert("error", err.response.data.message);
    console.log(err.response.data.message);
  }
};

export const searchProperty = async () => {
  let queries = ``;

  if (prop_value.innerHTML !== "Any") {
    queries = queries + `propertyType=${prop_value.innerHTML}`;
  }

  if (list_value.innerHTML !== "Any") {
    queries = queries + `&ListingType=${list_value.innerHTML}`;
  }

  if (bed_value.innerHTML !== "Any") {
    queries = queries + `&bedrooms[gte]=${bed_value.innerHTML}`;
  }

  if (bath_value.innerHTML !== "Any") {
    queries = queries + `&bathrooms[gte]=${bath_value.innerHTML}`;
  }

  if (min_price_value.innerHTML !== "Min Price") {
    queries =
      queries +
      `&price[gte]=${Number(min_price_value.innerHTML.replace(/,/g, ""))}`;
  }

  if (max_price_value.innerHTML !== "Max Price") {
    queries =
      queries +
      `&price[lte]=${Number(max_price_value.innerHTML.replace(/,/g, ""))}`;
  }

  console.log(queries);
  await searchRoute(queries);
};
