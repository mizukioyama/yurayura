/* Autosave: keep an in-progress form draft in this browser only.
   Usage: <form data-autosave="yurayura-sponsor-draft"> with a note element
   [data-autosave-note] near the form. Restored on revisit, cleared after
   a successful submission (form dispatches "yurayura:autosave-clear"). */
(function () {
  "use strict";
  if (window.__yurayuraFormAutosave) return;
  window.__yurayuraFormAutosave = true;

  function initForm(form) {
    var key = form.getAttribute("data-autosave");
    if (!key || form.__autosaveReady) return;
    form.__autosaveReady = true;
    var note = document.querySelector('[data-autosave-note="' + key + '"]');
    function fields() {
      return Array.from(form.querySelectorAll("input, textarea, select")).filter(function (el) {
        return el.name !== "website" && el.type !== "hidden";
      });
    }
    function save() {
      try {
        var data = {};
        fields().forEach(function (el) {
          if (el.type === "checkbox" || el.type === "radio") {
            if (el.checked) (data[el.name] = data[el.name] || []).push(el.value);
          } else if (el.value) {
            data[el.id || el.name] = el.value;
          }
        });
        localStorage.setItem(key, JSON.stringify(data));
      } catch (error) { /* storage unavailable: autosave is best-effort */ }
    }
    function clear() {
      try { localStorage.removeItem(key); } catch (error) {}
    }
    (function restore() {
      var raw;
      try { raw = localStorage.getItem(key); } catch (error) { return; }
      if (!raw) return;
      var data;
      try { data = JSON.parse(raw); } catch (error) { return; }
      var restored = false;
      fields().forEach(function (el) {
        if (el.type === "checkbox" || el.type === "radio") {
          if (Array.isArray(data[el.name]) && data[el.name].includes(el.value)) { el.checked = true; restored = true; }
        } else if (data[el.id || el.name]) {
          el.value = data[el.id || el.name]; restored = true;
        }
      });
      if (restored) {
        form.dispatchEvent(new Event("change", { bubbles: true }));
        if (note) {
          note.textContent = "前回の入力を復元しました。入力内容はこの端末に自動保存されています。";
          var clearButton = document.createElement("button");
          clearButton.type = "button";
          clearButton.textContent = "保存した入力を消去する";
          clearButton.addEventListener("click", function () {
            clear();
            form.reset();
            form.dispatchEvent(new Event("change", { bubbles: true }));
            note.textContent = "保存した入力を消去しました。入力内容はこの端末に自動保存されています。";
            clearButton.remove();
          });
          note.appendChild(document.createTextNode(" "));
          note.appendChild(clearButton);
        }
      }
    })();
    form.addEventListener("input", save);
    form.addEventListener("change", save);
    form.addEventListener("yurayura:autosave-clear", clear);
  }

  function init() {
    document.querySelectorAll("form[data-autosave]").forEach(initForm);
  }
  document.addEventListener("DOMContentLoaded", init);
  document.addEventListener("yurayura:fragments-ready", init);
  init();
})();
