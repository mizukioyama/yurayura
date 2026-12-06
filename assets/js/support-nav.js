/* Support page index side nav (PC): slides in once the intro heading
 * reaches the upper part of the viewport, stays while the page content
 * scrolls, and slides out when the footer approaches. */
(function () {
  "use strict";
  var nav = null;
  var ticking = false;

  function update() {
    ticking = false;
    if (!nav || !nav.isConnected) {
      nav = document.querySelector(".support-index");
      if (!nav) return;
    }
    var target = document.querySelector("#support-intro-title");
    var footer = document.querySelector("footer");
    if (!target || !footer) return;
    var passed = target.getBoundingClientRect().top < window.innerHeight * 0.55;
    var footerNear = footer.getBoundingClientRect().top < window.innerHeight;
    nav.classList.toggle("is-shown", passed && !footerNear);
  }

  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    nav = document.querySelector(".support-index");
    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
  });
})();
