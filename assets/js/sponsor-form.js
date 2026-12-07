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
    var goodsTierFields = form.querySelector("#sponsor-goods-tier-fields");
    var workFields = form.querySelector("#sponsor-work-fields");
    var deliveryFields = form.querySelector("#sponsor-delivery-fields");
    var addressFields = form.querySelector("#sponsor-address-fields");
    var goodsFields = form.querySelector("#sponsor-goods-fields");
    var publishNameFields = form.querySelector("#sponsor-publish-name-fields");
    var publishPeriodFields = form.querySelector("#sponsor-publish-period-fields");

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
      var kind = chosen("kindChoice");
      var isMoney = kind === "金銭";
      var isGoods = kind === "物品";
      tierFields.hidden = !isMoney;
      if (!isMoney) clearGroup(tierFields);
      goodsFields.hidden = !isGoods;
      if (!isGoods) clearGroup(goodsFields);
      goodsTierFields.hidden = !isGoods;
      if (!isGoods) clearGroup(goodsTierFields);
      var tierVal = isMoney ? chosen("tierChoice") : (isGoods ? chosen("goodsTierChoice") : "");
      var hasTier = !!tierVal;
      deliveryFields.hidden = !hasTier;
      if (!hasTier) {
        clearGroup(deliveryFields);
        addressFields.hidden = true;
        clearGroup(addressFields);
        workFields.hidden = true;
        clearGroup(workFields);
      } else {
        var isTop = tierVal === "50,000円" || tierVal === "50,000円相当";
        workFields.hidden = !isTop;
        if (!isTop) clearGroup(workFields);
        var byPost = chosen("deliveryChoice") === "郵送を希望";
        addressFields.hidden = !byPost;
        if (!byPost) clearGroup(addressFields);
      }
    }
    form.querySelectorAll('input[name="publishChoice"], input[name="kindChoice"], input[name="tierChoice"], input[name="goodsTierChoice"], input[name="deliveryChoice"]').forEach(function (el) {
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
      var kind = chosen("kindChoice");
      if (!kind) {
        errorBox.textContent = "協賛の種別を選択してください。";
        form.querySelector('input[name="kindChoice"]').focus();
        return;
      }
      setHidden("kind", kind);
      if (kind === "金銭") {
        var tier = chosen("tierChoice");
        if (!tier) {
          errorBox.textContent = "協賛金の段階を選択してください。";
          form.querySelector('input[name="tierChoice"]').focus();
          return;
        }
        setHidden("tier", tier);
        if (tier === "50,000円") {
          var work = chosen("workChoice");
          if (!work) {
            errorBox.textContent = "お礼の品の希望を選択してください。";
            form.querySelector('input[name="workChoice"]').focus();
            return;
          }
          setHidden("work", work);
        } else {
          setHidden("work", "");
        }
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
        setHidden("goodsTier", "");
        form.querySelector("#sponsor-goods-detail").value = "";
      } else {
        setHidden("tier", "");
        if (!form.querySelector("#sponsor-goods-detail").value.trim()) {
          errorBox.textContent = "物品の内容をご記入ください。";
          form.querySelector("#sponsor-goods-detail").focus();
          return;
        }
        var goodsTier = chosen("goodsTierChoice");
        if (!goodsTier) {
          errorBox.textContent = "金額の目安を選択してください。";
          form.querySelector('input[name="goodsTierChoice"]').focus();
          return;
        }
        setHidden("goodsTier", goodsTier);
        if (goodsTier === "50,000円相当") {
          var goodsWork = chosen("workChoice");
          if (!goodsWork) {
            errorBox.textContent = "お礼の品の希望を選択してください。";
            form.querySelector('input[name="workChoice"]').focus();
            return;
          }
          setHidden("work", goodsWork);
        } else {
          setHidden("work", "");
        }
        var goodsDelivery = chosen("deliveryChoice");
        if (!goodsDelivery) {
          errorBox.textContent = "お礼の品の受け取り方法を選択してください。";
          form.querySelector('input[name="deliveryChoice"]').focus();
          return;
        }
        setHidden("delivery", goodsDelivery);
        if (goodsDelivery !== "郵送を希望") {
          form.querySelector("#sponsor-address").value = "";
        } else if (!form.querySelector("#sponsor-address").value.trim()) {
          errorBox.textContent = "郵送先住所をご記入ください。";
          form.querySelector("#sponsor-address").focus();
          return;
        }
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
      errorBox.textContent = "";
      valuesList.replaceChildren();
      var skip = { website: true, publishChoice: true, periodChoice: true, kindChoice: true, tierChoice: true, goodsTierChoice: true, workChoice: true, deliveryChoice: true, consent: true };
      form.querySelectorAll("input:not([type=checkbox]):not([type=radio]), textarea").forEach(function (el) {
        if (skip[el.name]) return;
        if (!el.value.trim()) return;
        var label = form.querySelector('label[for="' + el.id + '"]');
        var fallbackLabels = { publish: "お名前の掲載", publishPeriod: "掲載の期間", kind: "協賛の種別", tier: "協賛金の段階", goodsTier: "金額の目安", work: "お礼の品の希望", delivery: "お礼の品の受け取り" };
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
        ["publishChoice", "periodChoice", "kindChoice", "tierChoice", "goodsTierChoice", "workChoice", "deliveryChoice"].forEach(function (key) { body.delete(key); });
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
