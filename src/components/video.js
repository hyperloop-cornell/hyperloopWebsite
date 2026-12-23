// <x-video src="mini-pod-demo.mp4" poster="subteams/mini-pod-demo.png"/>: silent loop that plays while on screen
export default ({ src, poster, class: cls = "" }, _slot, { images }) =>
  `<video data-autoplay src="/video/${src}" poster="${images.get(poster).variants.at(-1).url}" preload="none" muted loop playsinline class="${cls}"></video>`;
