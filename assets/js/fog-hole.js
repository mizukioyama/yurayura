(function () {
  "use strict";

  var scene = document.getElementById("fog-scene");
  var blurLayer = document.getElementById("fog-blur-layer");
  var wrapper = document.getElementById("fog-hole");
  var boundary = document.getElementById("fog-boundary");

  if (!scene || !blurLayer || !wrapper || !boundary) return;

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  var SETTINGS = {
    holdDuration: prefersReducedMotion ? 80 : 550,
    holeDuration: prefersReducedMotion ? 420 : 2600,
    holdAfterHole: prefersReducedMotion ? 0 : 300,
    fadeDuration: prefersReducedMotion ? 300 : 1400,
    removeDelay: 120,
    blurEdgeSize: 20,
    targetRadiusScale: 0.22
  };

  var startTime = performance.now();
  var lastWrite = 0;
  var lastScrollAt = 0;
  var lastScaleValue = "";
  var lastOpacityValue = "";
  // Small screens: two cheap ways to keep the intro from fighting the
  // visitor's first scroll. The hole grows over ~2.6s, so writing the
  // mask and backdrop values at 30fps instead of every frame is not
  // visible; and the first scroll fast-forwards the intro (below).
  var smallScreen = window.matchMedia("(max-width: 1199px)").matches;
  var writeInterval = smallScreen ? 33 : 0;
  var scrolling = false;
  if (smallScreen) {
    window.addEventListener("scroll", function () {
      lastScrollAt = performance.now();
      if (!scrolling) {
        scrolling = true;
        // A full-screen backdrop-filter is re-evaluated on every
        // scroll frame, and the intro overlay competes with the
        // scroll for its whole lifetime. Once the visitor scrolls,
        // drop the blur and fast-forward the intro to its fade, so
        // the overlay leaves within about a second instead of
        // staying on top of the first scroll.
        scene.classList.add("is-scrolling");
        var fadeStartAt = SETTINGS.holdDuration + SETTINGS.holeDuration + SETTINGS.holdAfterHole;
        if (!finished && performance.now() - startTime < fadeStartAt) {
          startTime = performance.now() - fadeStartAt;
        }
      }
    }, { passive: true });
  }
  var rafId = 0;
  var resizeRafId = 0;
  var maxRadius = 0;
  var finished = false;

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function easeInOutCubic(t) {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeInOutSine(t) {
    return -(Math.cos(Math.PI * t) - 1) / 2;
  }

  function getMaxRadius() {
    return Math.sqrt(
      Math.pow(window.innerWidth, 2) +
      Math.pow(window.innerHeight, 2)
    );
  }

  function updateRadius() {
    maxRadius = getMaxRadius() * SETTINGS.targetRadiusScale;
    var diameterValue = (maxRadius * 2).toFixed(2) + "px";
    boundary.style.width = diameterValue;
    boundary.style.height = diameterValue;
  }

  function finish() {
    if (finished) return;
    finished = true;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    blurLayer.classList.add("is-hidden");
    wrapper.classList.add("is-hidden");
    boundary.classList.add("is-hidden");
    scene.classList.add("is-hidden");

    window.setTimeout(function () {
      if (scene && scene.parentNode) scene.remove();
    }, SETTINGS.removeDelay);
  }

  function render(now) {
    if (document.hidden) {
      rafId = requestAnimationFrame(render);
      return;
    }

    if (writeInterval && now - lastWrite < writeInterval) {
      rafId = requestAnimationFrame(render);
      return;
    }
    lastWrite = now;

    var elapsed = now - startTime;
    var holeStart = SETTINGS.holdDuration;
    var holeEnd = holeStart + SETTINGS.holeDuration;
    var fadeStart = holeEnd + SETTINGS.holdAfterHole;
    var fadeEnd = fadeStart + SETTINGS.fadeDuration;

    var holeProgress = 0;
    if (elapsed > holeStart) {
      holeProgress = clamp(
        (elapsed - holeStart) / SETTINGS.holeDuration,
        0,
        1
      );
      holeProgress = easeInOutCubic(holeProgress);
    }

    var fadeProgress = 0;
    if (elapsed > fadeStart) {
      fadeProgress = clamp(
        (elapsed - fadeStart) / SETTINGS.fadeDuration,
        0,
        1
      );
      fadeProgress = easeInOutSine(fadeProgress);
    }

    var blurRadius = maxRadius * holeProgress;
    var opacity = 1 - fadeProgress;
    var radiusValue = blurRadius.toFixed(2) + "px";

    // Skip writes whose value did not change: during the hold and
    // the fade the hole size is constant, and re-writing it would
    // re-raster the full-screen mask for nothing.
    var scaleValue = holeProgress.toFixed(4);
    if (scaleValue !== lastScaleValue) {
      lastScaleValue = scaleValue;
      boundary.style.setProperty("--boundary-scale", scaleValue);
      blurLayer.style.setProperty("--hole-size", radiusValue);
      blurLayer.style.setProperty("--edge-size", SETTINGS.blurEdgeSize + "px");
    }
    var opacityValue = opacity.toFixed(4);
    if (opacityValue !== lastOpacityValue) {
      lastOpacityValue = opacityValue;
      boundary.style.opacity = holeProgress > 0.025 ? opacityValue : "0";
      blurLayer.style.opacity = opacityValue;
      wrapper.style.opacity = opacityValue;
    }

    if (elapsed >= fadeEnd) {
      finish();
      return;
    }

    rafId = requestAnimationFrame(render);
  }

  updateRadius();
  window.addEventListener("resize", function () {
    if (resizeRafId) return;
    resizeRafId = requestAnimationFrame(function () {
      resizeRafId = 0;
      updateRadius();
    });
  }, { passive: true });
  rafId = requestAnimationFrame(render);

  // Hard failsafe: the animation above is time-based and ends in
  // about five seconds. If its frame loop ever stalls while the
  // page is visible (an error in a frame, a throttled timer), the
  // blur must still lift — finish unconditionally after 8s. In a
  // healthy run finish() has already run and this is a no-op.
  window.setTimeout(finish, 8000);
})();
