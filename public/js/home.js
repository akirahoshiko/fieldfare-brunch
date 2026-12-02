/* Page sections shared by the home, menu, menu-section, order-ahead, about and visit pages.
   Each part only runs when its section is on the page. The order itself lives in shop.js. */
(function () {
  "use strict";
  var FF = window.FF, $ = FF.$, $$ = FF.$$, esc = FF.esc, ic = FF.ic, gbp = FF.gbp, cap = FF.cap;
  var FEATURED = { id: "turkish-eggs", img: "/img/shak1.jpg" };

  FF.fail(function () {
    var msg = '<div class="notice err">' + ic("alert") + '<span>We couldn\'t load the menu just now. Please check your connection and <a href="" style="text-decoration:underline">try again</a>.</span></div>';
    if ($("#menuTiles")) $("#menuTiles").innerHTML = msg;
    if ($("#secGrid")) $("#secGrid").innerHTML = msg;
    if ($("#heroStatus")) $("#heroStatus").innerHTML = '<span>Opening hours are on our <a href="/visit" style="text-decoration:underline">Visit page</a>.</span>';
    if ($("#feat")) $("#feat").hidden = true;
  });

  FF.ready(function (d) {
    var st = d.status;
    if ($("#heroStatus")) heroStatus(st);
    if ($("#sWait")) strip(st);
    if ($("#hours")) hoursList(st);
    if ($("#lastOrder")) $("#lastOrder").textContent = st.lastOrderNote;
    if ($("#todayHours")) todayHours(st);
    if ($("#tiles")) $("#tiles").innerHTML = d.menu.map(tile).join("");
    if ($("#feat")) featured();
    if ($("#menuNotice")) $("#menuNotice").innerHTML = st.paused ? '<div class="notice" style="margin-bottom:24px">' + ic("alert") + "<span>" + esc(st.label) + " You can still look through the menu.</span></div>" : "";
    if ($("#menuTiles")) menuTiles(d.menu);
    if ($("#secGrid")) sectionPage(d.menu);
    if ($("#bandSlots") || $("#sSlot")) quickSlots();
    FF.reveal();
  });

  /* ---------- opening status ---------- */
  function heroStatus(st) {
    var h = $("#heroStatus");
    if (st.paused) h.innerHTML = '<span><span class="closed"></span>' + esc(st.label) + "</span>";
    else if (st.asapOpen) h.innerHTML = '<span><span class="live"></span>Open now, food ready in about ' + st.waitMin + " minutes</span><span>" + ic("clock") + "Today until " + esc(st.closesAt) + "</span>";
    else h.innerHTML = '<span><span class="closed"></span>' + esc(st.label) + "</span>" + (st.orderDay ? "<span>" + ic("clock") + "You can order ahead for " + esc(st.orderDay.label) + "</span>" : "");
  }
  function strip(st) {
    $("#sWait").textContent = st.asapOpen ? "Ready in about " + st.waitMin + " minutes" : st.paused ? "Ordering is paused" : "Order ahead";
    $("#sWaitSub").textContent = st.asapOpen ? "Cooked to order, or pick a later time" : "Pick a time that suits you";
    $$(".js-wait").forEach(function (el) { el.textContent = st.asapOpen ? "Ready in about " + st.waitMin + " minutes" : st.orderDay ? "Order ahead for " + st.orderDay.label : "Order ahead for pickup"; });
  }
  function hoursList(st) {
    $("#hours").innerHTML = st.hours.map(function (x) { return '<li class="' + (x.today ? "today " : "") + (x.hours === "Closed" ? "closed" : "") + '"><span>' + esc(x.day) + (x.today ? " (today)" : "") + "</span><span>" + esc(x.hours) + "</span></li>"; }).join("");
  }
  function todayHours(st) {
    var t = st.hours.filter(function (x) { return x.today; })[0];
    $("#todayHours").textContent = !t || t.hours === "Closed" ? "Closed today" : "Today, " + t.hours;
    $("#todaySub").textContent = st.paused ? st.label : st.asapOpen ? "Open now. Food ready in about " + st.waitMin + " minutes." : st.label;
  }

  /* ---------- menu sections ---------- */
  function tile(s) {
    return '<a class="tile" href="/menu/' + s.id + '"><span class="tile-media"><img src="' + s.cover + '" alt="" loading="lazy" width="600" height="800"></span><span class="tile-tx"><b>' + esc(s.name) + ic("arrow") + "</b><small>" + s.items.length + " dishes · " + esc(s.when) + '</small></span><span class="tile-go" aria-hidden="true">' + ic("arrow") + "</span></a>";
  }
  // The Menu page: one large card per menu.
  function menuTiles(menu) {
    $("#menuTiles").innerHTML = menu.map(function (s) {
      var open = s.items.filter(function (it) { return !FF.SOLD[it.id]; }).length;
      return '<a class="mcard" href="/menu/' + s.id + '"><span class="mcard-media"><img src="' + s.cover + '" alt="" loading="lazy" width="800" height="600"></span><span class="mcard-tx"><small>' + esc(s.when) + " · " + open + (open === 1 ? " dish" : " dishes") + "</small><b>" + esc(s.name) + "</b><span>" + esc(s.blurb) + '</span><em>View the menu ' + ic("arrow") + "</em></span></a>";
    }).join("");
  }
  // A menu section page, e.g. /menu/brunch.
  function sectionPage(menu) {
    var id = (location.pathname.split("/")[2] || "").toLowerCase();
    var sec = menu.filter(function (s) { return s.id === id; })[0];
    if (!sec) { $("#main").innerHTML = '<div class="in missing"><h1>We couldn\'t find that menu</h1><p class="lead">Everything we\'re cooking today is on the menu page.</p><a class="btn btn-dark" href="/menu">See the menu</a></div>'; return; }
    document.title = sec.name + " · Menu · Fieldfare";
    $("#sCrumb").textContent = sec.name; $("#sName").textContent = sec.name; $("#sWhen").textContent = sec.when; $("#sBlurb").textContent = sec.blurb;
    var im = $("#sImg"); im.src = sec.cover; im.alt = "";
    // Filter and sort, like a shop's collection page.
    function list() {
      var diet = $("#fDiet") ? $("#fDiet").value : "all", sort = $("#fSort") ? $("#fSort").value : "featured";
      var items = sec.items.filter(function (it) { return diet === "all" || it.tags.indexOf(diet) >= 0 || (diet === "Vegetarian" && it.tags.indexOf("Vegan") >= 0); }).slice();
      if (sort === "low") items.sort(function (a, b) { return a.price - b.price; });
      if (sort === "high") items.sort(function (a, b) { return b.price - a.price; });
      if (sort === "az") items.sort(function (a, b) { return a.name.localeCompare(b.name); });
      $("#sCount").textContent = items.length + (items.length === 1 ? " dish" : " dishes");
      $("#secGrid").innerHTML = items.length ? items.map(function (it) { return FF.card(it); }).join("") : '<p class="nomatch">No ' + esc(diet.toLowerCase()) + ' dishes on this menu today. <button type="button" class="link-btn" id="clearFilter">Show all dishes</button></p>';
      FF.reveal();
    }
    if ($("#fDiet")) {
      $("#fDiet").addEventListener("change", list);
      $("#fSort").addEventListener("change", list);
      $("#secGrid").addEventListener("click", function (e) { if (e.target.id === "clearFilter") { $("#fDiet").value = "all"; list(); } });
    }
    list();
    // The next four menus after this one, wrapping round, so each page suggests different ones.
    var at = menu.indexOf(sec), next = [];
    for (var k = 1; k < menu.length && next.length < 4; k++) next.push(menu[(at + k) % menu.length]);
    $("#moreTiles").innerHTML = next.map(tile).join("");
  }

  /* ---------- featured dish with its options right on the page ---------- */
  function featured() {
    var it = FF.ITEMS[FEATURED.id]; if (!it) { $("#feat").hidden = true; return; }
    $("#fImg").src = FEATURED.img; $("#fImg").alt = it.name;
    $("#fTags").innerHTML = FF.tagHtml(it.tags);
    $("#fName").textContent = it.name; $("#fPrice").textContent = gbp(it.price); $("#fDesc").textContent = it.desc;
    $("#fAll").innerHTML = "<b>Allergens:</b> contains " + esc(it.allergens) + ".";
    $("#fMore").href = "/menu/" + it.id;
    FF.mountBuy($("#fBuy"), it, "f");
  }

  /* ---------- quick pickup times ---------- */
  var preferred = FF.store.get("ff-when", null);
  function quickSlots() {
    fetch("/api/slots").then(function (r) { return r.json(); }).then(function (s) {
      var box = $("#bandSlots"), firstFree = (s.slots || []).filter(function (x) { return !x.full; })[0];
      if ($("#sSlot")) $("#sSlot").textContent = s.asap ? "Open now · ready in about " + s.asap.waitMin + " min" : firstFree ? "Next pickup: " + s.day.label + ", " + firstFree.label : "No pickup times left today";
      if (!box) return;
      if (s.paused || (!s.asap && !s.slots.length)) { box.innerHTML = '<p class="fine">' + esc(s.message || "There are no pickup times left right now.") + "</p>"; return; }
      var open = s.slots.filter(function (x) { return !x.full; }).slice(0, 6);
      box.innerHTML = (s.asap ? '<button type="button" class="qslot asap" data-asap="1">As soon as possible, about ' + s.asap.waitMin + " min</button>" : "") +
        (s.day.label !== "today" || !s.asap ? '<p class="qday">' + esc(cap(s.day.label)) + "</p>" : "") +
        open.map(function (x) { return '<button type="button" class="qslot" data-day="' + s.day.date + '" data-min="' + x.min + '">' + x.label + "</button>"; }).join("");
      markQuick();
    }).catch(function () {
      if ($("#bandSlots")) $("#bandSlots").innerHTML = '<p class="fine">Pickup times will show at checkout.</p>';
      if ($("#sSlot")) $("#sSlot").textContent = "Pick a time at checkout";
    });
  }
  function markQuick() {
    $$(".qslot").forEach(function (b) {
      var on = !!preferred && (preferred.asap ? !!b.dataset.asap : b.dataset.day === preferred.day && Number(b.dataset.min) === preferred.min);
      b.setAttribute("aria-pressed", String(on));
    });
  }
  if ($("#bandSlots")) $("#bandSlots").addEventListener("click", function (e) {
    var b = e.target.closest(".qslot"); if (!b) return;
    preferred = b.dataset.asap ? { asap: true } : { day: b.dataset.day, min: Number(b.dataset.min) };
    FF.store.set("ff-when", preferred); markQuick();
    $("#bandNote").textContent = "Saved. Now choose your food, and we'll use this time at checkout.";
  });
})();
