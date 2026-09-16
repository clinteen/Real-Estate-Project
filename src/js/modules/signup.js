import axios from "axios";

export const login = async (email, password) => {
  try {
    const res = await axios({
      method: "POST",
      url: "/api/v1/auth/login",
      data: { email, password },
      withCredentials: true,
    });

    if (res.data.status === "success") {
      console.log("Logged In successfully");
      window.setTimeout(() => location.assign("/"), 1000);
    }
  } catch (err) {
    // console.log(err);
    console.log(err.response.data.message);
  }
};
