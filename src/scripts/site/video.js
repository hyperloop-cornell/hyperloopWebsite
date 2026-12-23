// <video data-autoplay>: downloads and plays once it is on screen, pauses when it leaves
const videos = document.querySelectorAll("video[data-autoplay]");

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  videos.forEach(video => { video.controls = true; });
} else {
  const observer = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) target.play().catch(() => {});
    else target.pause();
  }), { rootMargin: "100px" });
  videos.forEach(video => observer.observe(video));
}
