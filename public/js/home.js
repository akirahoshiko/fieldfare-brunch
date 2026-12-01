/* Fieldfare home page, laid out like an online shop: image banner, live strip,
   menu sections as collection tiles, a featured dish, the full menu with filters,
   order-ahead times. The order itself lives in shop.js. */
(function () {
  "use strict";
  var FF = window.FF, $ = FF.$, $$ = FF.$$, esc = FF.esc, ic = FF.ic, gbp = FF.gbp, cap = FF.cap;
  var FEATURED = { id: "turkish-eggs", img: "/img/shak1.jpg" };

  FF.fail(function () {
    $("#catalog").innerHTML = '<div class="notice err">' + ic("alert") + '<span>We couldn\'t load the menu just now. Please check your connection and <a href="" style="text-decoration:underline">try again</a>.</span></div>';
    $("#heroStatus").innerHTML = "<span>Opening hours are below.</span>";
    $("#feat").hidden = true;
  });

  FF.ready(function (d) {
    status(d.status);
    tiles(d.menu);
    featured();
    catalog(d.menu);
    quickSlots();
    if (location.hash && location.hash.length > 1) { var t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(function () { t.scrollIntoView(); }, 60); }
  });

  /* ---------- opening status, hours ---------- */
  function status(st) {
    var h = $("#heroStatus");
    if (st.paused) h.innerHTML = '<span><span class="closed"></span>' + esc(st.label) + "</span>";
    else if (st.asapOpen) h.innerHTML = '<span><span class="live"></span>Open now, food ready in about ' + st.waitMin + " minutes</span><span>" + ic("clock") + "Today until " + esc(st.closesAt) + "</span>";
    else h.innerHTML = '<span><span class="closed"></span>' + esc(st.label) + "</span>" + (st.orderDay ? "<span>" + ic("clock") + "You can order ahead for " + esc(st.orderDay.label) + "</span>" : "");
    $("#sWait").textContent = st.asapOpen ? "Ready in about " + st.waitMin + " minutes" : st.paused ? "Ordering is paused" : "Order ahead";
    $("#sWaitSub").textContent = st.asapOpen ? "Cooked to order, or pick a later time" : "Pick a time that suits you";
    $("#hours").innerHTML = st.hours.map(function (x) { return '<li class="' + (x.today ? "today " : "") + (x.hours === "Closed" ? "closed" : "") + '"><span>' + esc(x.day) + (x.today ? " (today)" : "") + "</span><span>" + esc(x.hours) + "</span></li>"; }).join("");
    $("#lastOrder").textContent = st.lastOrderNote;
    $("#menuNotice").innerHTML = st.paused ? '<div class="notice" style="margin-bottom:20px">' + ic("alert") + "<span>" + esc(st.label) + " You can still look through the menu.</span></div>" : "";
    $("#fHours").innerHTML = st.hours.map(function (x) { return "<li>" + esc(x.day) + ", " + esc(x.hours === "Closed" ? "closed" : x.hours) + "</li>"; }).join("");
  }

  /* ---------- menu sections as collection tiles ---------- */
  function tiles(menu) {
    $("#tiles").innerHTML = menu.map(function (s) {
      return '<a class="tile" href="#sec-' + s.id + '"><span class="tile-media"><img src="' + s.cover + '" alt="" loading="lazy" width="600" height="750"></span><span class="tile-tx"><b>' + esc(s.name) + ic("arrow") + "</b><small>" + s.items.length + " dishes · " + esc(s.when) + "</small></span></a>";
    }).join("");
  }

  /* ---------- featured dish with its options right on the page ---------- */
  function featured() {
    var it = FF.ITEMS[FEATURED.id]; if (!it) { $("#feat").hidden = true; return; }
    $("#fImg").src = FEATURED.img; $("#fImg").alt = it.name;
    $("#fTags").innerHTML = FF.tagHtml(it.tags, it.flag);
    $("#fName").textContent = it.name; $("#fPrice").textContent = gbp(it.price); $("#fDesc").textContent = it.desc;
    $("#fAll").innerHTML = "<b>Allergens:</b> contains " + esc(it.allergens) + ".";
    $("#fMore").href = "/menu/" + it.id;
    FF.mountBuy($("#fBuy"), it, "f");
  }

  /* ---------- the full menu: jump links, diet filter, product grid ---------- */
  var diet = "all";
  function catalog(menu) {
    $("#jump").innerHTML = menu.map(function (s) { return '<a class="jump" href="#sec-' + s.id + '">' + esc(s.name) + "</a>"; }).join("");
    $("#catalog").innerHTML = menu.map(function (s) {
      return '<section class="msec" id="sec-' + s.id + '" aria-labelledby="h-' + s.id + '"><header class="msec-head"><h3 id="h-' + s.id + '">' + esc(s.name) + '</h3><p><b>' + esc(s.when) + "</b> " + esc(s.blurb) + '</p></header><div class="pgrid">' + s.items.map(function (it) { return FF.card(it); }).join("") + "</div></section>";
    }).join("") + '<div class="nomatch" id="noMatch" hidden>No dishes match that filter today. <button type="button" class="link-btn" data-diet="all">Show everything</button></div>';
    applyDiet();
    spy();
  }
  function matches(tags) {
    if (diet === "all") return true;
    return tags.indexOf(diet) >= 0 || (diet === "Vegetarian" && tags.indexOf("Vegan") >= 0);
  }
  function applyDiet() {
    var shown = 0;
    $$(".msec").forEach(function (sec) {
      var n = 0;
      $$(".pcard", sec).forEach(function (c) { var ok = matches(c.dataset.tags ? c.dataset.tags.split("|") : []); c.hidden = !ok; if (ok) n++; });
      sec.hidden = n === 0; shown += n;
    });
    $$(".chip").forEach(function (c) { c.setAttribute("aria-pressed", String(c.dataset.diet === diet)); });
    $("#noMatch").hidden = shown > 0;
    $("#mCount").textContent = shown + (shown === 1 ? " dish" : " dishes") + (diet === "all" ? "" : ", " + diet.toLowerCase());
  }
  document.addEventListener("click", function (e) {
    var c = e.target.closest("[data-diet]"); if (!c) return;
    diet = c.dataset.diet; applyDiet();
    if (c.classList.contains("link-btn")) $("#menu").scrollIntoView({ behavior: "smooth" });
  });
  function spy() {
    if (!("IntersectionObserver" in window)) return;
    var jumps = $$(".jump");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        jumps.forEach(function (a) { var on = a.getAttribute("href") === "#" + e.target.id; a.classList.toggle("on", on); if (on) a.scrollIntoView({ block: "nearest", inline: "nearest" }); });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    $$(".msec").forEach(function (s) { io.observe(s); });
  }

  /* ---------- order-ahead quick times ---------- */
  var preferred = FF.store.get("ff-when", null);
  function quickSlots() {
    fetch("/api/slots").then(function (r) { return r.json(); }).then(function (s) {
      var box = $("#bandSlots");
      var firstFree = (s.slots || []).filter(function (x) { return !x.full; })[0];
      $("#sSlot").textContent = s.asap ? "Pickup right now" : firstFree ? "Next pickup " + (s.day.label === "today" ? "" : cap(s.day.label) + " ") + firstFree.label : "No pickup times left";
      if (s.paused || (!s.asap && !s.slots.length)) { box.innerHTML = '<p class="fine">' + esc(s.message || "There are no pickup times left right now.") + "</p>"; return; }
      var open = s.slots.filter(function (x) { return !x.full; }).slice(0, 6);
      box.innerHTML = (s.asap ? '<button type="button" class="qslot asap" data-asap="1">As soon as possible, about ' + s.asap.waitMin + " min</button>" : "") +
        (s.day.label !== "today" || !s.asap ? '<p class="qday">' + esc(cap(s.day.label)) + "</p>" : "") +
        open.map(function (x) { return '<button type="button" class="qslot" data-day="' + s.day.date + '" data-min="' + x.min + '">' + x.label + "</button>"; }).join("");
      markQuick();
    }).catch(function () { $("#bandSlots").innerHTML = '<p class="fine">Pickup times will show at checkout.</p>'; $("#sSlot").textContent = "Pick a time at checkout"; });
  }
  function markQuick() {
    $$(".qslot").forEach(function (b) {
      var on = !!preferred && (preferred.asap ? !!b.dataset.asap : b.dataset.day === preferred.day && Number(b.dataset.min) === preferred.min);
      b.setAttribute("aria-pressed", String(on));
    });
  }
  $("#bandSlots").addEventListener("click", function (e) {
    var b = e.target.closest(".qslot"); if (!b) return;
    preferred = b.dataset.asap ? { asap: true } : { day: b.dataset.day, min: Number(b.dataset.min) };
    FF.store.set("ff-when", preferred); markQuick();
    $("#bandNote").textContent = "Saved. Now choose your food, and we'll use this time at checkout.";
  });

  /* ---------- header link highlight ---------- */
  var links = $$(".links a");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "/#" + e.target.id); }); }); }, { rootMargin: "-40% 0px -55% 0px" });
    links.forEach(function (a) { var el = document.getElementById(a.getAttribute("href").replace("/#", "")); if (el) io.observe(el); });
  }
})();
