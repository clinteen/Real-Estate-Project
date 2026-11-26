import axios from "axios";
import { showAlert } from "./showAlert";

export const login = async (email, password) => {
  let res;
  try {
    res = await axios({
      method: "POST",
      url: "/api/v1/auth/login",
      data: { email, password },
      withCredentials: true,
    });

    if (res.data.status === "success") {
      console.log("Logged In successfully");
      showAlert("success", "Logged In Successfully");
      window.setTimeout(() => location.assign("/"), 1000);
      return res.data.status;
    }
  } catch (err) {
    // console.log(err);
    console.log(err.response.data.message);
    const message = err.response.data.message;
    showAlert("error", message);
    return err.response.data.status;
  }
};

export const signUp = async (data) => {
  let res;

  try {
    res = await axios({
      method: "POST",
      url: "/api/v1/auth/sign-up",
      data,
      withCredentials: true,
    });

    if (res.data.status === "success") {
      const message = "Please check your email to verify your mail";
      window.setTimeout(
        () => location.assign(`/verify-email/${data.email}`),
        1000,
      );
      showAlert("success", message);
      return res.data.status;
    }
  } catch (err) {
    const message = err.response.data.message;

    showAlert("error", message);
    return err.response.data.status;
  }
};
