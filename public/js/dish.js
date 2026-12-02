/* One dish, laid out like a product page: photo, options, add to order, pickup info, more dishes. */
(function () {
  "use strict";
  var FF = window.FF, $ = FF.$, esc = FF.esc, ic = FF.ic, gbp = FF.gbp;
  var id = decodeURIComponent((location.pathname.split("/")[2] || "")).toLowerCase();

  function missing() {
    $("#main").innerHTML = '<div class="missing"><h1>We couldn\'t find that dish</h1><p class="lead">It may have left the menu. Everything we\'re cooking today is on the menu page.</p><a class="btn btn-dark" href="/menu">See the menu</a></div>';
  }
  FF.fail(function () {
    $("#pName").textContent = "We couldn't load this dish";
    $("#pBuy").innerHTML = '<div class="notice err">' + ic("alert") + '<span>Please check your connection and <a href="" style="text-decoration:underline">try again</a>.</span></div>';
    $("#pPickupSub").textContent = "Opening hours are on our Visit page.";
  });

  FF.ready(function (d) {
    var it = FF.ITEMS[id];
    if (!it) { missing(); return; }
    var sec = FF.SECTION_OF[id];
    document.title = it.name + " · Fieldfare";
    $("#crSec").textContent = sec.name; $("#crSec").href = "/menu/" + sec.id;
    $("#crName").textContent = it.name;
    var im = $("#pImg"); im.src = it.img; im.alt = it.name;
    $("#pTags").innerHTML = FF.tagHtml(it.tags, it.flag);
    $("#pName").textContent = it.name;
    $("#pPrice").textContent = gbp(it.price);
    $("#pDesc").textContent = it.desc;
    $("#pAll").textContent = "Contains " + it.allergens + ". Our kitchen also handles nuts, gluten and dairy, so if your allergy is severe, please talk to us before ordering.";
    FF.mountBuy($("#pBuy"), it, "p");

    var st = d.status, sub = $("#pPickupSub"), box = $("#pPickup");
    if (st.paused) { sub.textContent = st.label; box.querySelector("svg").innerHTML = '<use href="#i-alert"/>'; box.classList.add("off"); }
    else if (st.asapOpen) sub.textContent = "Usually ready in about " + st.waitMin + " minutes. Or pick a later time at checkout.";
    else { sub.textContent = st.label.replace(/\.\s*$/, "") + (st.orderDay ? ". You can order ahead for " + st.orderDay.label + "." : "."); box.querySelector("svg").innerHTML = "<use href=\"#i-clock\"/>"; box.classList.add("off"); }
    $("#fHours").innerHTML = st.hours.map(function (x) { return "<li>" + esc(x.day) + ", " + esc(x.hours === "Closed" ? "closed" : x.hours) + "</li>"; }).join("");

    // Four more dishes: the rest of this section first, then the other sections.
    var pool = sec.items.filter(function (x) { return x.id !== id && !FF.SOLD[x.id]; });
    d.menu.forEach(function (s) { if (s !== sec) s.items.forEach(function (x) { if (!FF.SOLD[x.id]) pool.push(x); }); });
    var pick = pool.slice(0, 4);
    if (pick.length) { $("#relGrid").innerHTML = pick.map(function (x) { return FF.card(x); }).join(""); $("#related").hidden = false; }
    FF.reveal();
  });
})();
