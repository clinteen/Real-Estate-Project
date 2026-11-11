const alert_div = document.querySelector("#alert_div");

let showDiv;
let hideDiv;

const hideAlert = () => {
  alert_div.classList.replace("translate-y-[30%]", "translate-y-[-150%]");
};

export const showAlert = (status, message, time = 5) => {
  clearTimeout(showDiv);
  clearTimeout(hideDiv);

  const isVisible = alert_div.classList.contains("translate-y-[30%]");

  if (isVisible) hideAlert();

  showDiv = setTimeout(
    () => {
      if (status === "error") {
        alert_div.classList.replace("bg-green-500", "bg-red-500");
      } else if (status === "success") {
        alert_div.classList.replace("bg-red-500", "bg-green-500");
      }

      alert_div.textContent = message;
      alert_div.classList.replace("translate-y-[-150%]", "translate-y-[30%]");

      hideDiv = setTimeout(hideAlert, time * 1000);
    },
    isVisible ? 300 : 0,
  );
};
