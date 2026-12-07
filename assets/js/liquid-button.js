class LiquidButton extends HTMLElement {

  static get observedAttributes() {
    return [
      "text",
      "href",
      "size",
      "theme",
      "fluid"
    ];
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {

    const rawText =
      this.getAttribute("text") ||
      this.textContent ||
      "Button";

    const arrowMatch = rawText.match(/(\s*)([→↗＞])$/);
    const labelText = arrowMatch
      ? rawText.slice(0, arrowMatch.index).trimEnd()
      : rawText;
    const arrow = arrowMatch ? arrowMatch[2] : "";

    const href =
      this.getAttribute("href");

    const size =
      this.getAttribute("size") || "md";

    const fluid =
      this.hasAttribute("fluid");

    const theme =
      this.getAttribute("theme") || "light";

    const tag = href ? "a" : "button";

    this.shadowRoot.innerHTML = `

<style>

:host{

  --radius:999px;

  --blur:30px;

  --duration:var(--motion-feedback-duration, .4s);

  --light-bg:
    linear-gradient(180deg, rgba(255,255,255,.38), rgba(255,255,255,.14));

  --dark-bg:
    linear-gradient(180deg, rgba(25,25,25,.30), rgba(25,25,25,.14));

  --btn-color: #F8FAEC;

  display:inline-block;

}

:host([fluid]){

  display:block;

  width:100%;

  max-width:100%;

  margin:0;

}

@media screen and (max-width:699px){

  :host([fluid]){

    width:100%;

  }

}

.wrapper{



  box-sizing:border-box;

  position:relative;

  display:flex;

  justify-content:center;
  align-items:center;

  overflow:hidden;

  min-height:44px;

  padding:
    clamp(6px, calc(0.35vw + 5px), 9px)
    clamp(12px, calc(0.9vw + 8px), 24px);

  cursor:pointer;

  border:none;

  text-decoration:none;

  border-radius:var(--radius);

  color:${theme === "dark" ? "#fff" : "var(--color-txt, #303a05)"};

  font-family:inherit;
  /* Global settings normally supply these sizes. Literal fallbacks preserve standalone use without the site CSS. */
  font-size:var(--type-liquid-button-size, clamp(13px, calc(0.45vw + 11px), 16px));
  line-height:1.2;

  backdrop-filter:
    blur(var(--blur))
    saturate(180%);

  -webkit-backdrop-filter:
    blur(var(--blur))
    saturate(180%);

  background:
    ${theme === "dark"
      ? "var(--dark-bg)"
      : "var(--light-bg)"};

  transition:
    transform var(--duration),
    background-color var(--duration),
    color var(--duration),
    box-shadow var(--duration);

  box-shadow:
    0 12px 32px rgba(0,0,0,.12),
    inset 0 1px 1px rgba(255,255,255,.95),
    inset 0 -1px 1px rgba(255,255,255,.4),
    inset 0 -10px 20px rgba(0,0,0,.04);

}

.wrapper::before{
  content:"";
  position:absolute;
  inset:0;
  border-radius:inherit;
  padding:2px;
  background:linear-gradient(
    180deg,
    rgba(255,255,255,.95),
    rgba(255,255,255,.45),
    rgba(255,255,255,.1)
  );
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite:xor;
  pointer-events:none;
}

@media (hover:hover) and (pointer:fine) {
.wrapper:hover{

  background:${theme === "dark" ? "rgba(255,255,255,.16)" : "linear-gradient(180deg, rgba(255,255,255,.52), rgba(255,255,255,.24))"};

  transform:
    translateY(-2px);
}
}

.wrapper:focus-visible{

  background:${theme === "dark" ? "rgba(255,255,255,.16)" : "linear-gradient(180deg, rgba(255,255,255,.52), rgba(255,255,255,.24))"};
  outline:2px solid ${theme === "dark" ? "#f3f3ed" : "var(--color-txt, #303a05)"};
  outline-offset:4px;
}

.sm{

  font-size:var(--type-liquid-small-size, clamp(12px, calc(0.4vw + 10.5px), 15px));

  width:180px;
  min-height:40px;
}

.md{

  font-size:var(--type-liquid-medium-size, clamp(14px, calc(0.5vw + 12px), 16px));

  width:${fluid ? "min(100%, 480px)" : "280px"};
  min-height:44px;
}

.lg{

  font-size:var(--type-liquid-large-size, clamp(24px, calc(1vw + 20px), 40px));

  width:420px;
  min-height:140px;
  padding:clamp(20px, 3vw, 48px) clamp(24px, 4vw, 64px);
}

.label{

  position:relative;

  z-index:5;

  font-weight:300;

  letter-spacing:.05em;

  display:inline-flex;
  align-items:center;
  gap:clamp(6px, .55em, 10px);
  white-space:nowrap;
}

.arrow{
  --arrow-size:clamp(10px, calc(0.5vw + 8px), 12px);

  box-sizing:border-box;
  display:inline-block;
  width:var(--arrow-size);
  height:var(--arrow-size);
  flex:0 0 var(--arrow-size);
  border-right:1px solid currentColor;
  border-bottom:1px solid currentColor;
  transform:rotate(-45deg);
  transform-origin:center;
  transition:transform var(--duration) ease;
}

.wrapper:focus-visible .arrow{
  transform:translateX(.35em) rotate(-45deg);
}

.highlight{
  position:absolute;
  inset:-50%;
  background:radial-gradient(
    circle at var(--mx,50%) var(--my,50%),
    rgba(255,255,255,.95),
    rgba(255,255,255,.3) 20%,
    transparent 50%
  );
  filter:blur(20px);
  pointer-events:none;
}

.caustics{
  position:absolute;
  bottom:-20px;
  left:10%;
  width:80%;
  height:60px;
  background:radial-gradient(ellipse, rgba(255,255,255,.9), transparent);
  filter:blur(15px);
  opacity:.8;
}


@media (hover:hover) and (pointer:fine) {
  .wrapper:hover .arrow { transform:translateX(.35em) rotate(-45deg); }
}
.wrapper:active { transform:translateY(1px); }
@media (prefers-reduced-motion:reduce) {
  .wrapper,.arrow { transition:none; }
  .wrapper:hover,.wrapper:active { transform:none; }
  .wrapper:focus-visible .arrow,.wrapper:hover .arrow { transform:rotate(-45deg); }
}
</style>

<${tag}
class="wrapper ${size}"
${href ? `href="${href}"` : ""}>

<div class="highlight"></div>

<div class="caustics"></div>


<span class="label">
${labelText}${arrow ? '<span class="arrow" aria-hidden="true"></span>' : ""}
</span>

</${tag}>
`;

    const wrapper =
      this.shadowRoot.querySelector(".wrapper");

    wrapper.addEventListener(
      "mousemove",
      e => {

        const rect =
          wrapper.getBoundingClientRect();

        const x =
          ((e.clientX - rect.left)
          / rect.width) * 100;

        const y =
          ((e.clientY - rect.top)
          / rect.height) * 100;

        wrapper.style.setProperty(
          "--mx",
          `${x}%`
        );

        wrapper.style.setProperty(
          "--my",
          `${y}%`
        );

      }
    );
  }
}

customElements.define(
  "liquid-button",
  LiquidButton
);

function bindLiquidControls() {
  // gallery.html links liquid.css but deliberately does not load
  // this script: its buttons are styled by the gallery stylesheets
  // (and gallery.js adds the liquid classes to the pagination it
  // builds). A fresh gallery load therefore never binds anything.
  // Under the page transition's in-place swap, however, this
  // DOMContentLoaded listener survives from whichever page loaded
  // the script and re-fires on the swapped-in gallery DOM — where
  // it glassed the transparent full-card hit-area buttons
  // (.gallery-card__open), whose backdrop-filter then blurred
  // every artwork image under a sheet of "glass". Never bind on
  // the gallery page; if gallery ever loads this script itself,
  // remove this guard together with that change.
  if (document.body.classList.contains("gallery-page")) return;
  // Transparent hit-area buttons must never receive the glass
  // styling (backdrop-filter, shadows, pseudo layers), on any page.
  document.querySelectorAll("button:not(.js-menu):not(.faq-sub-question):not(.gallery-card__open):not(.yura-faq-fab):not(.yura-search-fab):not(#application-review):not(#application-send):not(#sponsor-review):not(#sponsor-send):not(.send-btn):not(.sponsor-tier-modal-open)").forEach((control) => {
    control.classList.add("liquid-control");

    if (control.classList.contains("gallery-filter")) {
      control.classList.add("liquid-control--compact");
    }

    if (control.classList.contains("modal-close")) {
      control.classList.add("liquid-control--icon");
    }

    if (control.dataset.liquidBound === "true") return;

    control.dataset.liquidBound = "true";
    control.addEventListener("pointermove", (event) => {
      const rect = control.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;

      control.style.setProperty("--mx", `${x}%`);
      control.style.setProperty("--my", `${y}%`);
    });
    control.addEventListener("pointerleave", () => {
      control.style.removeProperty("--mx");
      control.style.removeProperty("--my");
    });
  });
}

window.bindLiquidControls = bindLiquidControls;
document.addEventListener("DOMContentLoaded", bindLiquidControls);
