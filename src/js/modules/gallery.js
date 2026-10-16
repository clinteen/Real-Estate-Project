const img_bg = document.querySelector("#img_bg");

export const galleryOptions = (action, count_btn, gallery_img) => {
  const img_lists = document.querySelectorAll(".img_lists");
  const total = img_lists.length;

  if (action === "next") {
    count_btn = (count_btn + 1) % total;
  } else if (action === "prev") {
    count_btn = (count_btn - 1 + total) % total;
    console.log(count_btn);
  }

  const next_img = img_lists[count_btn];

  // img_bg.scrollTo({ left, behavior: "smooth" });

  gallery_img.src = next_img.src;

  img_lists.forEach((el) => {
    el.classList.remove("border-4", "border-blue-600");
  });

  next_img.classList.add("border-4", "border-blue-600");

  const viewStart = img_bg.scrollLeft;
  const viewEnd = viewStart + img_bg.clientWidth;
  const thumbStart = next_img.offsetLeft;
  const thumbEnd = thumbStart + next_img.offsetWidth;
  console.log(thumbEnd + 10 - img_bg.clientWidth);

  if (thumbStart < viewStart) {
    img_bg.scrollTo({ left: thumbStart, behavior: "smooth" });
  } else if (thumbEnd > viewEnd) {
    img_bg.scrollTo({
      left: thumbEnd + 20 - img_bg.clientWidth,
      behavior: "smooth",
    });
  }

  return count_btn;
};
