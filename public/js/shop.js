/* Fieldfare shop core, shared by the home page and the dish pages:
   menu data, product cards, quick add, the order drawer and checkout. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var gbp = function (p) { return "£" + (p / 100).toFixed(2); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var ic = function (n) { return '<svg class="i" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
  var openD = function (d) { if (typeof d.showModal === "function") { if (!d.open) d.showModal(); } else d.setAttribute("open", ""); };
  var shut = function (d) { if (typeof d.close === "function") d.close(); else d.removeAttribute("open"); };
  var toastT;
  function toast(msg) { var t = $("#toast"); if (!t) return; t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("show"); }, 2600); }

  var FF = window.FF = { $: $, $$: $$, gbp: gbp, esc: esc, ic: ic, cap: cap, store: store, openD: openD, shut: shut, toast: toast, ITEMS: {}, SOLD: {}, OPTS: {}, SECTION_OF: {}, DATA: null };
  var waiting = [], failing = [], didFail = false;
  FF.ready = function (fn) { if (FF.DATA) fn(FF.DATA); else waiting.push(fn); };
  FF.fail = function (fn) { if (didFail) fn(); else failing.push(fn); };

  var order = store.get("ff-order", []);
  var info = store.get("ff-details", { name: "", phone: "", email: "" });
  info.notes = "";

  /* ---------- load the menu and today's status ---------- */
  function load() {
    fetch("/api/bootstrap", { headers: { accept: "application/json" } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        FF.OPTS = d.options;
        d.menu.forEach(function (s) { s.items.forEach(function (it) { FF.ITEMS[it.id] = it; FF.SECTION_OF[it.id] = s; }); });
        FF.SOLD = {}; d.soldOut.forEach(function (id) { FF.SOLD[id] = true; });
        FF.DATA = d;
        announce(d.status);
        var fh = $("#fHours");
        if (fh) fh.innerHTML = d.status.hours.map(function (x) { return "<li>" + esc(x.day) + ", " + esc(x.hours === "Closed" ? "closed" : x.hours) + "</li>"; }).join("");
        // Drop anything from a saved order that has since sold out or left the menu.
        var before = order.length;
        order = order.filter(function (l) { return FF.ITEMS[l.id] && !FF.SOLD[l.id]; });
        if (order.length !== before) { save(); toast("Something in your saved order has sold out, so we removed it."); }
        bar();
        waiting.splice(0).forEach(function (fn) { fn(d); });
      })
      .catch(function () { didFail = true; failing.splice(0).forEach(function (fn) { fn(); }); });
  }

  /* ---------- announcement bar ---------- */
  function announce(st) {
    var a = $("#annText"); if (!a) return;
    if (st.paused) a.textContent = st.label;
    else if (st.asapOpen) a.textContent = "Open now · Food ready in about " + st.waitMin + " minutes · Pay when you collect";
    else a.textContent = st.label.replace(/\.\s*$/, "").split(". ").join(" · ") + (st.orderDay ? " · Order ahead for " + st.orderDay.label : "") + " · Pay when you collect";
  }

  /* ---------- product cards ---------- */
  FF.tagHtml = function (t, flag) { return (flag ? '<span class="tag flag">' + esc(flag) + "</span>" : "") + t.map(function (x) { return '<span class="tag' + (x === "Spicy" ? " hot" : "") + '">' + esc(x) + "</span>"; }).join(""); };
  FF.card = function (it, o) {
    o = o || {};
    var sold = !!FF.SOLD[it.id], url = "/menu/" + it.id, choose = it.options.length > 0;
    var badge = sold ? '<span class="badge out">Sold out</span>' : it.flag ? '<span class="badge' + (it.flag === "New" ? " new" : "") + '">' + esc(it.flag) + "</span>" : "";
    var add = sold ? '<button class="pc-add" type="button" disabled aria-label="' + esc(it.name) + ' is sold out for today">' + ic("x") + "</button>"
      : '<button class="pc-add" type="button" data-add="' + it.id + '" aria-label="' + (choose ? "Choose options for " : "Add to order: ") + esc(it.name) + '" title="' + (choose ? "Choose options" : "Add to order") + '">' + ic("plus") + "</button>";
    // The + sits on the photo's corner, like a shop's quick-add button; name, price and labels sit underneath.
    return '<article class="pcard' + (sold ? " is-sold" : "") + '" data-tags="' + esc(it.tags.join("|")) + '">' +
      '<div class="pc-media"><img src="' + (o.img || it.img) + '" alt="" loading="lazy" width="600" height="600">' + badge + add + "</div>" +
      '<div class="pc-info"><div class="pc-head"><h3 class="pc-title"><a href="' + url + '">' + esc(it.name) + '</a></h3><span class="price">' + gbp(it.price) + "</span></div>" +
      (it.tags.length ? '<p class="pc-tags">' + it.tags.map(esc).join(" · ") + "</p>" : "") + "</div>" +
      "</article>";
  };

  /* ---------- options, quantity and the add button (dish page, featured dish, quick add) ---------- */
  FF.optsHtml = function (it, px) {
    return it.options.map(function (gid, gi) {
      var g = FF.OPTS[gid], one = g.type === "one";
      return '<fieldset class="opt ' + (one ? "pills" : "checks") + '"><legend>' + esc(g.legend) + (g.hint ? " <small>" + esc(g.hint) + "</small>" : "") + '</legend><div class="opt-list">' + g.choices.map(function (c, ci) {
        var id = px + "o" + gi + "_" + ci, def = one && ci === 0;
        return '<label class="' + (one ? "pill" : "choice") + '" for="' + id + '"><input id="' + id + '" type="' + (one ? "radio" : "checkbox") + '" name="' + px + "g" + gi + '" value="' + c.id + '" data-g="' + g.id + '" data-p="' + c.price + '" data-l="' + esc(c.label) + '" data-def="' + (def ? 1 : 0) + '"' + (def ? " checked" : "") + "><span>" + esc(c.label) + "</span>" + (c.price ? '<em>+' + gbp(c.price) + "</em>" : "") + "</label>";
      }).join("") + "</div></fieldset>";
    }).join("");
  };
  FF.chosen = function (root) {
    var out = {}, extra = 0, labels = [];
    $$("input:checked", root).forEach(function (i) {
      if (!i.dataset.g) return;
      var g = i.dataset.g; (out[g] = out[g] || []).push(i.value); extra += Number(i.dataset.p) || 0;
      if (i.dataset.def !== "1") labels.push(i.dataset.l);
    });
    return { options: out, extra: extra, labels: labels };
  };
  /** Puts the options, a quantity stepper and "Add to order" into root. */
  FF.mountBuy = function (root, it, px, onAdded) {
    if (FF.SOLD[it.id]) { root.innerHTML = '<div class="notice">' + ic("alert") + "<span>" + esc(it.name) + " has sold out for today. Please choose something else.</span></div>"; root.onclick = root.onchange = null; return; }
    root.innerHTML = (it.options.length ? '<div class="buy-opts">' + FF.optsHtml(it, px) + "</div>" : "") +
      '<div class="buy-row"><div class="qty"><button type="button" data-q="-1" aria-label="One less">−</button><output aria-live="polite">1</output><button type="button" data-q="1" aria-label="One more">+</button></div>' +
      '<button class="btn btn-dark buy-add" type="button">Add to order · <span class="buy-total"></span></button></div>';
    var qty = 1;
    function refresh() {
      var c = FF.chosen(root);
      $("output", root).textContent = qty;
      $(".buy-total", root).textContent = gbp((it.price + c.extra) * qty);
      $('[data-q="-1"]', root).disabled = qty <= 1; $('[data-q="1"]', root).disabled = qty >= 10;
    }
    root.onchange = refresh;
    root.onclick = function (e) {
      var q = e.target.closest("[data-q]");
      if (q) { qty = Math.min(10, Math.max(1, qty + Number(q.dataset.q))); refresh(); return; }
      if (e.target.closest(".buy-add")) { FF.add(it, qty, FF.chosen(root)); qty = 1; refresh(); if (onAdded) onAdded(); }
    };
    refresh();
  };

  /* ---------- quick add: straight in, or a small pop-up when the dish has options ---------- */
  var dlg = $("#dish");
  function quickView(it) {
    if (!dlg) { location.href = "/menu/" + it.id; return; }
    var im = $("#dImg"); im.src = it.img; im.alt = it.name;
    $("#dTitle").textContent = it.name; $("#dDesc").textContent = it.desc; $("#dPrice").textContent = gbp(it.price);
    $("#dTags").innerHTML = FF.tagHtml(it.tags, it.flag);
    $("#dAll").innerHTML = "<b>Allergens:</b> contains " + esc(it.allergens) + ".";
    $("#dMore").href = "/menu/" + it.id;
    FF.mountBuy($("#dBuy"), it, "q", function () { shut(dlg); });
    openD(dlg); $(".dbody", dlg).scrollTop = 0; $(".dwrap", dlg).scrollTop = 0;
  }
  FF.quickView = quickView;
  if (dlg) {
    $("#dClose").addEventListener("click", function () { shut(dlg); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) shut(dlg); });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-add]"); if (!b || b.disabled) return;
    var it = FF.ITEMS[b.dataset.add]; if (!it || FF.SOLD[it.id]) return;
    if (it.options.length) quickView(it); else FF.add(it, 1, { options: {}, extra: 0, labels: [] });
  });

  /* ---------- the order (cart) ---------- */
  function save() { store.set("ff-order", order); }
  var count = function () { return order.reduce(function (a, l) { return a + l.qty; }, 0); };
  var total = function () { return order.reduce(function (a, l) { return a + l.unit * l.qty; }, 0); };
  FF.add = function (it, qty, c) {
    var key = JSON.stringify(c.options), same = order.filter(function (l) { return l.id === it.id && JSON.stringify(l.options) === key; })[0];
    if (same) same.qty = Math.min(10, same.qty + qty);
    else order.push({ id: it.id, qty: qty, options: c.options, labels: c.labels, unit: it.price + c.extra });
    save(); bar(); openPanel(qty + " × " + it.name);
  };

  var panel = $("#panel"), pn = $("#pn"), step = "order", slots = null, when = null, busy = false, whenMsg = "", showAll = false, added = "";
  function bar() {
    var n = count();
    $$(".js-count").forEach(function (el) { el.textContent = n; el.hidden = n === 0; });
    var ob = $("#obar"); if (!ob) return;
    $("#oItems").textContent = n + (n === 1 ? " item" : " items"); $("#oTotal").textContent = gbp(total());
    ob.classList.toggle("show", n > 0 && !(panel && panel.open));
  }
  FF.bar = bar;
  function stepper(k) { var s = ["Your order", "Your details", "Confirmed"], ix = { order: 0, details: 1 }[k]; return '<div class="stepper">' + s.map(function (t, i) { return '<span class="' + (i <= ix ? "on" : "") + '">' + t + "</span>"; }).join("") + "</div>"; }
  function head(title, back) { return "<header>" + (back ? '<button type="button" class="back" data-go="' + back + '">' + ic("arrow") + "Back</button>" : '<h3 id="pTitle">' + title + "</h3>") + '<button class="x" type="button" data-close aria-label="Close">' + ic("x") + "</button></header>" + (back ? '<h3 id="pTitle">' + title + "</h3>" : ""); }
  function draw() {
    var n = count();
    if (step === "order") {
      pn.innerHTML = head("Your order" + (n ? ' <small>' + n + (n === 1 ? " item" : " items") + "</small>" : "")) +
        (added ? '<p class="added" role="status">' + ic("check") + "<span>" + esc(added) + " added</span></p>" : "") +
        (n ? '<ul class="lines">' + order.map(function (l, i) {
          var it = FF.ITEMS[l.id];
          return '<li><a href="/menu/' + it.id + '" tabindex="-1" aria-hidden="true"><img src="' + it.img + '" alt=""></a><div><a class="ln" href="/menu/' + it.id + '">' + esc(it.name) + "</a><small>" + esc(l.labels.join(", ") || "As it comes") + " · " + gbp(l.unit) + '</small><div class="lq"><div class="qty sm"><button type="button" data-dec="' + i + '" aria-label="One less ' + esc(it.name) + '">−</button><output>' + l.qty + '</output><button type="button" data-inc="' + i + '" aria-label="One more ' + esc(it.name) + '"' + (l.qty >= 10 ? " disabled" : "") + '>+</button></div><button class="rm" type="button" data-rm="' + i + '">Remove</button></div></div><span class="price">' + gbp(l.unit * l.qty) + "</span></li>";
        }).join("") + "</ul>" : '<div class="empty">' + ic("bag") + "<b>Your order is empty</b><span>Add something from the menu to get started.</span></div>") +
        '<div class="pfoot"><div class="tot"><span>Total to pay at pickup</span><b>' + gbp(total()) + '</b></div><p class="fine">Prices include VAT. Nothing is charged online; pay by card or cash when you collect.</p>' +
        (n ? '<button class="btn btn-primary wide" type="button" data-go="details">Continue to checkout ' + ic("arrow") + '</button><a class="view-cart" href="/cart">View cart</a>' : '<button class="btn btn-dark wide" type="button" data-browse>Browse the menu</button>') + "</div>";
      return;
    }
    var slotHtml;
    if (!slots) slotHtml = '<p class="loading">Finding pickup times…</p>';
    else if (slots.paused || (!slots.asap && !slots.slots.length)) slotHtml = '<div class="notice">' + ic("alert") + "<span>" + esc(slots.message || "There are no pickup times left right now. Please check back later.") + "</span></div>";
    else {
      var dayName = slots.day.label === "today" ? "Later today" : cap(slots.day.label);
      slotHtml = '<div class="slots" role="group" aria-label="Pickup time">' +
        (slots.asap ? '<button type="button" class="slot slot-asap" data-asap="1" aria-pressed="' + (when && when.asap ? "true" : "false") + '">As soon as possible<small>about ' + slots.asap.waitMin + " minutes</small></button>" : "") +
        '</div><p class="slothead">' + esc(dayName) + '</p><div class="slots" role="group" aria-label="' + esc(dayName) + '">' +
        slots.slots.map(function (s, i) {
          var tooSmall = !s.full && s.left < n, on = when && !when.asap && when.min === s.min;
          var hide = !showAll && i >= 9 && !on;
          return '<button type="button" class="slot" data-min="' + s.min + '" aria-pressed="' + on + '"' + (s.full || tooSmall ? " disabled" : "") + (hide ? " hidden" : "") + ">" + s.label + "<small>" + (s.full ? "Fully booked" : tooSmall ? "Not enough room" : s.left <= 4 ? "Almost full" : "") + "</small></button>";
        }).join("") + "</div>" +
        (!showAll && slots.slots.length > 9 ? '<button type="button" class="back" data-more="1" style="margin-top:4px">Show later times</button>' : "");
    }
    pn.innerHTML = head("Your details", "order") + stepper("details") +
      '<div class="field"><span style="font-weight:600;font-size:14.5px">When would you like to collect?</span>' + slotHtml + '<p class="err" id="eWhen"' + (whenMsg ? "" : " hidden") + ">" + esc(whenMsg) + "</p></div>" +
      '<div class="field"><label for="fName">Your name</label><input id="fName" autocomplete="given-name" maxlength="60" value="' + esc(info.name) + '" placeholder="We\'ll call this out when it\'s ready"><p class="err" id="eName" hidden></p></div>' +
      '<div class="field"><label for="fPhone">Phone number</label><input id="fPhone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" value="' + esc(info.phone) + '" placeholder="07123 456789"><p class="err" id="ePhone" hidden></p></div>' +
      '<div class="field"><label for="fEmail">Email <small>(optional, for updates and your receipt)</small></label><input id="fEmail" type="email" autocomplete="email" maxlength="120" value="' + esc(info.email) + '"><p class="err" id="eEmail" hidden></p></div>' +
      '<div class="field"><label for="fNotes">Notes for the kitchen <small>(optional)</small></label><textarea id="fNotes" maxlength="300" placeholder="Allergies or anything else we should know">' + esc(info.notes) + "</textarea></div>" +
      '<div class="tot"><span>' + n + (n === 1 ? " item" : " items") + ", pay at pickup</span><b>" + gbp(total()) + "</b></div>" +
      '<p class="notice err form-error" id="eForm" hidden></p>' +
      '<button class="btn btn-primary wide" type="button" id="place"' + (busy ? " disabled" : "") + ">" + (busy ? "Sending your order…" : "Place order") + '</button><p class="fine">By placing your order you agree to collect and pay for it at the counter. See our <a href="/terms" target="_blank" style="text-decoration:underline">ordering terms</a> and <a href="/privacy" target="_blank" style="text-decoration:underline">privacy policy</a>.</p>';
  }
  function loadSlots() {
    slots = null; draw();
    fetch("/api/slots").then(function (r) { return r.json(); }).then(function (s) {
      slots = s;
      if (when && when.asap && !s.asap) when = null;
      if (when && !when.asap && !(s.day && s.day.date === when.day && s.slots.some(function (x) { return x.min === when.min && !x.full && x.left >= count(); }))) when = null;
      // Use the time picked in the order-ahead section, if it is still free and big enough.
      var preferred = store.get("ff-when", null);
      if (!when && preferred) {
        if (preferred.asap && s.asap) when = { asap: true };
        else if (!preferred.asap && s.day && s.day.date === preferred.day && s.slots.some(function (x) { return x.min === preferred.min && !x.full && x.left >= count(); })) {
          when = { day: preferred.day, min: preferred.min };
          showAll = showAll || s.slots.findIndex(function (x) { return x.min === preferred.min; }) >= 9;
        }
      }
      if (!when && s.asap) when = { asap: true };
      if (step === "details") draw();
    }).catch(function () { slots = { paused: true, message: "We couldn't load pickup times. Please check your connection and try again.", slots: [] }; if (step === "details") draw(); });
  }
  function saveInfo() { ["Name", "Phone", "Email", "Notes"].forEach(function (k) { var el = document.getElementById("f" + k); if (el) info[k.toLowerCase()] = el.value; }); store.set("ff-details", { name: info.name, phone: info.phone, email: info.email }); }
  function showErr(field, msg) {
    var map = { name: ["eName", "fName"], phone: ["ePhone", "fPhone"], email: ["eEmail", "fEmail"], when: ["eWhen"] };
    ["eName", "ePhone", "eEmail", "eWhen", "eForm"].forEach(function (id) { var e = document.getElementById(id); if (e) e.hidden = true; });
    ["fName", "fPhone", "fEmail"].forEach(function (id) { var e = document.getElementById(id); if (e) e.removeAttribute("aria-invalid"); });
    var m = map[field] || ["eForm"], e = document.getElementById(m[0]);
    e.textContent = msg; e.hidden = false;
    if (m[1]) { var inp = document.getElementById(m[1]); inp.setAttribute("aria-invalid", "true"); inp.focus(); } else e.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  function place() {
    saveInfo();
    if (!info.name.trim()) return showErr("name", "Please add your name so we know whose order it is.");
    if (!/^(\+44\s?|0)\d[\d\s]{8,12}$/.test(info.phone.trim())) return showErr("phone", "Please add a UK phone number, in case we need to reach you.");
    if (info.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(info.email.trim())) return showErr("email", "That email address doesn't look quite right.");
    if (!when) return showErr("when", "Please choose when you'd like to collect.");
    busy = true; $("#place").disabled = true; $("#place").textContent = "Sending your order…";
    var payload = { name: info.name, phone: info.phone, email: info.email, notes: info.notes, when: when.asap ? { asap: true } : { day: when.day, min: when.min }, lines: order.map(function (l) { return { id: l.id, qty: l.qty, options: l.options }; }) };
    fetch("/api/orders", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        busy = false;
        if (res.ok && res.d.token) {
          var mine = store.get("ff-mine", []); mine.unshift({ token: res.d.token, number: res.d.number, at: Date.now() }); store.set("ff-mine", mine.slice(0, 5));
          order = []; save(); location.href = "/order/" + res.d.token; return;
        }
        $("#place").disabled = false; $("#place").textContent = "Place order";
        // A slot can fill up while you check out. Keep the message on screen while fresh times load.
        if (res.d.field === "when") { whenMsg = res.d.error + " We've refreshed the times below."; when = null; saveInfo(); loadSlots(); return; }
        showErr(res.d.field, res.d.error || "Something went wrong. Please try again.");
      })
      .catch(function () { busy = false; $("#place").disabled = false; $("#place").textContent = "Place order"; showErr(null, "We couldn't send your order. Please check your connection and try again."); });
  }
  function openPanel(justAdded) {
    if (!panel) return;
    step = "order"; whenMsg = ""; showAll = false; added = typeof justAdded === "string" ? justAdded : "";
    draw(); openD(panel); pn.scrollTop = 0; bar();
  }
  FF.openPanel = openPanel;
  if (panel) {
    $$(".js-open-order").forEach(function (b) { b.addEventListener("click", function () { openPanel(); }); });
    panel.addEventListener("close", bar);
    panel.addEventListener("input", function (e) {
      var el = e.target; if (!el.id || el.getAttribute("aria-invalid") !== "true") return;
      el.removeAttribute("aria-invalid");
      var err = document.getElementById("e" + el.id.slice(1)); if (err) err.hidden = true;
    });
    panel.addEventListener("click", function (e) {
      if (e.target === panel) { if (step === "details") saveInfo(); shut(panel); return; }
      var t = e.target.closest("button"); if (!t || t.disabled) return;
      if (t.hasAttribute("data-close")) { if (step === "details") saveInfo(); shut(panel); return; }
      if (t.hasAttribute("data-browse")) { shut(panel); if (document.getElementById("menu")) document.getElementById("menu").scrollIntoView({ behavior: "smooth" }); else location.href = "/menu"; return; }
      if (t.dataset.rm !== undefined) { order.splice(+t.dataset.rm, 1); added = ""; save(); draw(); bar(); return; }
      if (t.dataset.inc !== undefined) { var a = order[+t.dataset.inc]; a.qty = Math.min(10, a.qty + 1); added = ""; save(); draw(); bar(); return; }
      if (t.dataset.dec !== undefined) { var b = order[+t.dataset.dec]; if (b.qty > 1) b.qty--; else order.splice(+t.dataset.dec, 1); added = ""; save(); draw(); bar(); return; }
      if (t.dataset.go) { if (step === "details") saveInfo(); step = t.dataset.go; added = ""; if (step === "details") loadSlots(); else draw(); pn.scrollTop = 0; return; }
      if (t.dataset.more) { saveInfo(); showAll = true; draw(); return; }
      if (t.dataset.asap) { saveInfo(); when = { asap: true }; whenMsg = ""; draw(); return; }
      if (t.dataset.min) { saveInfo(); when = { day: slots.day.date, min: Number(t.dataset.min) }; whenMsg = ""; draw(); return; }
      if (t.id === "place") place();
    });
  }

  /* ---------- mailing list ---------- */
  var nl = $("#nl");
  if (nl) nl.addEventListener("submit", function (e) {
    e.preventDefault();
    var msg = $("#nlMsg"), email = $("#nlEmail").value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = "Please check your email address."; return; }
    msg.textContent = "Adding you…";
    fetch("/api/newsletter", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: email }) })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d.ok) { msg.textContent = "Thanks, you're on the list."; $("#nlEmail").value = ""; } else msg.textContent = d.error || "That didn't work. Please try again."; })
      .catch(function () { msg.textContent = "No connection. Please try again."; });
  });

  /* ---------- soft fade-up as sections scroll into view ---------- */
  var REVEAL = ".row-head,.tile,.mcard,.pcard,.wcard,.iwt-media,.iwt-tx,.feat-media,.feat-info,.steps4 li,.gallery figure,.vcard,.qa,.phead-tx,.phead-media,.cta-in,.signup-in,.strip li";
  var calm = !("IntersectionObserver" in window) || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var rio = calm ? null : new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("seen"); rio.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" });
  FF.reveal = function () {
    if (calm) return;
    $$(REVEAL).forEach(function (el) {
      if (el.classList.contains("rv") || el.closest("dialog")) return;
      // Stagger cards that sit side by side.
      var sib = [].slice.call(el.parentElement.children).indexOf(el);
      el.style.transitionDelay = Math.min(sib % 4, 3) * 70 + "ms";
      el.classList.add("rv"); rio.observe(el);
    });
  };
  document.documentElement.classList.toggle("motion", !calm);
  FF.reveal();

  /* ---------- search: dishes appear as you type ---------- */
  var sd = $("#searchd");
  if (sd) {
    var q = $("#q"), res = $("#searchRes");
    var showResults = function () {
      var term = q.value.trim().toLowerCase();
      if (!FF.DATA) { res.innerHTML = '<p class="fine">Loading the menu…</p>'; return; }
      if (!term) {
        res.innerHTML = '<p class="search-hint">Popular: ' + ["Turkish eggs", "Jollof rice", "Breakfast burrito", "Bibimbap", "Flat white"].map(function (t) { return '<button type="button" class="search-chip" data-q="' + esc(t) + '">' + esc(t) + "</button>"; }).join("") + "</p>";
        return;
      }
      var hits = Object.keys(FF.ITEMS).map(function (k) { return FF.ITEMS[k]; }).filter(function (it) {
        return (it.name + " " + it.desc + " " + it.tags.join(" ") + " " + FF.SECTION_OF[it.id].name).toLowerCase().indexOf(term) >= 0;
      }).slice(0, 8);
      res.innerHTML = hits.length ? '<p class="search-count">' + hits.length + (hits.length === 1 ? " dish" : " dishes") + '</p><ul class="search-list">' + hits.map(function (it) {
        return '<li><a href="/menu/' + it.id + '"><img src="' + it.img + '" alt="" loading="lazy"><span><b>' + esc(it.name) + "</b><small>" + esc(FF.SECTION_OF[it.id].name) + (FF.SOLD[it.id] ? " · Sold out today" : "") + '</small></span><span class="price">' + gbp(it.price) + "</span></a></li>";
      }).join("") + "</ul>" : '<p class="search-empty">No dishes match "' + esc(q.value.trim()) + '". Try eggs, rice, coffee or vegan.</p>';
    };
    $("#searchBtn").addEventListener("click", function () { openD(sd); q.value = ""; showResults(); q.focus(); });
    q.addEventListener("input", showResults);
    sd.addEventListener("click", function (e) {
      if (e.target === sd || e.target.closest("[data-close-search]")) { shut(sd); return; }
      var chip = e.target.closest("[data-q]"); if (chip) { q.value = chip.dataset.q; showResults(); q.focus(); }
    });
  }

  /* ---------- cart page (/cart) ---------- */
  var cartPage = $("#cartPage");
  function drawCartPage() {
    if (!cartPage || !FF.DATA) return;
    var n = count();
    if (!n) { cartPage.innerHTML = '<div class="empty">' + ic("bag") + '<b>Your order is empty</b><span>Add something from the menu to get started.</span><a class="btn btn-primary" href="/menu">Browse the menu</a></div>'; return; }
    cartPage.innerHTML = '<div class="cartp-lines"><div class="cartp-head"><span>Dish</span><span>Quantity</span><span>Total</span></div>' + order.map(function (l, i) {
      var it = FF.ITEMS[l.id];
      return '<div class="cartp-row"><a class="cartp-dish" href="/menu/' + it.id + '"><img src="' + it.img + '" alt=""><span><b>' + esc(it.name) + "</b><small>" + esc(l.labels.join(", ") || "As it comes") + " · " + gbp(l.unit) + '</small></span></a><div class="lq"><div class="qty sm"><button type="button" data-cdec="' + i + '" aria-label="One less ' + esc(it.name) + '">−</button><output>' + l.qty + '</output><button type="button" data-cinc="' + i + '" aria-label="One more ' + esc(it.name) + '"' + (l.qty >= 10 ? " disabled" : "") + '>+</button></div><button class="rm" type="button" data-crm="' + i + '">Remove</button></div><span class="price">' + gbp(l.unit * l.qty) + "</span></div>";
    }).join("") + '</div><aside class="cartp-sum"><div class="tot"><span>Total to pay at pickup</span><b>' + gbp(total()) + '</b></div><p class="fine">Prices include VAT. Nothing is charged online; pay by card or cash when you collect.</p><button class="btn btn-primary wide" type="button" data-checkout>Check out ' + ic("arrow") + '</button><a class="link-arrow" href="/menu">Keep browsing ' + ic("arrow") + "</a></aside>";
  }
  FF.ready(drawCartPage);
  if (cartPage) cartPage.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t || t.disabled) return;
    if (t.dataset.cinc !== undefined) { var a = order[+t.dataset.cinc]; a.qty = Math.min(10, a.qty + 1); }
    else if (t.dataset.cdec !== undefined) { var b = order[+t.dataset.cdec]; if (b.qty > 1) b.qty--; else order.splice(+t.dataset.cdec, 1); }
    else if (t.dataset.crm !== undefined) order.splice(+t.dataset.crm, 1);
    else if (t.hasAttribute("data-checkout")) { FF.openPanel(); step = "details"; loadSlots(); pn.scrollTop = 0; return; }
    else return;
    save(); bar(); drawCartPage();
  });
  if (panel) panel.addEventListener("close", drawCartPage);

  /* ---------- phone menu ---------- */
  var navd = $("#navd");
  if (navd) {
    $("#navBtn").addEventListener("click", function () { openD(navd); });
    navd.addEventListener("click", function (e) { if (e.target === navd || e.target.closest("[data-close-nav]")) shut(navd); });
  }

  bar(); load();
})();
