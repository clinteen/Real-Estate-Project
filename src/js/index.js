import api from "./utils/api";
import { login, signUp } from "./modules/signup";
import { createListing } from "./modules/listings";
import { showDropdown, removeDropdown, addValue } from "./modules/showDropdown";
import { searchProperty } from "./modules/searchProperty";
import { galleryOptions } from "./modules/gallery";
import { createInquiry, inquiriesAction } from "./modules/inquiry";
import { updateMe } from "./modules/updateMe";
import { displayMap } from "./modules/map";
import { likeAction } from "./modules/likeProperty";

const publicPages = ["/login", "/sign-up"];

const body = document.querySelector("body");
const loginForm = document.getElementById("loginForm");
const signUpForm = document.querySelector("#signUpForm");
const accountBtn = document.querySelector(".account_btn");
const create_listing_form = document.querySelector("#create_listing_form");
const propertyType_btn = document.querySelector("#propertyType_btn");
const listingType_btn = document.querySelector("#listingType_btn");
const location_btn = document.querySelector("#location_btn");
const bedrooms_btn = document.querySelector("#bedrooms_btn");
const bathrooms_btn = document.querySelector("#bathrooms_btn");
const min_price_btn = document.querySelector("#min_price_btn");
const max_price_btn = document.querySelector("#max_price_btn");
const pType_dropdown = document.querySelector("#pType_dropdown");
const lType_dropdown = document.querySelector("#lType_dropdown");
const beds_dropdown = document.querySelector("#beds_dropdown");
const baths_dropdown = document.querySelector("#baths_dropdown");
const min_dropdown = document.querySelector("#min_dropdown");
const max_dropdown = document.querySelector("#max_dropdown");
const backdrop = document.querySelector("#backdrop");
const search_btn = document.querySelector("#search_btn");
const photo_input = document.querySelector("#photo_input");
const user_photo = document.querySelector("#user_photo");
const save_photo_btn = document.querySelector("#save_photo_btn");
const editProfile = document.querySelector("#editProfile");
const saveChanges = document.querySelector("#saveChanges");
const searchPropertyFilter = document.querySelector("#searchPropertyFilter");
const acceptInquiries_btns = document.querySelectorAll(".acceptInquiries");
const rejectInquiries_btns = document.querySelectorAll(".rejectInquiries");
const mapEl = document.querySelector("#mapEl");
const like_btns = document.querySelectorAll(".like_btns");
const expand_overflow = document.querySelector("#expand_overflow");
const overflow_property = document.querySelector("#overflow_property");
const filters = document.querySelector("#filters");
const filter_btn = document.querySelector("#filter_btn");
const menu_content = document.querySelector("#menu_content");
const close_menu_content = document.querySelector("#close_menu_content");
const hamburger_menu = document.querySelector("#hamburger_menu");
const inquiries = document.querySelectorAll(".inquiries");
const clear_btn = document.querySelector("#clear_btn");

const prop_value = document.querySelector("#prop_value");
const list_value = document.querySelector("#list_value");
const bed_value = document.querySelector("#bed_value");
const bath_value = document.querySelector("#bath_value");
const min_price_value = document.querySelector("#min_price_value");
const max_price_value = document.querySelector("#max_price_value");
const prop_items = document.querySelectorAll(".prop_items");
const list_items = document.querySelectorAll(".list_items");
const bed_items = document.querySelectorAll(".bed_items");
const bath_items = document.querySelectorAll(".bath_items");
const min_price_items = document.querySelectorAll(".min_price_items");
const max_price_items = document.querySelectorAll(".max_price_items");

const property_imgs = document.querySelectorAll(".property_imgs");
const gallery_container = document.querySelector("#gallery_container");
const gallery_img = document.querySelector("#gallery_img");
const close_btn = document.querySelector("#close_btn");
const prev_btn = document.querySelector("#prev_btn");
const next_btn = document.querySelector("#next_btn");
const img_bg = document.querySelector("#img_bg");
const accountNavLinks = document.querySelectorAll(".accountNavLinks");

const submit_inquiry_btn = document.querySelector("#submit_inquiry_btn");

console.log("File Loaded");

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const login_btn = loginForm.querySelector("button");

    login_btn.textContent = "Logging In...";
    login_btn.classList.add(
      "pointer-events-none",
      "opacity-50",
      "cursor-not-allowed",
    );

    console.log("route Hit!!");

    const email = document.querySelector("#email").value;
    const password = document.querySelector("#password").value;

    const res = await login(email, password);

    if (res === "Failed" || res === "success") {
      login_btn.textContent = "Log In";
      login_btn.classList.remove(
        "pointer-events-none",
        "opacity-50",
        "cursor-not-allowed",
      );
    }
  });
}

if (signUpForm) {
  signUpForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const signUpBtn = signUpForm.querySelector("button");

    signUpBtn.textContent = "Signing In...";
    signUpBtn.classList.add(
      "pointer-events-none",
      "opacity-50",
      "cursor-not-allowed",
    );

    const name = document.querySelector("#name").value;
    const email = document.querySelector("#email").value;
    const password = document.querySelector("#password").value;
    const confirmPassword = document.querySelector("#confirmPassword").value;

    const data = { name, email, password, confirmPassword };

    const res = await signUp(data);

    if (
      res === "Failed" ||
      res === "success" ||
      res === "error" ||
      res === "Error"
    ) {
      signUpBtn.textContent = "Sign Up!";
      signUpBtn.classList.remove(
        "pointer-events-none",
        "opacity-50",
        "cursor-not-allowed",
      );
    }
  });
}

if (create_listing_form) {
  create_listing_form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const submit_btn = create_listing_form.querySelector("#submit_btn");

    const form = new FormData();

    const images = document.querySelector("#images");
    const videos = document.querySelector("#videos");
    const lat = document.querySelector("#lat");
    const lng = document.querySelector("#lng");
    const location = {
      type: "Point",
      coordinates: [Number(lng.value), Number(lat.value)],
    };
    const amenities_list = document.querySelectorAll(".amenities");

    const amenities = Array.from(amenities_list)
      .filter((el) => el.checked)
      .map((el) => el.id);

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
    form.append("amenities", JSON.stringify(amenities));

    for (let i = 0; i < images.files.length; i++) {
      form.append("images", images.files[i]);
    }

    for (let i = 0; i < videos.files.length; i++) {
      form.append("videos", videos.files[i]);
    }

    if (submit_btn.innerHTML === "Create Listing") {
      submit_btn.textContent = "Creating Listing...";
      submit_btn.classList.add(
        "pointer-events-none",
        "opacity-50",
        "cursor-not-allowed",
      );

      const res = await createListing(form, "POST");

      if (res === "Failed") {
        submit_btn.textContent = "Create Listing";
        submit_btn.classList.remove(
          "pointer-events-none",
          "opacity-50",
          "cursor-not-allowed",
        );
      }
    } else if (submit_btn.innerHTML === "Save Changes") {
      const propertyId = submit_btn.dataset.propertyId;

      submit_btn.textContent = "Updating...";
      submit_btn.classList.add(
        "pointer-events-none",
        "opacity-50",
        "cursor-not-allowed",
      );

      const res = await createListing(form, "PATCH", propertyId);

      if (res === "Failed") {
        submit_btn.textContent = "Save Changes";
        submit_btn.classList.remove(
          "pointer-events-none",
          "opacity-50",
          "cursor-not-allowed",
        );
      }
    }
  });
}

if (propertyType_btn) {
  propertyType_btn.addEventListener("click", () => {
    showDropdown(pType_dropdown);

    const svg = propertyType_btn.querySelector(".svgs");

    svg.classList.toggle("rotate-180");
  });

  listingType_btn.addEventListener("click", () => {
    showDropdown(lType_dropdown);

    const svg = listingType_btn.querySelector(".svgs");

    svg.classList.toggle("rotate-180");
  });

  location_btn.addEventListener("click", () => {
    removeDropdown();
  });

  bedrooms_btn.addEventListener("click", () => {
    showDropdown(beds_dropdown);

    const svg = bedrooms_btn.querySelector(".svgs");

    svg.classList.toggle("rotate-180");
  });

  bathrooms_btn.addEventListener("click", () => {
    showDropdown(baths_dropdown);

    const svg = bathrooms_btn.querySelector(".svgs");

    svg.classList.toggle("rotate-180");
  });

  min_price_btn.addEventListener("click", () => {
    showDropdown(min_dropdown);

    const svg = min_price_btn.querySelector(".svgs");

    svg.classList.toggle("rotate-180");
  });

  max_price_btn.addEventListener("click", () => {
    showDropdown(max_dropdown);

    const svg = max_price_btn.querySelector(".svgs");

    svg.classList.toggle("rotate-180");
  });

  prop_items.forEach((el) => {
    el.addEventListener("click", () => {
      addValue(el, prop_value, pType_dropdown);
    });
  });

  list_items.forEach((el) => {
    el.addEventListener("click", () => {
      addValue(el, list_value, lType_dropdown);
    });
  });

  bed_items.forEach((el) => {
    el.addEventListener("click", () => {
      addValue(el, bed_value, beds_dropdown);
    });
  });

  bath_items.forEach((el) => {
    el.addEventListener("click", () => {
      addValue(el, bath_value, baths_dropdown);
    });
  });

  min_price_items.forEach((el) => {
    el.addEventListener("click", (e) => {
      e.stopPropagation();

      addValue(el, min_price_value, min_dropdown);
    });
  });

  max_price_items.forEach((el) => {
    el.addEventListener("click", (e) => {
      e.stopPropagation();

      addValue(el, max_price_value, max_dropdown);
    });
  });
}

if (backdrop) {
  backdrop.addEventListener("click", () => {
    removeDropdown();

    if (!menu_content.classList.contains("translate-x-full")) {
      menu_content.classList.add("translate-x-full");
    }
  });
}

if (search_btn) {
  search_btn.addEventListener("click", async () => {
    await searchProperty();
  });
}

if (searchPropertyFilter) {
  searchPropertyFilter.addEventListener("click", async () => {
    await searchProperty();
  });
}

if (property_imgs.length > 0) {
  let img_count = 0;

  property_imgs.forEach((item, i) => {
    const img = document.createElement("img");
    img.src = item.src;
    img.className =
      "min-w-30 h-20 object-cover rounded-lg img_lists hover:cursor-pointer";

    img_bg.appendChild(img);
  });

  property_imgs.forEach((el, i) => {
    el.addEventListener("click", () => {
      img_count = i;
      console.log(img_count);

      gallery_container.classList.remove("hidden");
      gallery_container.classList.add("flex");

      gallery_img.src = el.src;

      const img_lists = document.querySelectorAll(".img_lists");

      img_lists[i].className =
        img_lists[i].className + " border-4 border-blue-600";

      body.classList.add("overflow-hidden");

      img_lists.forEach((el, i) => {
        el.addEventListener("click", () => {
          console.log("clicked");
          img_count = galleryOptions("null", i, gallery_img);
        });
      });
    });
  });

  close_btn.addEventListener("click", () => {
    gallery_container.classList.remove("flex");
    gallery_container.classList.add("hidden");

    const img_lists = document.querySelectorAll(".img_lists");
    img_lists.forEach((el) => {
      el.classList.remove("border-4", "border-blue-600");
    });

    gallery_img.src = "";

    body.classList.remove("overflow-hidden");
  });

  next_btn.addEventListener("click", () => {
    img_count = galleryOptions("next", img_count, gallery_img);
  });

  prev_btn.addEventListener("click", () => {
    img_count = galleryOptions("prev", img_count, gallery_img);
  });

  gallery_container.addEventListener("click", (e) => {
    if (e.target === e.currentTarget) {
      gallery_container.classList.remove("flex");
      gallery_container.classList.add("hidden");
    }
  });
}

if (submit_inquiry_btn) {
  submit_inquiry_btn.addEventListener("click", async (e) => {
    e.preventDefault();

    const agent = submit_inquiry_btn.dataset.agentId;
    const property = submit_inquiry_btn.dataset.propertyId;
    const email = document.querySelector("#email").value;
    const message = document.querySelector("#message").value;
    const visitDate = document.querySelector("#visitDate").value;

    const data = { agent, property, email, message, visitDate };

    submit_inquiry_btn.textContent = "Submitting...";
    submit_inquiry_btn.classList.add(
      "pointer-events-none",
      "opacity-50",
      "cursor-not-allowed",
    );

    const res = await createInquiry(data);

    if (res === "Failed" || res === "error") {
      submit_inquiry_btn.textContent = "Schedule Tour";
      submit_inquiry_btn.classList.remove(
        "pointer-events-none",
        "opacity-50",
        "cursor-not-allowed",
      );
    }
  });
}

if (photo_input) {
  photo_input.addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;

    user_photo.src = URL.createObjectURL(file);

    save_photo_btn.classList.remove("hidden");
  });

  save_photo_btn.addEventListener("click", async () => {
    const form = new FormData();

    form.append("photo", photo_input.files[0]);

    save_photo_btn.classList.add("hidden");

    await updateMe(form);
  });

  editProfile.addEventListener("click", async (e) => {
    e.preventDefault();

    const email = document.querySelector("#email");
    const name = document.querySelector("#name");

    email.removeAttribute("disabled");
    name.removeAttribute("disabled");

    email.classList.add("border-2");
    name.classList.add("border-2");

    editProfile.classList.add("hidden");
    saveChanges.classList.remove("hidden");
  });

  saveChanges.addEventListener("click", async (e) => {
    e.preventDefault();

    const email = document.querySelector("#email");
    const name = document.querySelector("#name");

    const data = { name: name.value, email: email.value };

    email.setAttribute("disabled", "true");
    name.setAttribute("disabled", "true");

    email.classList.remove("border-2");
    name.classList.remove("border-2");

    saveChanges.classList.add("hidden");
    editProfile.classList.remove("hidden");

    await updateMe(data);
  });
}

if (acceptInquiries_btns.length > 0) {
  acceptInquiries_btns.forEach((el) => {
    el.addEventListener("click", async () => {
      const inquiryId = el.dataset.inquiryId;
      const data = { status: "Accepted" };

      await inquiriesAction("Accepted", data, inquiryId);
    });
  });

  rejectInquiries_btns.forEach((el) => {
    el.addEventListener("click", async () => {
      const inquiryId = el.dataset.inquiryId;
      const data = { status: "Rejected" };

      await inquiriesAction("Rejected", data, inquiryId);
    });
  });
}

if (mapEl) {
  console.log("Before display");
  displayMap();
  console.log("After display");
}

if (like_btns.length > 0) {
  like_btns.forEach((el) => {
    el.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();

      const liked = el.querySelector(".liked");
      const propertyId = el.dataset.propertyId;

      const data = { property: propertyId };

      const action = liked.classList.contains("hidden") ? "like" : "unlike";

      const res = await likeAction(action, data);

      if (res === "success") {
        liked.classList.toggle("hidden");
      }
    });
  });
}

if (expand_overflow) {
  expand_overflow.addEventListener("click", () => {
    const bathroomsDiv = document.querySelector("#bathroomsDiv");
    const locationDIv = document.querySelector("#locationDiv");
    const priceRangeDiv = document.querySelector("#priceRangeDiv");

    if (expand_overflow.innerHTML === "Hide Filters") {
      expand_overflow.innerHTML = "More Filters";
    } else {
      expand_overflow.innerHTML = "Hide Filters";
    }

    // overflow_property.classList.toggle("overflow-hidden");
    overflow_property.classList.toggle("h-58");
    overflow_property.classList.toggle("h-[466.281px]");

    bathroomsDiv.classList.toggle("max-[800px]:hidden");
    locationDIv.classList.toggle("max-[800px]:hidden");
    priceRangeDiv.classList.toggle("max-[800px]:hidden");
  });
}

if (filter_btn) {
  filter_btn.addEventListener("click", () => {
    if (filters.classList.contains("max-[1045px]:translate-y-[-150%]")) {
      filters.classList.remove("max-[1045px]:translate-y-[-150%]");
      filters.classList.add("max-[1045px]:translate-y-[10%]");
    } else {
      filters.classList.add("max-[1045px]:translate-y-[-150%]");
      filters.classList.remove("max-[1045px]:translate-y-[10%]");
    }
  });
}

if (hamburger_menu) {
  console.log("hamburger menu");
  hamburger_menu.addEventListener("click", () => {
    menu_content.classList.remove("translate-x-full");

    backdrop.classList.remove("hidden");
    backdrop.classList.replace("z-2", "z-102");
    backdrop.classList.add("block", "bg-[#000000c0]");
  });

  close_menu_content.addEventListener("click", () => {
    menu_content.classList.add("translate-x-full");

    backdrop.classList.add("hidden");
    backdrop.classList.replace("z-102", "z-2");
    backdrop.classList.remove("block", "bg-[#000000c0]");
  });
}

if (inquiries.length > 0) {
  inquiries.forEach((el) => {
    el.addEventListener("click", () => {
      const text_name = el.querySelector(".text_name");
      const text_email = el.querySelector(".text_email");
      const text_message = el.querySelector(".text_message");
      const p = el.querySelector("p");

      p.classList.toggle("min-[500px]:line-clamp-1");
      el.classList.toggle("max-h-fit");

      text_name.classList.toggle("line-clamp-1");
      text_email.classList.toggle("line-clamp-1");
      text_message.classList.toggle("justify-self-center");
    });
  });
}

if (accountNavLinks.length > 0) {
  accountNavLinks.forEach((el) => {
    el.addEventListener("click", () => {
      for (let i = 0; i < accountNavLinks.length; i++) {
        accountNavLinks[i].classList.remove("bg-indigo-400");
      }

      el.classList.add("bg-indigo-400");
    });
  });
}

if (clear_btn) {
  clear_btn.addEventListener("click", () => {
    prop_value.innerHTML = "Any";
    list_value.innerHTML = "Any";
    bed_value.innerHTML = "Any";
    bath_value.innerHTML = "Any";
    min_price_value.innerHTML = "Min Price";
    max_price_value.innerHTML = "Max Price";
  });
}
