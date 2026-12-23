// Photo slideshow: click or tap the photo for the next one; arrows, bars, swipe and arrow keys also work.
document.querySelectorAll("[data-slideshow]").forEach(root => {
  const slides = [...root.querySelectorAll(".mslides-slide")];
  const captions = root.querySelectorAll(".mslides-cap");
  const bars = root.querySelectorAll(".mslides-dot");
  const stage = root.querySelector(".mslides-stage");
  const count = slides.length;
  let current = 0;

  // Only the first photo is in the markup's src. The rest download once they can be reached.
  const load = i => {
    const img = slides[(i + count) % count].querySelector("img[data-src]");
    if (!img) return;
    if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
    delete img.dataset.src;
  };
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    load(1);
    load(-1);
  }, { rootMargin: "200px" });
  near.observe(root);

  function show(i) {
    current = (i + count) % count;
    slides.forEach((_, k) => load(k));
    slides.forEach((slide, k) => {
      slide.classList.toggle("is-active", k === current);
      captions[k].classList.toggle("is-active", k === current);
      if (k === current) {
        slide.removeAttribute("aria-hidden");
        bars[k].setAttribute("aria-current", "true");
      } else {
        slide.setAttribute("aria-hidden", "true");
        bars[k].removeAttribute("aria-current");
      }
    });
    root.querySelector("[data-slide-num]").textContent = String(current + 1).padStart(2, "0");
    root.querySelector(".mslides-live").textContent = `Photo ${current + 1} of ${count}: ${captions[current].textContent}`;
  }

  root.querySelector("[data-slide-prev]").addEventListener("click", () => show(current - 1));
  root.querySelector("[data-slide-next]").addEventListener("click", () => show(current + 1));
  bars.forEach((bar, i) => bar.addEventListener("click", e => { e.stopPropagation(); show(i); }));
  root.addEventListener("keydown", e => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    show(current + (e.key === "ArrowRight" ? 1 : -1));
  });

  let startX = null;
  let swiped = false;
  stage.addEventListener("pointerdown", e => { startX = e.clientX; swiped = false; });
  stage.addEventListener("pointercancel", () => { startX = null; });
  stage.addEventListener("pointerup", e => {
    if (startX === null) return;
    const distance = e.clientX - startX;
    startX = null;
    if (Math.abs(distance) <= 40) return;
    swiped = true;
    show(current + (distance < 0 ? 1 : -1));
  });
  stage.addEventListener("click", () => {
    if (swiped) swiped = false;
    else show(current + 1);
  });
});
