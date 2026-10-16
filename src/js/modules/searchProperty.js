import api from "../utils/api";

export const searchProperty = async (queries) => {
  try {
    const res = await api.get(`/properties?${queries}`);
    console.log(res.data);

    if (res.data.status === "success") {
      console.log("Search successfully reached!!!");
      location.assign(`/properties?${queries}`);
    }
  } catch (err) {
    console.log(err.response.data.message);
  }
};
