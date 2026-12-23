/* Cornell Hyperloop landing hero ("Pod Hero"): behaviour. No dependencies.
   The reveal itself is a CSS timeline (styles/home/pod-hero.css) started by the markup's .is-playing, so it
   still plays once without JS. This script:
   1. holds that timeline until the pod is on screen and its renders have decoded, so the scan never
      sweeps over an image that is still loading (it stops waiting after READY_TIMEOUT);
   2. pauses it while the pod is scrolled out of view, and resumes where it left off;
   3. replays it on click / Enter / Space (the stage is a native <button>); the text doesn't replay;
   4. masks the glint with whichever aeroshell file the browser picked from srcset (no extra request);
   5. tilts the pod toward a mouse or pen pointer;
   6. counts the readout's percentage up with its progress bar.
   With prefers-reduced-motion the CSS shows only the final frame, so replay and tilt are off. */
(function () {
  "use strict";

  var READY_TIMEOUT = 1500; // ms to wait for the renders before playing anyway
  var VISIBLE = 0.35;       // share of the pod that must be on screen before it plays

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  function onChange(mql, fn) {
    if (mql.addEventListener) mql.addEventListener("change", fn);
    else if (mql.addListener) mql.addListener(fn); // Safari < 14
  }

  // Settles once the image is decoded or has failed. Never rejects.
  function decoded(img) {
    if (!img) return Promise.resolve();
    if (img.decode) return img.decode().catch(function () {});
    return new Promise(function (done) {
      if (img.complete) return done();
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
    });
  }

  function init(root) {
    var stage = root.querySelector(".ph-stage");
    if (!stage) return;
    var button = root.querySelector(".ph-stage-btn");
    var tilt = root.querySelector(".ph-tilt");
    var shell = root.querySelector(".ph-shell");
    var shellImg = shell && shell.querySelector("img");
    var shellReady = decoded(shellImg);

    // Readout percentage. It follows the progress bar's eased scaleX: a CSS counter fed by an animated
    // @property would be lighter, but WebKit doesn't repaint it mid-animation (it sits at 0%).
    var pct = root.querySelector(".ph-pct");
    var fill = root.querySelector(".ph-progress-fill");
    var pctRaf = 0;
    function pctFrame() {
      var m = getComputedStyle(fill).transform; // "none" or "matrix(scaleX, 0, 0, 1, 0, 0)"
      var scale = m && m !== "none" ? parseFloat(m.slice(m.indexOf("(") + 1)) : 1;
      pct.textContent = Math.round(scale * 100) + "%";
      var anim = fill.getAnimations ? fill.getAnimations()[0] : null;
      pctRaf = anim && anim.playState === "running" ? requestAnimationFrame(pctFrame) : 0;
    }
    function watchPct() { if (pct && fill && !pctRaf) pctRaf = requestAnimationFrame(pctFrame); }

    // 1 + 2. Play only while ready and on screen. Until then the timeline sits at (about) frame 0.
    var ready = false;
    var onScreen = !("IntersectionObserver" in window);
    function sync() {
      stage.classList.toggle("is-paused", !(ready && onScreen));
      watchPct();
    }
    sync();

    Promise.race([
      Promise.all([decoded(root.querySelector(".ph-solid")), shellReady]),
      new Promise(function (done) { setTimeout(done, READY_TIMEOUT); })
    ]).then(function () { ready = true; sync(); });

    if (!onScreen) {
      new IntersectionObserver(function (entries) {
        var entry = entries[entries.length - 1];
        if (entry.intersectionRatio >= VISIBLE - 0.001) onScreen = true;
        else if (!entry.isIntersecting) onScreen = false; // keep playing until fully off screen
        sync();
      }, { threshold: [0, VISIBLE] }).observe(stage);
    }

    // 3. Replay. A no-op control is worse than none, so the button is disabled under reduced motion.
    if (button) {
      button.addEventListener("click", function () {
        if (reduce.matches) return;
        stage.classList.remove("is-playing");
        void stage.offsetWidth; // flush styles so every animation restarts from 0
        stage.classList.add("is-playing");
        watchPct();
      });
      var syncButton = function () { button.disabled = reduce.matches; };
      syncButton();
      onChange(reduce, syncButton);
    }

    // 4. Glint mask. Until it's set, the CSS fallback mask keeps the glint hidden.
    shellReady.then(function () {
      if (shellImg && shellImg.naturalWidth && shellImg.currentSrc) {
        shell.style.setProperty("--ph-shell-url", 'url("' + shellImg.currentSrc + '")');
      }
    });

    // 5. Pointer tilt: writes --ph-rx / --ph-ry once per frame; the CSS transition smooths it.
    if (tilt) {
      var raf = 0, px = 0, py = 0;
      var apply = function () {
        raf = 0;
        var b = root.getBoundingClientRect();
        tilt.style.setProperty("--ph-rx", (((py - b.top) / b.height - 0.5) * -4).toFixed(2) + "deg");
        tilt.style.setProperty("--ph-ry", (((px - b.left) / b.width - 0.5) * 5).toFixed(2) + "deg");
      };
      root.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch" || reduce.matches) return;
        px = e.clientX;
        py = e.clientY;
        if (!raf) raf = requestAnimationFrame(apply);
      });
      root.addEventListener("pointerleave", function () {
        cancelAnimationFrame(raf);
        raf = 0;
        tilt.style.setProperty("--ph-rx", "0deg");
        tilt.style.setProperty("--ph-ry", "0deg");
      });
    }
  }

  function boot() { Array.prototype.forEach.call(document.querySelectorAll("[data-pod-hero]"), init); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
