/* Shows scroll position on touch devices where the native bar is hidden. */
(function () {
  if (window.__yuraScrollIndicator) return;
  window.__yuraScrollIndicator = true;
  var wrap = document.createElement('div');
  wrap.className = 'yura-scroll-indicator';
  wrap.setAttribute('aria-hidden', 'true');
  var thumb = document.createElement('div');
  thumb.className = 'yura-scroll-indicator__thumb';
  wrap.appendChild(thumb);
  document.body.appendChild(wrap);
  function update() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? window.innerHeight / doc.scrollHeight : 1;
    var h = Math.max(40, window.innerHeight * ratio);
    var top = max > 0 ? (window.scrollY / max) * (window.innerHeight - h) : 0;
    thumb.style.height = h + 'px';
    thumb.style.top = top + 'px';
    wrap.style.display = max > 0 ? '' : 'none';
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
