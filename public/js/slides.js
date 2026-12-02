/* Home page slideshow: swipe or scroll on touch, arrows and dots, moves on every
   7 seconds. Pauses on hover, on focus, after the guest uses the controls, and
   never moves by itself for people who ask for reduced motion. */
(function () {
  "use strict";
  var root = document.getElementById("slides"); if (!root) return;
  var track = document.getElementById("slTrack");
  var slides = [].slice.call(track.children);
  var dots = [].slice.call(document.querySelectorAll("#slDots button"));
  var pauseBtn = document.getElementById("slPause");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cur = 0, timer = null, stopped = reduce, hovering = false;

  function go(n, smooth) {
    cur = (n + slides.length) % slides.length;
    track.scrollTo({ left: cur * track.clientWidth, behavior: smooth === false || reduce ? "auto" : "smooth" });
    mark();
  }
  function mark() {
    dots.forEach(function (d, i) { if (i === cur) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
    slides.forEach(function (s, i) {
      s.setAttribute("aria-hidden", String(i !== cur));
      // Keep links on hidden slides out of the tab order.
      [].slice.call(s.querySelectorAll("a,button")).forEach(function (el) { if (i === cur) el.removeAttribute("tabindex"); else el.setAttribute("tabindex", "-1"); });
    });
  }
  function tick() { clearInterval(timer); if (!stopped) timer = setInterval(function () { if (!hovering && !document.hidden) go(cur + 1); }, 7000); }
  function setStopped(v) {
    stopped = v; tick();
    pauseBtn.setAttribute("aria-label", v ? "Play the slideshow" : "Pause the slideshow");
    pauseBtn.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-' + (v ? "play" : "pause") + '"/></svg>';
  }

  document.getElementById("slPrev").addEventListener("click", function () { go(cur - 1); setStopped(true); });
  document.getElementById("slNext").addEventListener("click", function () { go(cur + 1); setStopped(true); });
  dots.forEach(function (d, i) { d.addEventListener("click", function () { go(i); setStopped(true); }); });
  pauseBtn.addEventListener("click", function () { setStopped(!stopped); });
  root.addEventListener("mouseenter", function () { hovering = true; });
  root.addEventListener("mouseleave", function () { hovering = false; });
  root.addEventListener("focusin", function () { hovering = true; });
  root.addEventListener("focusout", function () { hovering = false; });
  root.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { go(cur + 1); setStopped(true); }
    if (e.key === "ArrowLeft") { go(cur - 1); setStopped(true); }
  });
  // Swiping on a phone scrolls the track; follow it.
  var st;
  track.addEventListener("scroll", function () {
    clearTimeout(st);
    st = setTimeout(function () { var n = Math.round(track.scrollLeft / track.clientWidth); if (n !== cur) { cur = n; mark(); } }, 90);
  }, { passive: true });
  track.addEventListener("touchstart", function () { if (!stopped) setStopped(true); }, { passive: true });
  window.addEventListener("resize", function () { go(cur, false); });

  mark(); setStopped(reduce);
})();
