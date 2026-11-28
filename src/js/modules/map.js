export const displayMap = () => {
  console.log("displayMap function called");
  const mapEl = document.querySelector("#mapEl");

  const lng = Number(mapEl.dataset.lng);
  const lat = Number(mapEl.dataset.lat);
  console.log(lng);
  if (Number.isNaN(lng) || Number.isNaN(lat)) return;

  const map = L.map(mapEl).setView([4.8242, 6.9952], 15);

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    referrerPolicy: "strict-origin-when-cross-origin",
  }).addTo(map);

  const title = document.createElement("strong");
  title.textContent = mapEl.dataset.title;

  const popup = document.createElement("div");
  popup.append(
    title,
    document.createElement("br"),
    document.createTextNode(mapEl.dataset.price),
  );

  L.marker([4.8242, 6.9952]).addTo(map).bindPopup(popup).openPopup();
};
