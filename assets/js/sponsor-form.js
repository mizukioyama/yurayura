/* Sponsorship form for the current exhibition.
 *
 * Fail-closed: the form stays hidden until a verified receiver
 * endpoint is configured below. The receiver also enforces the
 * application deadline (2027-03-19, Asia/Tokyo) server-side;
 * the date check here only controls what the page shows.
 *
 * Payment guidance is sent by the receiver's automatic reply:
 * the Square payment link for the chosen tier (money sponsorship)
 * is included there. Bank transfer details are never sent
 * automatically; they are provided individually after review,
 * the same policy as the participation fee.
 */
(function () {
  "use strict";
  var SPONSOR_ENDPOINT = "https://script.google.com/macros/s/AKfycbx9S9lSjVyVnD0UzvozGxOCkPkj8sLZ9ZtaJUYHWQEfjRK8jkC56nAo-NIo_WM13HaD/exec";
  var DEADLINE = new Date("2027-03-19T23:59:59+09:00");

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.querySelector("[data-sponsor]");
    if (!root) return;
    var notice = root.querySelector("[data-sponsor-notice]");
    var wrap = root.querySelector("[data-sponsor-form-wrap]");
    var form = root.querySelector("#sponsorForm");
    if (!notice || !wrap || !form) return;
    if (SPONSOR_ENDPOINT) form.dataset.sponsorEndpoint = SPONSOR_ENDPOINT;

    if (!form.dataset.sponsorEndpoint) {
      notice.textContent = "申込フォームの準備が整うまで、もうしばらくお待ちください。";
      return;
    }
    if (new Date() > DEADLINE) {
      notice.textContent = "第2回（盛岡）への協賛の受付は終了しました。";
      return;
    }
    notice.textContent = "第2回（盛岡）への協賛を受け付けています。下記のフォームからお申し込みください。";
    wrap.hidden = false;

    var confirmSection = root.querySelector("#sponsor-confirm");
    var completeSection = root.querySelector("#sponsor-complete");
    var valuesList = root.querySelector("#sponsor-values");
    var errorBox = root.querySelector("#sponsor-error");
    var reviewButton = root.querySelector("#sponsor-review");
    var editButton = root.querySelector("#sponsor-edit");
    var sendButton = root.querySelector("#sponsor-send");
    var tierModal = root.querySelector("#sponsor-tier-modal");
    var tierModalOpen = form.querySelector("#sponsor-tier-modal-open");
    if (tierModal && tierModalOpen && typeof tierModal.showModal === "function") {
      tierModalOpen.addEventListener("click", function () {
        tierModal.showModal();
        // A modal dialog lives in the top layer, above the custom
        // cursor elements; move them inside so the cursor stays
        // visible over the dialog, and put them back on close.
        var cursor = document.getElementById("cursor");
        var stalker = document.getElementById("stalker");
        if (cursor) tierModal.appendChild(cursor);
        if (stalker) tierModal.appendChild(stalker);
      });
      tierModal.addEventListener("close", function () {
        var cursor = document.getElementById("cursor");
        var stalker = document.getElementById("stalker");
        if (cursor) document.body.appendChild(cursor);
        if (stalker) document.body.appendChild(stalker);
      });
      tierModal.addEventListener("click", function (e) { if (e.target === tierModal) tierModal.close(); });
      tierModal.querySelectorAll("[data-close]").forEach(function (btn) {
        btn.addEventListener("click", function () { tierModal.close(); });
      });
    }
    var honeypot = form.querySelector('input[name="website"]');
    var consent = form.querySelector('input[name="consent"]');
    var formReadyAt = performance.now();
    var sending = false;

    function enter(el) {
      el.classList.remove("application-enter");
      void el.offsetWidth;
      el.classList.add("application-enter");
    }

    function chosen(name) {
      var el = form.querySelector('input[name="' + name + '"]:checked');
      return el ? el.value : "";
    }

    var tierFields = form.querySelector("#sponsor-tier-fields");
    var deliveryFields = form.querySelector("#sponsor-delivery-fields");
    var addressFields = form.querySelector("#sponsor-address-fields");
    var framingFields = form.querySelector("#sponsor-framing-fields");
    var publishNameFields = form.querySelector("#sponsor-publish-name-fields");
    var publishPeriodFields = form.querySelector("#sponsor-publish-period-fields");
    var quantityFields = form.querySelector("#sponsor-quantity-fields");
    var quantityInput = form.querySelector("#sponsor-quantity");
    var quantityMinus = form.querySelector("#sponsor-quantity-minus");
    var quantityPlus = form.querySelector("#sponsor-quantity-plus");
    var totalText = form.querySelector("#sponsor-total");
    var TIER_AMOUNTS = { "3,000円": 3000, "5,000円": 5000, "10,000円": 10000, "20,000円": 20000, "35,000円": 35000, "50,000円": 50000 };
    var QUANTITY_MAX = 10;

    function quantity() {
      var n = parseInt(quantityInput.value, 10);
      if (isNaN(n)) return 1;
      return Math.min(QUANTITY_MAX, Math.max(1, n));
    }

    function yen(n) { return n.toLocaleString("ja-JP") + "円"; }

    function updateTotal() {
      var tier = chosen("tierChoice");
      var amount = TIER_AMOUNTS[tier];
      var n = quantity();
      quantityMinus.disabled = n <= 1;
      quantityPlus.disabled = n >= QUANTITY_MAX;
      if (!amount) {
        totalText.textContent = "";
        setHidden("total", "");
        return;
      }
      var total = yen(amount * n) + "（" + tier + " × " + n + "口）";
      totalText.textContent = "合計 " + total;
      setHidden("total", total);
    }

    quantityMinus.addEventListener("click", function () {
      quantityInput.value = String(Math.max(1, quantity() - 1));
      updateTotal();
    });
    quantityPlus.addEventListener("click", function () {
      quantityInput.value = String(Math.min(QUANTITY_MAX, quantity() + 1));
      updateTotal();
    });
    quantityInput.addEventListener("input", updateTotal);
    quantityInput.addEventListener("change", function () {
      quantityInput.value = String(quantity());
      updateTotal();
    });

    function clearGroup(container) {
      container.querySelectorAll('input[type="radio"]').forEach(function (el) { el.checked = false; });
      container.querySelectorAll("input:not([type=radio]), textarea").forEach(function (el) { el.value = ""; });
    }

    function updateVisibility() {
      var publish = chosen("publishChoice");
      var showPublish = publish === "掲載する";
      publishPeriodFields.hidden = !showPublish;
      if (!showPublish) {
        clearGroup(publishPeriodFields);
      }
      tierFields.hidden = false;
      var hasTier = !!chosen("tierChoice");
      quantityFields.hidden = !hasTier;
      if (!hasTier) quantityInput.value = "1";
      updateTotal();
      deliveryFields.hidden = !hasTier;
      if (!hasTier) {
        clearGroup(deliveryFields);
        addressFields.hidden = true;
        clearGroup(addressFields);
        framingFields.hidden = true;
        clearGroup(framingFields);
      } else {
        var byPost = chosen("deliveryChoice") === "郵送を希望";
        addressFields.hidden = !byPost;
        if (!byPost) clearGroup(addressFields);
        var tierNow = chosen("tierChoice");
        var showFraming = tierNow !== "" && tierNow !== "3,000円" && tierNow !== "5,000円";
        framingFields.hidden = !showFraming;
        if (!showFraming) clearGroup(framingFields);
      }
    }
    form.querySelectorAll('input[name="publishChoice"], input[name="tierChoice"], input[name="deliveryChoice"]').forEach(function (el) {
      el.addEventListener("change", updateVisibility);
    });
    updateVisibility();

    function setHidden(name, value) {
      form.querySelector('input[name="' + name + '"]').value = value;
    }

    reviewButton.addEventListener("click", function () {
      var publish = chosen("publishChoice");
      if (!publish) {
        errorBox.textContent = "お名前の掲載について選択してください。";
        form.querySelector('input[name="publishChoice"]').focus();
        return;
      }
      setHidden("publish", publish);
      if (publish === "掲載する") {
        var period = chosen("periodChoice");
        if (!period) {
          errorBox.textContent = "掲載の期間を選択してください。";
          form.querySelector('input[name="periodChoice"]').focus();
          return;
        }
        setHidden("publishPeriod", period);
      } else {
        setHidden("publishPeriod", "");
        form.querySelector("#sponsor-publish-name").value = "";
      }
      setHidden("kind", "金銭");
      var tier = chosen("tierChoice");
      if (!tier) {
        errorBox.textContent = "協賛種別を選択してください。";
        form.querySelector('input[name="tierChoice"]').focus();
        return;
      }
      setHidden("tier", tier);
      quantityInput.value = String(quantity());
      updateTotal();
      var delivery = chosen("deliveryChoice");
      if (!delivery) {
        errorBox.textContent = "お礼の品の受け取り方法を選択してください。";
        form.querySelector('input[name="deliveryChoice"]').focus();
        return;
      }
      setHidden("delivery", delivery);
      if (delivery !== "郵送を希望") {
        form.querySelector("#sponsor-address").value = "";
      } else if (!form.querySelector("#sponsor-address").value.trim()) {
        errorBox.textContent = "郵送先住所をご記入ください。";
        form.querySelector("#sponsor-address").focus();
        return;
      }
      var invalid = Array.from(form.querySelectorAll("input, textarea")).filter(function (el) { return !el.checkValidity(); });
      form.querySelectorAll("input, textarea").forEach(function (el) {
        el.setAttribute("aria-invalid", String(invalid.includes(el)));
      });
      if (!consent.checked) {
        errorBox.textContent = "個人情報の取り扱いを確認し、同意してください。";
        consent.focus();
        return;
      }
      if (invalid.length) {
        errorBox.textContent = "必須項目と入力形式を確認してください。";
        invalid[0].focus();
        return;
      }
      var framingChoice = form.querySelector('input[name="framingChoice"]:checked');
      setHidden("framing", framingChoice && framingChoice.value !== "希望しない" ? "希望する（" + framingChoice.value + "）" : "");
      errorBox.textContent = "";
      valuesList.replaceChildren();
      var skip = { website: true, publishChoice: true, periodChoice: true, tierChoice: true, deliveryChoice: true, framingChoice: true, consent: true };
      form.querySelectorAll("input:not([type=checkbox]):not([type=radio]), textarea").forEach(function (el) {
        if (skip[el.name]) return;
        if (!el.value.trim()) return;
        var label = form.querySelector('label[for="' + el.id + '"]');
        var fallbackLabels = { publish: "お名前の掲載", publishPeriod: "掲載の期間", kind: "協賛の種別", tier: "協賛種別", delivery: "お礼の品の受け取り", framing: "額装（別料金）", total: "合計" };
        var dt = document.createElement("dt");
        dt.textContent = label ? label.textContent.replace(/必須/g, "").trim() : (fallbackLabels[el.name] || el.name);
        var dd = document.createElement("dd");
        dd.textContent = el.value;
        valuesList.append(dt, dd);
      });
      form.hidden = true;
      confirmSection.hidden = false;
      enter(confirmSection);
      confirmSection.focus();
    });

    editButton.addEventListener("click", function () {
      confirmSection.hidden = true;
      form.hidden = false;
      enter(form);
      form.querySelector("input").focus();
    });

    sendButton.addEventListener("click", async function () {
      if (sending) return;
      if (honeypot.value.trim() !== "" || performance.now() - formReadyAt < 1000) {
        errorBox.textContent = "送信できませんでした。時間をおいて、もう一度お試しください。";
        confirmSection.hidden = true;
        form.hidden = false;
        return;
      }
      sending = true;
      sendButton.disabled = true;
      sendButton.textContent = "送信中...";
      try {
        var body = new FormData(form);
        ["publishChoice", "periodChoice", "tierChoice", "deliveryChoice", "framingChoice"].forEach(function (key) { body.delete(key); });
        var response = await fetch(form.dataset.sponsorEndpoint, {
          method: "POST",
          body: body,
          headers: { Accept: "application/json" }
        });
        var result = await response.json().catch(function () { return { status: "error" }; });
        if (!response.ok || result.status !== "success") throw new Error("submission failed");
        confirmSection.hidden = true;
        completeSection.hidden = false;
        enter(completeSection);
        completeSection.focus();
        form.reset();
        updateVisibility();
      } catch (error) {
        sending = false;
        sendButton.disabled = false;
        sendButton.textContent = "この内容で申し込む";
        errorBox.textContent = "送信できませんでした。時間をおいて、もう一度お試しください。";
        confirmSection.hidden = true;
        form.hidden = false;
      }
    });
  });
})();
