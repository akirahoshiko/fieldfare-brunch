/* Home page slideshow. Moves on every 7 seconds, swipes on touch, and has small
   dots on the photo. It waits while the pointer or keyboard focus is on it,
   stops once the guest swipes or picks a dot, and never moves by itself for
   people who ask for reduced motion. */
(function () {
  "use strict";
  var root = document.getElementById("slides"); if (!root) return;
  var track = document.getElementById("slTrack");
  var slides = [].slice.call(track.children);
  var dots = [].slice.call(document.querySelectorAll("#slDots button"));
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cur = 0, timer = null, stopped = reduce, resting = false;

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
  function stop() { stopped = true; clearInterval(timer); }

  dots.forEach(function (d, i) { d.addEventListener("click", function () { go(i); stop(); }); });
  root.addEventListener("mouseenter", function () { resting = true; });
  root.addEventListener("mouseleave", function () { resting = false; });
  root.addEventListener("focusin", function () { resting = true; });
  root.addEventListener("focusout", function () { resting = false; });
  var st;
  track.addEventListener("scroll", function () {
    clearTimeout(st);
    st = setTimeout(function () { var n = Math.round(track.scrollLeft / track.clientWidth); if (n !== cur) { cur = n; mark(); } }, 90);
  }, { passive: true });
  track.addEventListener("touchstart", stop, { passive: true });
  window.addEventListener("resize", function () { go(cur, false); });

  mark();
  if (!stopped) timer = setInterval(function () { if (!resting && !document.hidden) go(cur + 1); }, 7000);
})();
