/* Page index side nav (PC): slides in once the page's first section
 * heading reaches the upper part of the viewport, stays while the page
 * content scrolls, and slides out when the footer approaches.
 * Each nav opts in with data-side-nav and names its trigger heading
 * with data-side-nav-trigger. */
(function () {
  "use strict";
  var ticking = false;
  var fabOut = false;
  var lastVarHeight = null;
  var lastNavHeightKey = "";
  var lastHeightCheck = 0;

  function update() {
    ticking = false;
    var footer = document.querySelector("footer");
    if (!footer) return;
    var footerNear = footer.getBoundingClientRect().top < window.innerHeight;
    var anyShown = false;
    document.querySelectorAll("[data-side-nav]").forEach(function (nav) {
      if (nav.tagName === "DETAILS" && !nav.open) nav.open = true;
      var selector = nav.getAttribute("data-side-nav-trigger");
      var target = selector ? document.querySelector(selector) : null;
      if (!target) return;
      var passed = target.getBoundingClientRect().top < window.innerHeight * 0.55;
      var shown = passed && !footerNear;
      if (shown) {
        anyShown = true;
        if (window.innerWidth < 1200) {
          var heightKey = nav.id + "@" + window.innerWidth;
          var now = performance.now();
          if (heightKey !== lastNavHeightKey || now - lastHeightCheck > 1000) {
            lastNavHeightKey = heightKey;
            lastHeightCheck = now;
            var navHeight = nav.offsetHeight;
            if (navHeight !== lastVarHeight) {
              lastVarHeight = navHeight;
              document.body.style.setProperty("--bottom-nav-height", navHeight + "px");
            }
            if (!fabOut && navHeight > 132) fabOut = true;
            if (fabOut && navHeight < 100) fabOut = false;
          }
        }
      }
      nav.classList.toggle("is-shown", shown);
      var current = null;
      nav.querySelectorAll('a[href^="#"]').forEach(function (link) {
        var section = document.querySelector(link.getAttribute("href"));
        if (section && section.getBoundingClientRect().top < window.innerHeight * 0.4) current = link;
      });
      nav.querySelectorAll('a[href^="#"]').forEach(function (link) {
        var isCurrent = link === current;
        link.classList.toggle("is-current", isCurrent);
        if (isCurrent) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    });
    if (document.querySelector("[data-side-nav]")) document.body.classList.add("has-side-nav");
    document.body.classList.toggle("side-nav-shown", anyShown);
    document.body.classList.toggle("side-nav-fab-out", anyShown && fabOut);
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
