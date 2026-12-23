// Touch screens have no hover: tapping a card shows its LinkedIn button, tapping again or scrolling hides it.
const ACTIVE = "is-active";
let card = null;

const clear = () => {
  card?.classList.remove(ACTIVE);
  card = null;
};

document.addEventListener("pointerdown", e => {
  if (e.pointerType !== "touch") return;
  const tapped = e.target.closest(".person");
  if (tapped && tapped === card && !e.target.closest(".person-link")) return clear();
  if (tapped === card) return;
  clear();
  card = tapped;
  card?.classList.add(ACTIVE);
}, { passive: true });
window.addEventListener("scroll", clear, { passive: true });
window.addEventListener("resize", clear, { passive: true });
