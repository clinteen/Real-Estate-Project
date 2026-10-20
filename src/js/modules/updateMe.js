import api from "../utils/api";

export const updateMe = async (data) => {
  try {
    const res = await api.patch("/users/updateMe", data);

    if (res.data.status === "success") {
      console.log("Data Updated Successfully!");
    }
  } catch (err) {
    console.log(err.response.data.message);
  }
};
