import api from "../utils/api";
import { showAlert } from "./showAlert";

export const createInquiry = async (data) => {
  try {
    const res = await api.post("/inquiry", data);

    if (res.data.status === "success") {
      const message =
        "Your inquiry has been sent to the agent! Please check your inquiries for more details";

      showAlert("success", message);
      window.setTimeout(() => location.assign("/account/inquiries"), 1000);
      return res.data.status;
    }
  } catch (err) {
    console.log(err.response.data.message);

    const message = err.response.data.message;
    showAlert("error", message);
    return err.response.data.status;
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
      const message = "The feedback would be sent to the user";

      showAlert("success", message);
      location.reload();
    }
  } catch (err) {
    console.log(err.response.data.message);

    const message = err.response.data.message;
    showAlert("error", message);
  }
};
