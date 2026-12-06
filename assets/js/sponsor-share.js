/* Sponsor share panel: copy the sponsorship link. */
(function () {
  "use strict";
  var button = document.querySelector(".sponsor-share-copy");
  if (!button) return;
  var url = "https://mizukioyama.github.io/yurayura/support.html#sponsor";
  var label = button.textContent;
  button.addEventListener("click", function () {
    var done = function () {
      button.textContent = "コピーしました";
      window.setTimeout(function () { button.textContent = label; }, 2000);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, done);
    } else {
      var area = document.createElement("textarea");
      area.value = url;
      document.body.appendChild(area);
      area.select();
      try { document.execCommand("copy"); } catch (error) { /* noop */ }
      area.remove();
      done();
    }
  });
})();
