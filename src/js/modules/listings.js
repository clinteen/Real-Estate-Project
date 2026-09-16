import api from "../utils/api";

export const createListing = async (data) => {
  try {
    const res = await api.post("/properties", data);

    if (res.data.status === "success") {
      console.log("Property created successfully");
    }
  } catch (err) {
    console.log(err.response.data.message);
  }
};
