/* Support page index side nav (PC): slides in when the intro heading
 * reaches the upper part of the viewport, slides out above it. */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", function () {
    var nav = document.querySelector(".support-index");
    var target = document.querySelector("#support-intro-title");
    if (!nav || !target) return;
    if (!("IntersectionObserver" in window)) {
      nav.classList.add("is-shown");
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        nav.classList.toggle("is-shown", entry.isIntersecting);
      });
    }, { rootMargin: "0px 0px -55% 0px", threshold: 0 });
    observer.observe(target);
  });
})();
