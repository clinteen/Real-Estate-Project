import api from "../utils/api";

export const likeAction = async (action, data) => {
  try {
    let res;
    if (action === "like") {
      res = await api.patch("/users/likeProperty", data);
    } else if (action === "unlike") {
      res = await api.patch("/users/unlikeProperty", data);
    } else {
      return false;
    }

    if (res.data.status === "success") {
      console.log("Property saved!");
      return true;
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
