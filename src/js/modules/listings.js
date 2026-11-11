import api from "../utils/api";
import { showAlert } from "./showAlert";

export const createListing = async (data, method, propertyId) => {
  let res;
  try {
    if (method === "POST") {
      res = await api.post("/properties", data);
    } else if (method === "PATCH") {
      res = await api.patch(`/properties/${propertyId}`, data);
    }

    if (res.data.status === "success") {
      console.log("Property created successfully");
      showAlert("success", "Property created Successfully.");
      window.setTimeout(
        () => location.assign("/account/agents/view-all-listings"),
        1000,
      );
      return res.data.status;
    }
  } catch (err) {
    console.log(err.response.data.message);
    const message = err.response.data.message;
    showAlert("error", message);
    return err.response.data.status;
  }
};
