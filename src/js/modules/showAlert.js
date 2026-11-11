const alert_div = document.querySelector("#alert_div");

const hideAlert = () => {
  alert_div.classList.replace("translate-y-[30%]", "translate-y-[-150%]");
};

export const showAlert = (status, message, time = 5) => {
  if (status === "error") {
    alert_div.classList.replace("bg-green-500", "bg-red-500");
  } else if (status === "success") {
    alert_div.classList.replace("bg-red-500", "bg-green-500");
  }

  if (alert_div.textContent.length > 1) {
    window.clearTimeout(hideAlert);
  }

  alert_div.textContent = message;
  alert_div.classList.replace("translate-y-[-150%]", "translate-y-[30%]");
  window.setTimeout(hideAlert, time * 1000);
};
