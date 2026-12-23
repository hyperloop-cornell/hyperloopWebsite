// <button data-yt="id" data-title="…">: a thumbnail that becomes the YouTube player when clicked
document.querySelectorAll("[data-yt]").forEach(button => {
  button.addEventListener("click", () => {
    const frame = Object.assign(document.createElement("iframe"), {
      src: `https://www.youtube.com/embed/${button.dataset.yt}?autoplay=1&rel=0`,
      title: button.dataset.title,
      allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
      allowFullscreen: true,
      referrerPolicy: "strict-origin-when-cross-origin",
    });
    button.replaceWith(frame);
    frame.focus();
  });
});
