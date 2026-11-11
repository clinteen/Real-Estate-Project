import api from "../utils/api";
import { showAlert } from "./showAlert";

export const updateMe = async (data) => {
  let res;
  try {
    res = await api.patch("/users/updateMe", data);

    if (res.data.status === "success") {
      console.log("Data Updated Successfully!");
      showAlert("success", "Data Updated Successfully");
      window.setTimeout(() => location.reload(), 1000);
      return res.data.status;
    }
  } catch (err) {
    console.log(err.response.data.message);
    const message = err.response.data.message;
    showAlert("error", message);
    return err.response.data.status;
  }
};
