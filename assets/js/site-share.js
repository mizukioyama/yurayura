/* Site share: floating button (above the search button, bottom right)
   and a small panel with per-page share links for X / LINE / Facebook
   plus a copy-link action. Built once; rebuilt after page-transition
   swaps because the swapped body drops the elements. */
(function () {
  "use strict";

  function pageUrl() {
    var url = window.location.href.split("#")[0];
    var ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl && ogUrl.content) url = ogUrl.content;
    return url;
  }

  function build() {
    if (document.querySelector(".yura-share-fab")) return;
    if (!document.body) return;

    var fab = document.createElement("button");
    fab.type = "button";
    fab.className = "yura-share-fab";
    fab.setAttribute("aria-label", "このページを共有する");
    fab.setAttribute("aria-expanded", "false");
    fab.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="M12 14V3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M8.2 6.8 L12 3 L15.8 6.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 10.5 H5.5 a1.5 1.5 0 0 0 -1.5 1.5 v7 A1.5 1.5 0 0 0 5.5 20.5 h13 A1.5 1.5 0 0 0 20 19 v-7 a1.5 1.5 0 0 0 -1.5 -1.5 H18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

    var panel = document.createElement("div");
    panel.className = "yura-share-panel";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "このページを共有する");
    panel.innerHTML =
      '<div class="yura-share-head"><span>このページを共有する</span>' +
      '<button type="button" class="yura-share-close" aria-label="共有を閉じる">×</button></div>' +
      '<div class="yura-share-actions">' +
      '<a class="yura-share-btn" data-share="x" href="#" target="_blank" rel="noopener noreferrer">Xでポスト</a>' +
      '<a class="yura-share-btn" data-share="line" href="#" target="_blank" rel="noopener noreferrer">LINEで送る</a>' +
      '<a class="yura-share-btn" data-share="facebook" href="#" target="_blank" rel="noopener noreferrer">Facebookで共有</a>' +
      '<a class="yura-share-btn" data-share="copy" href="#" role="button">リンクをコピー</a>' +
      '<a class="yura-share-btn" data-share="qr" href="#" role="button">QRコードを表示</a>' +
      "</div>" +
      '<div class="yura-share-qr" hidden>' +
      '<div class="yura-share-qr-code" aria-label="このページのQRコード"></div>' +
      '<p class="yura-share-qr-url"></p>' +
      '<a class="yura-share-btn" data-share="qr-back" href="#" role="button">もどる</a>' +
      "</div>";

    document.body.appendChild(panel);
    document.body.appendChild(fab);

    function fillLinks() {
      var url = pageUrl();
      var title = document.title || "ゆらゆら";
      panel.querySelector('[data-share="x"]').href =
        "https://twitter.com/intent/tweet?text=" + encodeURIComponent(title) + "&url=" + encodeURIComponent(url);
      panel.querySelector('[data-share="line"]').href =
        "https://social-plugins.line.me/lineit/share?url=" + encodeURIComponent(url);
      panel.querySelector('[data-share="facebook"]').href =
        "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url);
    }

    function closeOthers() {
      [".yura-faq-panel", ".yura-search-panel"].forEach(function (sel) {
        var p = document.querySelector(sel);
        if (p && !p.hidden) p.hidden = true;
      });
      [".yura-faq-fab", ".yura-search-fab"].forEach(function (sel) {
        var f = document.querySelector(sel);
        if (f) f.setAttribute("aria-expanded", "false");
      });
    }

    function toggle(open) {
      var willOpen = typeof open === "boolean" ? open : panel.hidden;
      if (willOpen) {
        closeOthers();
        fillLinks();
      }
      if (!willOpen) showActions();
      document.body.classList.toggle("share-open", willOpen);
      panel.hidden = !willOpen;
      fab.setAttribute("aria-expanded", String(willOpen));
    }

    fab.addEventListener("click", function () { toggle(); });
    panel.querySelector(".yura-share-close").addEventListener("click", function () { toggle(false); });

    var actions = panel.querySelector(".yura-share-actions");
    var qrView = panel.querySelector(".yura-share-qr");
    var qrBox = panel.querySelector(".yura-share-qr-code");
    var qrUrl = panel.querySelector(".yura-share-qr-url");
    function showQr() {
      var url = pageUrl();
      try {
        var qr = qrcode(0, "M");
        qr.addData(url);
        qr.make();
        qrBox.innerHTML = qr.createSvgTag({ cellSize: 5, margin: 12, scalable: true });
      } catch (e) {
        qrBox.textContent = "";
      }
      qrUrl.textContent = url;
      actions.hidden = true;
      qrView.hidden = false;
    }
    function showActions() {
      qrView.hidden = true;
      actions.hidden = false;
    }
    panel.querySelector('[data-share="qr"]').addEventListener("click", function (ev) {
      ev.preventDefault();
      showQr();
    });
    panel.querySelector('[data-share="qr-back"]').addEventListener("click", function (ev) {
      ev.preventDefault();
      showActions();
    });

    var copy = panel.querySelector('[data-share="copy"]');
    copy.addEventListener("click", function (ev) {
      ev.preventDefault();
      var url = pageUrl();
      var done = function () {
        var original = copy.textContent;
        copy.textContent = "コピーしました";
        window.setTimeout(function () { copy.textContent = original; }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, done);
      } else {
        var ta = document.createElement("textarea");
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e) { /* noop */ }
        ta.remove();
        done();
      }
    });

    document.addEventListener("click", function (event) {
      if (panel.hidden) return;
      var path = event.composedPath ? event.composedPath() : [];
      if (path.indexOf(panel) !== -1 || path.indexOf(fab) !== -1) return;
      if (panel.contains(event.target) || fab.contains(event.target)) return;
      toggle(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !panel.hidden) toggle(false);
    });
    /* Opening another panel closes this one. */
    document.addEventListener("click", function (event) {
      if (panel.hidden) return;
      var t = event.target;
      if (t.closest && (t.closest(".yura-faq-fab") || t.closest(".yura-search-fab"))) toggle(false);
    });
  }

  if (document.readyState !== "loading") build();
  document.addEventListener("DOMContentLoaded", build);
  document.addEventListener("yurayura:fragments-ready", build);
})();
