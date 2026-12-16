/* Days left until the application deadline. Elements carry
   data-deadline-countdown="2027-01-15T20:00:00+09:00". */
(function () {
  "use strict";
  function render() {
    document.querySelectorAll("[data-deadline-countdown]").forEach(function (el) {
      var deadline = new Date(el.getAttribute("data-deadline-countdown"));
      var diff = deadline.getTime() - Date.now();
      if (diff <= 0) {
        el.textContent = "申込受付は終了しました";
        return;
      }
      var days = Math.ceil(diff / 86400000);
      el.textContent = "申込締切まであと" + days + "日";
    });
  }
  document.addEventListener("DOMContentLoaded", render);
  document.addEventListener("yurayura:fragments-ready", render);
  render();
})();
