// One-stroke arrow that ripples on hover: line, wave, barb
const WAVE = "M0 10" + Array.from({ length: 22 }, (_, i) => ` Q${i * 6 + 3} ${i % 2 ? 15 : 5} ${i * 6 + 6} 10`).join("");

export default () =>
  `<span class="link-arrow" aria-hidden="true"><span class="la-track"><span class="la-flat"></span><span class="la-ends"></span><span class="la-wave"><svg width="144" height="16" viewBox="0 0 144 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="${WAVE}"/></svg></span></span><svg class="la-barb" width="1" height="16" viewBox="0 0 1 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"><path d="M0 10L-6 4"/></svg></span>`;
