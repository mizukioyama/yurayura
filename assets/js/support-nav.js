/* Page index side nav (PC): slides in once the page's first section
 * heading reaches the upper part of the viewport, stays while the page
 * content scrolls, and slides out when the footer approaches.
 * Each nav opts in with data-side-nav and names its trigger heading
 * with data-side-nav-trigger. */
(function () {
  "use strict";
  var ticking = false;

  function update() {
    ticking = false;
    var footer = document.querySelector("footer");
    if (!footer) return;
    var footerNear = footer.getBoundingClientRect().top < window.innerHeight;
    document.querySelectorAll("[data-side-nav]").forEach(function (nav) {
      if (nav.tagName === "DETAILS" && window.innerWidth >= 1200) nav.open = true;
      var selector = nav.getAttribute("data-side-nav-trigger");
      var target = selector ? document.querySelector(selector) : null;
      if (!target) return;
      var passed = target.getBoundingClientRect().top < window.innerHeight * 0.55;
      nav.classList.toggle("is-shown", passed && !footerNear);
    });
  }

  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
  });
})();
