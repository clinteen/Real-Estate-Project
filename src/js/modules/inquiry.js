import api from "../utils/api";

export const createInquiry = async (data) => {
  try {
    const res = await api.post("/inquiry", data);

    if (res.data.status === "success") {
      console.log(
        "Your inquiry has been sent to the agent! Please check your inquiries for more details",
      );
    }
  } catch (err) {
    console.log(err.response.data.message);
  }
};
