/* Policy page search: finds matching sections on this page only. */
(function () {
  "use strict";
  var input = document.querySelector(".policy-search-input");
  var status = document.querySelector(".policy-search-status");
  var results = document.querySelector(".policy-search-results");
  if (!input || !status || !results) return;

  var sections = [];
  document.querySelectorAll(".policy-section").forEach(function (section) {
    var heading = section.querySelector("h2");
    if (!heading) return;
    sections.push({
      id: heading.id,
      title: heading.textContent.trim(),
      text: section.textContent.replace(/\s+/g, " ").trim()
    });
  });

  function normalize(value) {
    return value.normalize("NFKC").toLowerCase();
  }

  function snippet(text, needle) {
    var index = normalize(text).indexOf(needle);
    if (index === -1) return text.slice(0, 70) + "…";
    var start = Math.max(0, index - 25);
    var end = Math.min(text.length, index + needle.length + 45);
    return (start > 0 ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "");
  }

  input.addEventListener("input", function () {
    var needle = normalize(input.value.trim());
    results.textContent = "";
    if (!needle) {
      status.textContent = "";
      return;
    }
    var matched = sections.filter(function (section) {
      return normalize(section.title + " " + section.text).includes(needle);
    });
    status.textContent = matched.length
      ? matched.length + "件の項目が見つかりました"
      : "見つかりませんでした";
    matched.forEach(function (section) {
      var item = document.createElement("li");
      var link = document.createElement("a");
      link.href = "#" + section.id;
      var title = document.createElement("span");
      title.className = "policy-search-result-title";
      title.textContent = section.title;
      var excerpt = document.createElement("span");
      excerpt.className = "policy-search-result-text";
      excerpt.textContent = snippet(section.text, needle);
      link.appendChild(title);
      link.appendChild(excerpt);
      item.appendChild(link);
      results.appendChild(item);
    });
  });
})();
