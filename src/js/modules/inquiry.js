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

export const inquiriesAction = async (action, data, inquiryId) => {
  try {
    let res;
    console.log("Frontend update route hit");
    if (action === "Accepted") {
      res = await api.patch(`/inquiry/${inquiryId}`, data);
    } else if (action === "Rejected") {
      res = await api.patch(`/inquiry/${inquiryId}`, data);
    }

    if (res.data.status === "success") {
      console.log("The feedback would be sent to the user");
      location.reload();
    }
  } catch (err) {
    console.log(err.response.data.message);
  }
};
