const backdrop = document.querySelector("#backdrop");
const dropdowns = document.querySelectorAll(".dropdowns");
const svgs = document.querySelectorAll(".svgs");

export function showDropdown(dropdown_el) {
  if (dropdown_el.classList.contains("hidden")) {
    dropdowns.forEach((el) => {
      if (el.classList.contains("flex")) {
        el.classList.remove("flex");
        el.classList.add("hidden");
      }
    });

    svgs.forEach((el) => {
      if (el.classList.contains("rotate-180")) {
        el.classList.remove("rotate-180");
      }
    });

    dropdown_el.classList.remove("hidden");
    dropdown_el.classList.remove("opacity-0");

    dropdown_el.classList.add("flex");
    dropdown_el.classList.add("opacity-100");

    backdrop.classList.remove("hidden");
    backdrop.classList.add("block");
  } else {
    dropdown_el.classList.remove("flex");
    dropdown_el.classList.remove("opacity-100");

    dropdown_el.classList.add("opacity-0");
    dropdown_el.classList.add("hidden");
  }
}

export function removeDropdown() {
  backdrop.classList.remove("block");
  backdrop.classList.add("hidden");

  dropdowns.forEach((el) => {
    el.classList.remove("flex");
    el.classList.add("hidden");
  });

  svgs.forEach((el) => {
    if (el.classList.contains("rotate-180")) {
      el.classList.remove("rotate-180");
    }
  });
}

export function addValue(item, value_el, dropdown_el) {
  value_el.innerHTML = item.innerHTML;

  dropdown_el.classList.remove("flex", "block");
  dropdown_el.classList.add("hidden");

  backdrop.classList.remove("block");
  backdrop.classList.add("hidden");

  svgs.forEach((el) => {
    if (el.classList.contains("rotate-180")) {
      el.classList.remove("rotate-180");
    }
  });
}
