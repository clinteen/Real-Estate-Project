import api from "../utils/api";

export const createListing = async (data, method, propertyId) => {
  try {
    let res;

    if (method === "POST") {
      res = await api.post("/properties", data);
    } else if (method === "PATCH") {
      res = await api.patch(`/properties/${propertyId}`, data);
    }

    if (res.data.status === "success") {
      console.log("Property created successfully");
    }
  } catch (err) {
    console.log(err.response.data.message);
  }
};
