import api from "../utils/api";
import { showAlert } from "./showAlert";

export const likeAction = async (action, data) => {
  let res;
  try {
    if (action === "like") {
      res = await api.patch("/users/likeProperty", data);
    } else if (action === "unlike") {
      res = await api.patch("/users/unlikeProperty", data);
    } else {
      return false;
    }

    if (res.data.status === "success") {
      const message =
        action === "like"
          ? "Property saved to Saved Properties"
          : "Property removed from Saved Properties";
      showAlert("success", message);

      return res.data.status;
    }

    return false;
  } catch (err) {
    if (err.response.data.status === "Unauthorized") {
      window.location.href = "/login";
      return false;
    }
    return false;
  }
};
