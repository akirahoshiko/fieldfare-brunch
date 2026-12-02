// Builds the customer pages in public/ from one shared template, so the header,
// footer, order drawer and quick-add pop-up stay identical on every page.
// Run with: npm run pages   (then check the pages, and commit the HTML it writes)
import { writeFileSync } from "node:fs";

const SITE = "https://fieldfare-brunch.peaceomachunyiejiga.workers.dev";
const NAV = [["/about", "About"], ["/menu", "Menu"], ["/pickup", "Order ahead"], ["/visit", "Visit"]];

const ICONS = {
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bag: '<path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  coin: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
  leaf: '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19 13 11"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="9" r="2.5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.01"/>',
  cup: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 3v3M12 3v3"/>',
  wheat: '<path d="M12 21V9"/><path d="M12 13c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4Zm0 0c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4Zm0-4c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4Zm0 0c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4Zm0 8c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4Zm0 0c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4Z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  pause: '<path d="M9 6v12M15 6v12"/>',
  play: '<path d="M8 5.5v13l11-6.5-11-6.5Z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  chef: '<path d="M7 14v6h10v-6"/><path d="M7 14a4 4 0 1 1 1.5-7.7A4 4 0 0 1 15.5 6.3 4 4 0 1 1 17 14Z"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16Z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  train: '<rect x="6" y="3" width="12" height="13" rx="3"/><path d="M6 11h12M9 20l-2 2M15 20l2 2M9 16v4M15 16v4"/>',
  paw: '<circle cx="7" cy="10" r="1.8"/><circle cx="17" cy="10" r="1.8"/><circle cx="10" cy="6" r="1.8"/><circle cx="14" cy="6" r="1.8"/><path d="M12 12c-3 0-5 3.5-5 5.5S9 20 12 20s5-.5 5-2.5S15 12 12 12Z"/>',
};
const i = (n) => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">\n${Object.entries(ICONS).map(([k, v]) => `  <symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join("\n")}\n</svg>`;

function head({ title, desc, path, preload }) {
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#14120F">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Fieldfare">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="en_GB">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap">
<link rel="stylesheet" href="/css/site.css">
<link rel="stylesheet" href="/css/shop.css">${preload ? `\n<link rel="preload" as="image" href="${preload}">` : ""}
</head>
<body>
${sprite}
`;
}

function header(active) {
  const links = NAV.map(([href, label]) => `<a href="${href}"${href === active ? ' aria-current="page"' : ""}>${label}</a>`).join("");
  return `<a class="skip" href="#main">Skip to content</a>
<div class="announce"><p class="in" id="annText">Pickup only on Church Street, N16 · Pay when you collect</p></div>

<header class="site-head">
  <div class="in">
    <button class="nav-btn" type="button" id="navBtn" aria-label="Open the menu" aria-controls="navd">${i("menu")}</button>
    <a class="logo" href="/"><b>Fieldfare</b><span>Stoke Newington</span></a>
    <nav class="links" aria-label="Main">${links}</nav>
    <div class="head-tools"><button class="icon-btn" type="button" id="searchBtn" aria-label="Search the menu" aria-controls="searchd">${i("search")}</button>
    <button class="cart-btn js-open-order" type="button" aria-label="Your order">${i("bag")}<span class="lbl">Your order</span><span class="bubble js-count" hidden>0</span></button></div>
  </div>
</header>

<dialog class="navd" id="navd" aria-label="Site menu">
  <div class="navd-in">
    <div class="navd-top"><a class="logo" href="/"><b>Fieldfare</b></a><button class="x" type="button" data-close-nav aria-label="Close the menu">${i("x")}</button></div>
    <nav aria-label="Site"><a href="/"${active === "/" ? ' aria-current="page"' : ""}>Home</a>${links}</nav>
    <a class="btn btn-primary wide" href="/menu">Order for pickup ${i("arrow")}</a>
    <p class="fine">Church Street, Stoke Newington, London N16. Pickup only, pay when you collect.</p>
  </div>
</dialog>

<dialog class="searchd" id="searchd" aria-label="Search the menu">
  <div class="in searchd-in">
    <div class="search-row">${i("search")}<label class="sr" for="q">Search the menu</label><input id="q" type="search" placeholder="Search dishes, e.g. eggs, jollof, latte" autocomplete="off" maxlength="40"><button class="x" type="button" data-close-search aria-label="Close search">${i("x")}</button></div>
    <div class="search-res" id="searchRes" aria-live="polite"></div>
  </div>
</dialog>
`;
}

const footer = `
<footer class="foot">
  <div class="in fgrid">
    <div class="fcol"><a class="logo" href="/"><b>Fieldfare</b></a><p>A small brunch kitchen on Church Street. Cooked to order, ready for pickup.</p></div>
    <div class="fcol"><h4>Explore</h4><ul><li><a href="/menu">Menu</a></li><li><a href="/pickup">Order ahead</a></li><li><a href="/about">About us</a></li><li><a href="/visit">Visit us</a></li><li><a href="/privacy">Privacy</a></li><li><a href="/terms">Ordering terms</a></li></ul></div>
    <div class="fcol"><h4>Opening hours</h4><ul id="fHours"><li>Wednesday to Sunday, 8am to 3pm</li><li>Monday and Tuesday, closed</li></ul></div>
    <div class="fcol"><h4>Find us</h4><ul><li>Church Street, Stoke Newington</li><li>London N16</li><li>Pickup only, pay when you collect</li></ul></div>
  </div>
  <div class="in fbot"><span>© 2026 Fieldfare · Church Street, Stoke Newington, London N16</span><span>Website by Peace Ejiga</span></div>
</footer>

<dialog class="dish" id="dish" aria-labelledby="dTitle">
  <div class="dwrap">
    <div class="dimg"><img id="dImg" alt=""></div>
    <div class="dbody">
      <button class="x" type="button" id="dClose" aria-label="Close">${i("x")}</button>
      <div class="tags" id="dTags"></div>
      <h3 id="dTitle">Dish</h3>
      <p class="feat-price" id="dPrice"></p>
      <p class="lead" id="dDesc"></p>
      <a class="link-arrow" id="dMore" href="/menu">See full details ${i("arrow")}</a>
      <p class="allergen" id="dAll"></p>
      <div class="buy" id="dBuy"></div>
    </div>
  </div>
</dialog>

<div class="obar" id="obar" role="status" aria-live="polite"><span class="sum"><span id="oItems">0 items</span><b id="oTotal">£0.00</b></span><button class="btn btn-primary sm js-open-order" type="button">View order</button></div>
<dialog class="panel" id="panel" aria-labelledby="pTitle"><div class="pn" id="pn"></div></dialog>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
`;

const scripts = (extra) => `<script src="/js/shop.js" defer></script>\n${extra.map((s) => `<script src="/js/${s}" defer></script>`).join("\n")}\n</body>\n</html>\n`;

const signup = `
  <section class="signup" aria-labelledby="nlTitle">
    <div class="in signup-in">
      <h2 id="nlTitle">Join our mailing list</h2>
      <p>New specials and the odd early opening. No spam.</p>
      <form class="nl" id="nl" novalidate><label class="sr" for="nlEmail">Email address</label><input id="nlEmail" type="email" autocomplete="email" placeholder="Your email" maxlength="120"><button class="btn btn-primary" type="submit">Join</button></form>
      <p class="nl-note">We only use your email for Fieldfare news. <a href="/privacy">Privacy</a></p>
      <p class="nl-msg" id="nlMsg" role="status" aria-live="polite"></p>
    </div>
  </section>`;

const ctaBand = (title, text, href, label) => `
  <section class="cta-band">
    <div class="in cta-in">
      <div><h2>${title}</h2><p>${text}</p></div>
      <a class="btn btn-dark" href="${href}">${label} ${i("arrow")}</a>
    </div>
  </section>`;

const pageHead = ({ eyebrow, h1, text, img, alt }) => `
  <section class="phead${img ? " has-img" : ""}">
    <div class="in phead-in">
      <div class="phead-tx">
        <nav class="crumbs" aria-label="You are here"><a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">${eyebrow}</span></nav>
        <h1>${h1}</h1>
        <p>${text}</p>
      </div>${img ? `\n      <figure class="phead-media"><img src="${img}" alt="${alt}" width="900" height="700" fetchpriority="high"></figure>` : ""}
    </div>
  </section>`;

const qa = (items) => `<div class="qa">\n${items.map(([q, a]) => `      <details><summary>${q}</summary><p>${a}</p></details>`).join("\n")}\n    </div>`;

const slotCard = `
      <div class="slot-card">
        <h3>When would you like it?</h3>
        <div class="qslots" id="bandSlots" role="group" aria-label="Pickup time"><p class="fine">Finding pickup times…</p></div>
        <p class="fine" id="bandNote">You can change this at checkout.</p>
      </div>`;

/* ---------------- pages ---------------- */
const pages = {};

pages["index.html"] = head({ title: "Fieldfare · Brunch in Stoke Newington", desc: "Fieldfare is a small brunch kitchen on Church Street, Stoke Newington. Order online for pickup and pay when you collect.", path: "/", preload: "/img/room.jpg" }) + header("/") + `
<main id="main">
  <!-- Slideshow -->
  <section class="slides" id="slides" aria-roledescription="carousel" aria-label="Fieldfare highlights">
    <div class="slides-track" id="slTrack">
      <div class="slide" role="group" aria-roledescription="slide" aria-label="1 of 3">
        <img src="/img/room.jpg" alt="Inside Fieldfare on a weekday morning" fetchpriority="high">
        <div class="in slide-in"><div class="banner-box">
          <span class="where">Stoke Newington, London N16</span>
          <h1>Brunch on Church Street, cooked to order</h1>
          <p>Eggs, fresh bakes and coffee. Order online, pick a time, and pay when you collect.</p>
          <div class="hrow"><a class="btn btn-primary" href="/menu">Order for pickup ${i("arrow")}</a></div>
        </div></div>
      </div>
      <div class="slide" role="group" aria-roledescription="slide" aria-label="2 of 3">
        <img src="/img/frenchtoast.jpg" alt="Brioche French toast with banana and blueberries" loading="lazy">
        <div class="in slide-in"><div class="banner-box">
          <span class="where">New on the menu</span>
          <h2 class="h1">Brioche French toast with caramelised banana</h2>
          <p>Thick-cut brioche, maple syrup and sea salt. Served every day until 2:30pm.</p>
          <div class="hrow"><a class="btn btn-primary" href="/menu/french-toast">Order it ${i("arrow")}</a><a class="btn btn-light" href="/menu">See the menu</a></div>
        </div></div>
      </div>
      <div class="slide" role="group" aria-roledescription="slide" aria-label="3 of 3">
        <img src="/img/buns.jpg" alt="Cardamom buns fresh from the oven" loading="lazy">
        <div class="in slide-in"><div class="banner-box">
          <span class="where">Bakes</span>
          <h2 class="h1">Buns, croissants and banana bread</h2>
          <p>Baked here in small batches from 8am. Order ahead if you want one saved for you.</p>
          <div class="hrow"><a class="btn btn-primary" href="/menu/bakes">See the bakes ${i("arrow")}</a></div>
        </div></div>
      </div>
    </div>
    <div class="sl-dots" id="slDots"><button type="button" aria-label="Show slide 1" aria-current="true"></button><button type="button" aria-label="Show slide 2"></button><button type="button" aria-label="Show slide 3"></button></div>
  </section>

  <!-- About preview -->
  <section class="in sec iwt flip" aria-labelledby="aboutTitle">
    <figure class="iwt-media"><img src="/img/plating.jpg" alt="Our cook finishing a dish in the kitchen" loading="lazy" width="900" height="1000"><figcaption><b>12</b>seats at one long table</figcaption></figure>
    <div class="iwt-tx">
      <span class="eyebrow">Welcome to Fieldfare</span>
      <h2 id="aboutTitle">A small kitchen with a long table</h2>
      <p>Fieldfare is a twelve-seat brunch spot on Church Street. Bread from a bakery down the road, coffee roasted in London, and a menu that changes with the seasons.</p>
      <a class="link-arrow" href="/about">Read our story ${i("arrow")}</a>
    </div>
  </section>

  <!-- Menu sections -->
  <section class="in sec tiles-sec" aria-labelledby="tilesTitle">
    <div class="row-head"><h2 id="tilesTitle">Browse the menu</h2><a class="link-arrow" href="/menu">See the full menu ${i("arrow")}</a></div>
    <div class="tiles" id="tiles"></div>
  </section>

  <!-- Featured dish -->
  <section class="feat-sec" id="favourite" aria-labelledby="fName">
    <div class="in feat" id="feat">
      <figure class="feat-media"><img id="fImg" src="/img/shak1.jpg" alt="Turkish eggs" loading="lazy" width="900" height="1000"></figure>
      <div class="feat-info">
        <span class="eyebrow">Recommended by our chef</span>
        <div class="tags" id="fTags"></div>
        <h2 id="fName">Turkish eggs</h2>
        <p class="feat-price" id="fPrice"></p>
        <p class="lead" id="fDesc"></p>
        <div id="fBuy" class="buy"><div class="skeleton" style="min-height:120px"></div></div>
        <p class="allergen" id="fAll"></p>
        <a class="link-arrow" id="fMore" href="/menu/turkish-eggs">See full details ${i("arrow")}</a>
      </div>
    </div>
  </section>

  <!-- Order ahead preview -->
  <section class="pickup-teaser" aria-labelledby="orderTitle">
    <div class="in sec iwt">
      <figure class="iwt-media"><img src="/img/barista.jpg" alt="A barista making coffee at the counter" loading="lazy" width="900" height="1000"><span class="live-badge">${i("clock")}<span id="sSlot">Finding the next pickup…</span></span></figure>
      <div class="iwt-tx">
        <span class="eyebrow">Pickup</span>
        <h2 id="orderTitle">Choose a pickup time</h2>
        <p>Choose your food, pick a time, and your order page shows when it's ready. Pay at the counter when you collect.</p>
        <ul class="perks"><li>${i("chef")}Ready in about 15 minutes</li><li>${i("coin")}Pay at the counter</li><li>${i("bag")}No booking fee</li></ul>
        <div class="slot-card">
          <div class="qslots" id="bandSlots" role="group" aria-label="Pickup time"><p class="fine">Finding pickup times…</p></div>
          <p class="fine" id="bandNote">You can change this at checkout.</p>
        </div>
        <a class="link-arrow" href="/pickup">How pickup works ${i("arrow")}</a>
      </div>
    </div>
  </section>

  <!-- Photo gallery -->
  <section class="in sec gallery-sec" aria-labelledby="galTitle">
    <div class="row-head"><div><span class="eyebrow">Gallery</span><h2 id="galTitle">Inside Fieldfare</h2></div><a class="link-arrow" href="/about">Meet the team ${i("arrow")}</a></div>
    <div class="gallery">
      <figure class="g1"><img src="/img/baristas.jpg" alt="Two of our team laughing behind the counter" loading="lazy" width="900" height="900"><figcaption>Our team</figcaption></figure>
      <figure class="g2"><img src="/img/pour.jpg" alt="Milk being poured into a flat white" loading="lazy" width="600" height="600"><figcaption>Flat white</figcaption></figure>
      <figure class="g3"><img src="/img/granola.jpg" alt="A granola bowl with yoghurt and blackberries" loading="lazy" width="600" height="600"><figcaption>Granola bowl</figcaption></figure>
      <figure class="g4"><img src="/img/sandwich.jpg" alt="A brunch sandwich wrapped to take away" loading="lazy" width="600" height="600"><figcaption>Wrapped to take away</figcaption></figure>
      <figure class="g5"><img src="/img/latte.jpg" alt="A latte with leaf art on a wooden table" loading="lazy" width="600" height="600"><figcaption>Latte</figcaption></figure>
    </div>
  </section>

  <!-- Visit preview -->
  <section class="visit-teaser" aria-labelledby="visitTitle">
    <div class="in sec">
      <div class="row-head"><h2 id="visitTitle">Come and find us</h2><a class="link-arrow" href="/visit">Hours and directions ${i("arrow")}</a></div>
      <div class="why-grid">
        <div class="wcard"><span class="wic">${i("clock")}</span><h3 id="todayHours">Wednesday to Sunday, 8am to 3pm</h3><p id="todaySub">Online orders close 30 minutes before we do.</p></div>
        <div class="wcard"><span class="wic">${i("pin")}</span><h3>Church Street, N16</h3><p>Look for the long table in the window. Clissold Park is five minutes away.</p></div>
        <div class="wcard"><span class="wic">${i("train")}</span><h3>Getting here</h3><p>Ten minutes' walk from Stoke Newington station, or the 73, 106 and 393 buses.</p></div>
      </div>
    </div>
  </section>
${signup}
</main>
` + footer + scripts(["home.js", "slides.js"]);

pages["menu.html"] = head({ title: "Menu · Fieldfare", desc: "Brunch, sides, fresh bakes, coffee and drinks from Fieldfare in Stoke Newington. Order online for pickup and pay when you collect.", path: "/menu" }) + header("/menu") + `
<main id="main">
  <section class="phead slim">
    <div class="in phead-in">
      <div class="phead-tx">
        <nav class="crumbs" aria-label="You are here"><a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">Menu</span></nav>
        <h1>Our menu</h1>
        <p>Everything is cooked to order. Choose a menu to see its dishes, then add what you like and pay when you collect.</p>
      </div>
    </div>
  </section>
  <section class="in sec menu-list" id="menu" aria-label="Our menus">
    <div id="menuNotice"></div>
    <div class="mtiles" id="menuTiles"><div class="skeleton tall"></div><div class="skeleton tall"></div><div class="skeleton tall"></div></div>
    <p class="allergy">Allergies? Every dish lists its allergens, and you can add a note to your order. If you have a severe allergy, please talk to us at the counter before ordering.</p>
  </section>
${ctaBand("Order for later", "Pick any 15-minute pickup time today or on our next opening day.", "/pickup", "Choose a pickup time")}
</main>
` + footer + scripts(["home.js"]);

// One page per menu section (Brunch, Sides, Bakes, Coffee, Other drinks), served at /menu/<section>.
pages["section.html"] = head({ title: "Menu · Fieldfare", desc: "A menu from Fieldfare in Stoke Newington. Order online for pickup and pay when you collect.", path: "/menu" }) + header("/menu") + `
<main id="main">
  <section class="phead has-img">
    <div class="in phead-in">
      <div class="phead-tx">
        <nav class="crumbs" aria-label="You are here"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/menu">Menu</a><span aria-hidden="true">/</span><span aria-current="page" id="sCrumb"></span></nav>
        <span class="eyebrow" id="sWhen"></span>
        <h1 id="sName">Menu</h1>
        <p id="sBlurb"></p>
      </div>
      <figure class="phead-media"><img id="sImg" alt="" width="900" height="700" fetchpriority="high"></figure>
    </div>
  </section>
  <section class="in sec" aria-labelledby="sCount">
    <div id="menuNotice"></div>
    <div class="facets">
      <div class="facet"><label for="fDiet">Filter</label><select id="fDiet"><option value="all">All dishes</option><option value="Vegetarian">Vegetarian</option><option value="Vegan">Vegan</option><option value="Gluten-free">Gluten-free</option><option value="Spicy">Spicy</option></select></div>
      <div class="facet"><label for="fSort">Sort by</label><select id="fSort"><option value="featured">Featured</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option><option value="az">Alphabetically, A to Z</option></select></div>
      <p class="facet-count" id="sCount" aria-live="polite">Dishes</p>
    </div>
    <div class="pgrid" id="secGrid"><div class="skeleton tall"></div><div class="skeleton tall"></div><div class="skeleton tall"></div><div class="skeleton tall"></div></div>
    <p class="allergy">Allergies? Every dish lists its allergens, and you can add a note to your order. If you have a severe allergy, please talk to us at the counter before ordering.</p>
  </section>
  <section class="more-menus" aria-labelledby="moreTitle">
    <div class="in sec">
      <div class="row-head"><h2 id="moreTitle">More from the menu</h2></div>
      <div class="tiles four" id="moreTiles"></div>
    </div>
  </section>
${ctaBand("Order for later", "Pick any 15-minute pickup time today or on our next opening day.", "/pickup", "Choose a pickup time")}
</main>
` + footer + scripts(["home.js"]);

pages["pickup.html"] = head({ title: "Order ahead for pickup · Fieldfare", desc: "How ordering ahead works at Fieldfare: choose your food, pick a 15-minute time, watch your order page, and pay when you collect.", path: "/pickup" }) + header("/pickup") +
`<main id="main">` + pageHead({ eyebrow: "Order ahead", h1: "Order ahead for pickup", text: "Most weekends there's a queue by ten. Order online, choose when you'd like to collect, and your food will be waiting at the counter.", img: "/img/sandwich.jpg", alt: "A brunch sandwich wrapped to take away" }) + `
  <section class="in sec" aria-labelledby="howTitle">
    <div class="row-head"><h2 id="howTitle">How it works</h2></div>
    <ol class="steps4">
      <li><span class="n">1</span>${i("bag")}<h3>Choose your food</h3><p>Pick dishes from the menu and choose your bread, milk or extras.</p></li>
      <li><span class="n">2</span>${i("clock")}<h3>Pick a time</h3><p>As soon as possible, or any 15-minute time that's still open.</p></li>
      <li><span class="n">3</span>${i("bell")}<h3>Watch it cook</h3><p>Your order page updates by itself: received, being prepared, ready.</p></li>
      <li><span class="n">4</span>${i("coin")}<h3>Collect and pay</h3><p>Give your name at the counter and pay by card or cash.</p></li>
    </ol>
  </section>

  <section class="feat-sec" aria-labelledby="whenTitle">
    <div class="in iwt">
      <figure class="iwt-media"><img src="/img/barista.jpg" alt="A barista making coffee at the counter" loading="lazy" width="900" height="1000"></figure>
      <div class="iwt-tx">
        <span class="eyebrow">Pickup times</span>
        <h2 id="whenTitle">When would you like it?</h2>
        <p>Choose a time now and we'll keep it for you at checkout. Each time has room for a set number of dishes, so the kitchen never falls behind.</p>
        ${slotCard}
        <a class="btn btn-dark" href="/menu">Choose your food ${i("arrow")}</a>
      </div>
    </div>
  </section>

  <section class="in sec faq" aria-labelledby="faqTitle">
    <div class="row-head"><div><h2 id="faqTitle">Ordering questions</h2><p>Anything else? Ask us at the counter, we're happy to help.</p></div></div>
    ${qa([
      ["Do you deliver?", "No, we're pickup only. Order online, choose a time, and collect from the counter on Church Street."],
      ["How do I pay?", "At the counter when you collect, by card or cash. Nothing is charged online."],
      ["How will I know my order is ready?", "After you order you get your own order page that updates by itself: received, being prepared, ready. If you give us your email, we'll also email you when it's ready."],
      ["Can I order for later, or for tomorrow?", "Yes. Pick any 15-minute time that's still open. When we're closed, you can order ahead for our next opening day."],
      ["What if I need to change my order?", "Tell us when you arrive, or place a new order and mention it at the counter. If the kitchen hasn't started yet, we'll happily change it."],
      ["I have an allergy. Can I still order?", "Every dish lists its allergens, and you can add a note for the kitchen. Our kitchen handles nuts, gluten and dairy, so we can't promise anything is completely free of them. If your allergy is severe, please talk to us before ordering."],
    ])}
  </section>
${ctaBand("Ready to order?", "Most dishes are ready in about 15 minutes.", "/menu", "See the menu")}
</main>
` + footer + scripts(["home.js"]);

pages["about.html"] = head({ title: "About us · Fieldfare", desc: "Fieldfare is a twelve-seat brunch kitchen on Church Street, Stoke Newington, with bread from down the road and coffee roasted in London.", path: "/about" }) + header("/about") +
`<main id="main">` + pageHead({ eyebrow: "About us", h1: "About Fieldfare", text: "Twelve seats, one long table, and a kitchen that cooks everything to order. We've been feeding Stoke Newington since our first Saturday queue.", img: "/img/baristas.jpg", alt: "Two of our team behind the counter" }) + `
  <section class="in sec iwt flip" aria-labelledby="storyTitle">
    <figure class="iwt-media"><img src="/img/plating.jpg" alt="Our cook finishing a dish in the kitchen" loading="lazy" width="900" height="1000"><figcaption><b>12</b>seats at one long table</figcaption></figure>
    <div class="iwt-tx">
      <span class="eyebrow">Our story</span>
      <h2 id="storyTitle">Why we made ordering ahead easy</h2>
      <p>Fieldfare is a twelve-seat brunch spot on Church Street. Most weekends there's a queue out the door by ten, and we hated watching people give up and walk away hungry.</p>
      <p>So we built our own way to order ahead. You choose a time, we cook it fresh for that time, and you walk straight in. No apps, no fees, and you pay at the counter like always.</p>
    </div>
  </section>

  <section class="why sec" aria-labelledby="whyTitle">
    <div class="in">
      <div class="row-head center"><h2 id="whyTitle">What goes into the food</h2></div>
      <div class="why-grid">
        <div class="wcard"><span class="wic">${i("wheat")}</span><h3>Bread from down the road</h3><p>Sourdough and rye from a neighbourhood bakery, delivered every morning.</p></div>
        <div class="wcard"><span class="wic">${i("cup")}</span><h3>Coffee roasted in London</h3><p>A house blend, always a double shot, with oat and soy milk for 40p.</p></div>
        <div class="wcard"><span class="wic">${i("leaf")}</span><h3>A menu that follows the seasons</h3><p>We change a few plates as the produce changes, so there's usually something new.</p></div>
      </div>
    </div>
  </section>

  <section class="in sec iwt" aria-labelledby="bakeTitle">
    <figure class="iwt-media"><img src="/img/croissant.jpg" alt="Fresh croissants on a baking tray" loading="lazy" width="900" height="1000"></figure>
    <div class="iwt-tx">
      <span class="eyebrow">Baked here</span>
      <h2 id="bakeTitle">Baked here every morning</h2>
      <p>Our buns, croissants and banana bread are baked in small batches from 8am. They often sell out by noon, so order ahead if you want one.</p>
      <a class="link-arrow" href="/menu#sec-bakes">See today's bakes ${i("arrow")}</a>
    </div>
  </section>
${ctaBand("Order for pickup", "Choose your food online and collect it from the counter.", "/menu", "See the menu")}
</main>
` + footer + scripts(["home.js"]);

pages["visit.html"] = head({ title: "Visit us · Fieldfare", desc: "Opening hours, address and how to find Fieldfare on Church Street, Stoke Newington, London N16.", path: "/visit" }) + header("/visit") +
`<main id="main">` + pageHead({ eyebrow: "Visit us", h1: "Visit us", text: "We're open Wednesday to Sunday. Order ahead for pickup, or come in and grab a seat at the long table.", img: "/img/terrace.jpg", alt: "Friends sharing brunch at an outdoor table" }) + `
  <section class="in sec" aria-labelledby="hoursTitle">
    <div class="visit">
      <div class="vcard"><h2 class="h3" id="hoursTitle">Opening hours</h2>
        <ul class="hours" id="hours">
          <li><span>Wednesday to Sunday</span><span>8am to 3pm</span></li>
          <li class="closed"><span>Monday and Tuesday</span><span>Closed</span></li>
        </ul>
        <p class="fine" style="margin-top:12px" id="lastOrder">Online orders close 30 minutes before we do.</p>
      </div>
      <div class="vcard"><h2 class="h3">Finding us</h2>
        <div class="contact">
          <div>${i("pin")}<span>Church Street, Stoke Newington<small>London N16. Look for the long table in the window.</small></span></div>
          <div>${i("train")}<span>Getting here<small>Ten minutes' walk from Stoke Newington station. The 73, 106 and 393 buses stop nearby.</small></span></div>
          <div>${i("coin")}<span>Paying<small>Card or cash at the counter. Nothing is charged online.</small></span></div>
          <div>${i("paw")}<span>Dogs welcome<small>Well-behaved dogs are welcome at the counter.</small></span></div>
        </div>
      </div>
    </div>
  </section>

  <section class="in sec faq" aria-labelledby="faqTitle">
    <div class="row-head"><div><h2 id="faqTitle">Before you visit</h2><p>Something else on your mind? Ask us at the counter.</p></div></div>
    ${qa([
      ["Can I book a table?", "We don't take bookings for our twelve seats, it's first come, first served. Ordering ahead for pickup is the quickest way to skip the queue."],
      ["Is there step-free access?", "Yes, the door is level with the street and there's room for a wheelchair or pushchair at the counter."],
      ["Do you have high chairs?", "We have two, so just ask when you arrive."],
      ["Where can I eat my pickup order?", "Everything is wrapped to go. Clissold Park is five minutes' walk away, and on sunny days that's where most of our pickups end up."],
    ])}
  </section>
${ctaBand("Order ahead", "Your food will be ready at the counter when you arrive.", "/menu", "Order for pickup")}
${signup}
</main>
` + footer + scripts(["home.js"]);

pages["privacy.html"] = head({ title: "Privacy · Fieldfare", desc: "How Fieldfare uses the details you give when you order or join the mailing list.", path: "/privacy" }) + header("") + `
<main id="main">
  <section class="phead slim">
    <div class="in phead-in">
      <div class="phead-tx">
        <nav class="crumbs" aria-label="You are here"><a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">Privacy policy</span></nav>
        <h1>Privacy policy</h1>
        <p>Last updated 3 December 2026.</p>
      </div>
    </div>
  </section>
  <article class="in legal">
    <p class="legal-lead">This page explains what happens to the details you give us when you order, join our mailing list or browse this website. We only use them to make your order and keep you posted, and we never sell them.</p>

    <h2>Who we are</h2>
    <p>Fieldfare is a brunch kitchen on Church Street, Stoke Newington, London N16. This website is built and run for Fieldfare by Peace Ejiga, who is responsible for your details. You can reach us about anything on this page at <a href="mailto:peaceomachunyiejiga@gmail.com">peaceomachunyiejiga@gmail.com</a>.</p>

    <h2>What we collect</h2>
    <ul>
      <li><b>When you order:</b> your name, phone number, the dishes and pickup time you choose, and any note for the kitchen. Your email address too, if you choose to give it.</li>
      <li><b>When you join the mailing list:</b> your email address.</li>
      <li><b>To protect the order form from spam:</b> a scrambled, one-way version of your internet (IP) address, kept for 15 minutes and never stored in a readable form.</li>
      <li><b>On your own device:</b> your order in progress, the pickup time you picked, the details you typed at checkout and links to your recent orders, so they're still there if you leave the page. These stay in your browser, are never sent to us until you place an order, and you can clear them at any time in your browser settings.</li>
    </ul>

    <h2>Why we use it, and our legal reasons</h2>
    <ul>
      <li><b>To prepare your order,</b> call out your name when it's ready, and phone you if there's a problem with it. We need these details to provide the order you asked for.</li>
      <li><b>To email your confirmation and tell you when your order is ready,</b> only if you gave an email address. This is part of providing your order.</li>
      <li><b>To send news about specials and opening times,</b> only if you joined the mailing list. You can leave at any time, and we'll remove you straight away.</li>
      <li><b>To keep simple records</b> of orders and daily totals for running the kitchen and for our accounts, which is in our legitimate interest and required for tax records.</li>
    </ul>

    <h2>Who else handles it</h2>
    <p>We use a small number of trusted services to run the website and the kitchen. They handle your details only to provide their service to us:</p>
    <ul>
      <li><b>Cloudflare</b> hosts this website and stores orders.</li>
      <li><b>Google</b> sends order emails (Gmail) and keeps our order log (Google Sheets). The page text also loads fonts from Google Fonts, which means your browser shares your IP address with Google when it downloads them.</li>
      <li><b>Telegram</b> carries a short alert to our team when a new order comes in.</li>
    </ul>
    <p>Some of these services may process data outside the UK. When they do, they use the safeguards UK data protection law requires, such as the UK's approved contract terms.</p>

    <h2>Cookies</h2>
    <p>We don't use advertising, analytics or tracking cookies. The only cookie on this website is a sign-in cookie for our staff on the kitchen and owner pages, which is needed for those pages to work. Customers never receive it.</p>

    <h2>How long we keep it</h2>
    <p>Orders are kept for 12 months for our records, then deleted automatically. Spam-protection data is deleted after 15 minutes. You stay on the mailing list until you ask to leave.</p>

    <h2>Your rights</h2>
    <p>You can ask to see, correct or delete the details we hold about you, ask us to stop using them, or leave the mailing list, at any time. Email <a href="mailto:peaceomachunyiejiga@gmail.com">peaceomachunyiejiga@gmail.com</a> and we'll reply within one month. If you're unhappy with how we've handled your details, you can complain to the Information Commissioner's Office at <a href="https://ico.org.uk" rel="noopener">ico.org.uk</a> or on 0303 123 1113.</p>

    <h2>Changes to this page</h2>
    <p>If we change how we use your details, we'll update this page and the date at the top.</p>
  </article>
</main>
` + footer + scripts([]);

pages["terms.html"] = head({ title: "Ordering terms · Fieldfare", desc: "The terms for ordering food and drinks for pickup from Fieldfare in Stoke Newington.", path: "/terms" }) + header("") + `
<main id="main">
  <section class="phead slim">
    <div class="in phead-in">
      <div class="phead-tx">
        <nav class="crumbs" aria-label="You are here"><a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">Ordering terms</span></nav>
        <h1>Ordering terms</h1>
        <p>Last updated 3 December 2026.</p>
      </div>
    </div>
  </section>
  <article class="in legal">
    <p class="legal-lead">These terms apply when you order food or drinks for pickup on this website. Please read them before you place an order. They don't affect your legal rights as a customer.</p>

    <h2>Who we are</h2>
    <p>Fieldfare is a brunch kitchen on Church Street, Stoke Newington, London N16. You can contact us at <a href="mailto:peaceomachunyiejiga@gmail.com">peaceomachunyiejiga@gmail.com</a>.</p>

    <h2>Placing an order</h2>
    <ul>
      <li>We're pickup only. We don't deliver.</li>
      <li>When you place an order you'll see an order number and your own order page, which shows when your food is being prepared and when it's ready. Your order is accepted once you see that page.</li>
      <li>Online orders close 30 minutes before we close. When we're closed you can order ahead for our next opening day.</li>
    </ul>

    <h2>Prices and paying</h2>
    <ul>
      <li>All prices are in pounds sterling and include VAT.</li>
      <li>Nothing is charged online. You pay at the counter when you collect, by card, contactless or cash.</li>
      <li>The price you pay is the price shown when you placed your order. If we make a mistake with a price, we'll tell you before you pay.</li>
    </ul>

    <h2>Collecting your order</h2>
    <ul>
      <li>Give your name at the counter at your pickup time. If you chose "as soon as possible", your order page shows when it's ready.</li>
      <li>We keep your order for 30 minutes after your pickup time. After that we may not be able to keep it, as everything is cooked fresh.</li>
    </ul>

    <h2>Changes, cancellations and sold-out dishes</h2>
    <ul>
      <li>If you need to change or cancel your order, tell us as soon as you can at the counter or by email. If the kitchen hasn't started it yet, we'll happily change or cancel it.</li>
      <li>Because our food is made to order to be eaten straight away, the 14-day cancellation period for online purchases doesn't apply to it.</li>
      <li>If something sells out after you've ordered, we'll tell you when you arrive and you won't be charged for it.</li>
      <li>If anything is wrong with your food, tell us at the counter and we'll put it right.</li>
    </ul>

    <h2>Allergies</h2>
    <p>Every dish lists the 14 main allergens it contains, on the dish page and before you add it to your order. Our kitchen also handles nuts, gluten, dairy, eggs, sesame and soya, so we can't promise that any dish is completely free of them. If you have a severe allergy, please talk to us before ordering. You can add a note for the kitchen at checkout.</p>

    <h2>Photos and descriptions</h2>
    <p>Photos show how our dishes are typically served. Some are stock photographs, so the dish you receive may look a little different. Ingredients can change with the seasons; the dish page always shows the current description and allergens.</p>

    <h2>Your details</h2>
    <p>We use the details you give us only to make and manage your order. Our <a href="/privacy">privacy policy</a> explains how.</p>

    <h2>The law</h2>
    <p>These terms are governed by the law of England and Wales. Nothing in them affects your legal rights as a consumer.</p>
  </article>
</main>
` + footer + scripts([]);

pages["cart.html"] = head({ title: "Your order · Fieldfare", desc: "Your Fieldfare order. Choose a pickup time and pay when you collect.", path: "/cart" }) + header("") + `
<main id="main">
  <section class="phead slim">
    <div class="in phead-in">
      <div class="phead-tx">
        <nav class="crumbs" aria-label="You are here"><a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">Your order</span></nav>
        <h1>Your order</h1>
      </div>
    </div>
  </section>
  <section class="in sec cart-sec" aria-label="Order summary">
    <div class="cartp" id="cartPage"><div class="skeleton" style="min-height:160px"></div></div>
  </section>
</main>
` + footer + scripts([]);

pages["dish.html"] = head({ title: "Fieldfare · Brunch in Stoke Newington", desc: "A dish from Fieldfare, a small brunch kitchen on Church Street, Stoke Newington. Order online for pickup and pay when you collect.", path: "/menu" }) + header("/menu") + `
<main class="in" id="main">
  <nav class="crumbs" aria-label="You are here"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/menu">Menu</a><span aria-hidden="true">/</span><a href="/menu" id="crSec">Section</a><span aria-hidden="true">/</span><span id="crName" aria-current="page"></span></nav>
  <div class="pdp" id="pdp">
    <figure class="pdp-media"><img id="pImg" alt="" width="1000" height="1000"></figure>
    <div class="pdp-info">
      <div class="tags" id="pTags"></div>
      <h1 id="pName"><span class="skeleton" style="display:block;min-height:56px;width:70%"></span></h1>
      <p class="feat-price" id="pPrice"></p>
      <p class="lead" id="pDesc"></p>
      <div class="pickup" id="pPickup">${i("check")}<span><b>Pickup at Fieldfare, Church Street</b><small id="pPickupSub">Checking today's hours…</small></span></div>
      <div class="buy" id="pBuy"><div class="skeleton" style="min-height:110px"></div></div>
      <div>
        <details class="acc" open><summary>Allergens</summary><p id="pAll"></p></details>
        <details class="acc"><summary>How pickup works</summary><p>Add your food, pick a time, and place your order. Your order page shows when it's being cooked and when it's ready. Pay at the counter by card or cash when you collect. <a href="/pickup" style="text-decoration:underline">More about ordering ahead</a></p></details>
        <details class="acc"><summary>Changes and requests</summary><p>Add a note for the kitchen at checkout. If something changes after you've ordered, tell us when you arrive, and if the kitchen hasn't started yet we'll happily change it.</p></details>
      </div>
    </div>
  </div>
  <section class="related" id="related" aria-labelledby="relTitle" hidden>
    <div class="row-head"><h2 id="relTitle">You might also like</h2><a class="link-arrow" href="/menu">See the full menu ${i("arrow")}</a></div>
    <div class="pgrid" id="relGrid"></div>
  </section>
</main>
` + footer + scripts(["dish.js"]);

for (const [file, html] of Object.entries(pages)) {
  writeFileSync(new URL(`../public/${file}`, import.meta.url), html);
  console.log("wrote public/" + file);
}
