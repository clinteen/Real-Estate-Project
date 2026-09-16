import api from "./utils/api";
import { login } from "./modules/signup";
import { createListing } from "./modules/listings";

const publicPages = ["/login", "/sign-up"];

// if (!publicPages.includes(window.location.pathname)) {
//   api
//     .get("/users/me")
//     .then((res) => {
//       console.log("Still logged in: ", res);

//       if (res.config._retry) {
//         if (!sessionStorage.getItem("reloadedRefreshToken")) {
//           sessionStorage.setItem("reloadedRefreshToken", "true");
//           window.location.reload();
//         }
//       } else {
//         console.log("Removing refreshToken");
//         sessionStorage.removeItem("reloadedRefreshToken");
//       }
//     })
//     .catch((err) => {
//       console.log("Not Logged In");
//       // window.location.href = "/login";
//     });
// }

// if (!publicPages.includes(window.location.pathname)) {
//   api
//     .get("/users/me")
//     .then((res) => {
//       console.log("Still logged in: ", res.data.data);
//     })
//     .catch(() => {
//       console.log("Not Logged In");
//       window.location.href = "/login";
//     });
// }

const loginForm = document.getElementById("loginForm");
const accountBtn = document.querySelector(".account_btn");
const create_listing_form = document.querySelector("#create_listing_form");

console.log("File Loaded");

if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    console.log("route Hit!!");

    const email = document.querySelector("#email").value;
    const password = document.querySelector("#password").value;

    login(email, password);
  });
}

if (create_listing_form) {
  create_listing_form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const form = new FormData();

    const images = document.querySelector("#images");
    const videos = document.querySelector("#videos");
    const lat = document.querySelector("#lat");
    const lng = document.querySelector("#lng");
    const location = {
      coordinates: [Number(lng.value), Number(lat.value)],
    };

    form.append("title", document.querySelector("#title").value);
    console.log(document.querySelector("#title"));
    form.append("description", document.querySelector("#description").value);
    form.append("propertyType", document.querySelector("#propertyType").value);
    form.append("ListingType", document.querySelector("#ListingType").value);
    form.append("price", document.querySelector("#price").value);
    form.append(
      "paymentDuration",
      document.querySelector("#paymentDuration").value,
    );
    form.append("address", document.querySelector("#address").value);
    form.append("state", document.querySelector("#state").value);
    form.append("city", document.querySelector("#city").value);
    form.append("location", JSON.stringify(location));
    form.append("bedrooms", document.querySelector("#bedrooms").value);
    form.append("bathrooms", document.querySelector("#bathrooms").value);
    form.append("yearBuilt", document.querySelector("#yearBuilt").value);
    form.append("status", document.querySelector("#status").value);

    for (let i = 0; i < images.files.length; i++) {
      form.append("images", images.files[i]);
    }

    for (let i = 0; i < videos.files.length; i++) {
      form.append("videos", videos.files[i]);
    }

    await createListing(form);
  });
}

// leticia19@yahoo.com
// testpassword123
