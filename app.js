(() => {
  "use strict";

  const mapSearch = (q) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  const mapDir = (origin, destination) =>
    `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`;
  const mapNavTo = (destination) =>
    `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
  const mapEmbed = (q) =>
    `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&hl=en&output=embed`;

  const PLACES = {
    hkg: "Hong Kong International Airport",
    dfw: "Dallas Fort Worth International Airport",
    tys: "McGhee Tyson Airport Knoxville",
    hotelFw: "Hampton Inn & Suites Fort Worth Downtown, 1001 Commerce Street, Fort Worth, TX 76102",
    hotelKn: "Cumberland House Knoxville, 1109 White Avenue, Knoxville, TN 37916",
    hotelDal: "Homewood Suites by Hilton Dallas Downtown, 1025 Elm Street, Dallas, TX 75202",
    stockyards: "Fort Worth Stockyards National Historic District",
    kimbell: "Kimbell Art Museum, Fort Worth",
    utk: "University of Tennessee Knoxville",
    eastTn: "East Tennessee History Center, Knoxville",
    dma: "Dallas Museum of Art",
  };

  let PLACE_CARDS = [
    {
      area: "Hong Kong",
      kind: "Airport",
      tone: "coral",
      name: "Hong Kong International Airport (HKG)",
      address: "1 Sky Plaza Rd, Chek Lap Kok, Hong Kong",
      query: PLACES.hkg,
      when: "Departs 27 Jan",
      navFrom: null,
      website: { label: "Hong Kong Airport", url: "https://www.hongkongairport.com/" },
    },
    {
      area: "Dallas–Fort Worth",
      kind: "Airport",
      tone: "water",
      name: "Dallas Fort Worth International Airport (DFW)",
      address: "2400 Aviation Dr, DFW Airport, TX 75261, USA",
      query: PLACES.dfw,
      when: "Arrival and departure hub",
      navFrom: PLACES.hotelFw,
      website: { label: "DFW Airport", url: "https://www.dfwairport.com/" },
    },
    {
      area: "Fort Worth",
      kind: "Stay",
      tone: "yellow",
      name: "Hampton Inn & Suites Fort Worth Downtown",
      address: "1001 Commerce Street, Fort Worth, TX 76102, USA",
      query: PLACES.hotelFw,
      when: "27–29 Jan · 2 nights",
      navFrom: PLACES.dfw,
      phone: "+18173325300",
      phoneLabel: "+1 817-332-5300",
      website: {
        label: "Hotel website",
        url: "https://www.hilton.com/en/hotels/ftwdthx-hampton-suites-fort-worth-downtown/",
      },
    },
    {
      area: "Fort Worth",
      kind: "Sight",
      tone: "green",
      name: "Fort Worth Stockyards",
      address: "131 E Exchange Ave, Fort Worth, TX 76164, USA",
      query: PLACES.stockyards,
      when: "28 Jan (Thu)",
      navFrom: PLACES.hotelFw,
      website: { label: "Stockyards website", url: "https://www.fortworthstockyards.org/" },
      details: [
        "Fort Worth Herd cattle drive: daily 11:30 and 16:00 (weather permitting; free)",
        "Best viewed in front of the Livestock Exchange Building",
        "Fri–Sun also offers Herd Experience tours 13:30–14:30 (separate signup)",
        "28 Jan plan: morning 11:30 show, then Kimbell in the afternoon",
      ],
    },
    {
      area: "Fort Worth",
      kind: "Sight",
      tone: "green",
      name: "Kimbell Art Museum",
      address: "3333 Camp Bowie Blvd, Fort Worth, TX 76107, USA",
      query: PLACES.kimbell,
      when: "28 Jan (Thu)",
      navFrom: PLACES.stockyards,
      website: { label: "Kimbell website / hours", url: "https://kimbellart.org/visit" },
      details: [
        "Hours: Tue–Thu, Sat 10:00–17:00; Fri 12:00–20:00; Sun 12:00–17:00; closed Mon",
        "28 Jan (Thu) open 10:00–17:00",
        "Permanent collection free; special exhibitions extra (adults ~US$18)",
      ],
    },
    {
      area: "Knoxville",
      kind: "Airport",
      tone: "water",
      name: "McGhee Tyson Airport (TYS)",
      address: "2055 Alcoa Hwy, Alcoa, TN 37701, USA",
      query: PLACES.tys,
      when: "Arrives 29 Jan / departs 31 Jan",
      navFrom: PLACES.hotelKn,
      website: { label: "TYS Airport", url: "https://flyknoxville.com/" },
    },
    {
      area: "Knoxville",
      kind: "Stay",
      tone: "yellow",
      name: "Cumberland House Knoxville, Tapestry Collection by Hilton",
      address: "1109 White Avenue, Knoxville, TN 37916, USA",
      query: PLACES.hotelKn,
      when: "29–31 Jan · 2 nights",
      navFrom: PLACES.tys,
      phone: "+18659714663",
      phoneLabel: "+1 865-971-4663",
      website: {
        label: "Hotel website",
        url: "https://www.hilton.com/en/hotels/tyschup-cumberland-house-knoxville/",
      },
    },
    {
      area: "Knoxville",
      kind: "Conference",
      tone: "coral",
      name: "University of Tennessee, Knoxville (SEC/AAS)",
      address: "Knoxville, TN 37996, USA",
      query: PLACES.utk,
      when: "29–31 Jan",
      navFrom: PLACES.hotelKn,
      website: { label: "UTK website", url: "https://www.utk.edu/" },
    },
    {
      area: "Knoxville",
      kind: "Sight",
      tone: "green",
      name: "East Tennessee History Center",
      address: "601 S Gay St, Knoxville, TN 37902, USA",
      query: PLACES.eastTn,
      when: "31 Jan (Sun) afternoon",
      navFrom: PLACES.hotelKn,
      website: {
        label: "History Center / visit info",
        url: "https://www.easttnhistory.org/plan-your-visit/",
      },
      details: [
        "Museum of East Tennessee History is on the first floor of this center",
        "Hours: Mon–Fri 09:00–16:00; Sat 10:00–16:00; Sun 13:00–17:00",
        "31 Jan (Sun) open 13:00–17:00 · aim for 13:00–16:00 visit, then head to TYS",
        "Free admission announced for 1 Jun 2026–14 Feb 2027 (confirm on the day)",
      ],
    },
    {
      area: "Dallas",
      kind: "Stay",
      tone: "yellow",
      name: "Homewood Suites by Hilton Dallas Downtown",
      address: "1025 Elm Street, Dallas, TX 75202, USA",
      query: PLACES.hotelDal,
      when: "31 Jan – 1 Feb · 1 night",
      navFrom: PLACES.dfw,
      phone: "+12147484000",
      phoneLabel: "+1 214-748-4000",
      website: {
        label: "Hotel website",
        url: "https://www.hilton.com/en/hotels/dalelhw-homewood-suites-dallas-downtown-tx/",
      },
    },
    {
      area: "Dallas",
      kind: "Sight",
      tone: "green",
      name: "Dallas Museum of Art",
      address: "1717 N Harwood St, Dallas, TX 75201, USA",
      query: PLACES.dma,
      when: "Note: closed 1 Feb",
      navFrom: PLACES.hotelDal,
      website: { label: "DMA website / reservations", url: "https://dma.org/visit" },
      details: [
        "Hours: Wed–Sun 11:00–17:00; closed Mon and Tue",
        "1 Feb is a Monday — DMA is closed that day",
        "Permanent collection usually free; tickets / online reservation required",
        "Consider shifting to a Sunday evening arrival, or on 1 Feb visit Monday-open sights (e.g. Dealey Plaza / downtown walk)",
      ],
    },
  ];

  let DAYS = [
    {
      id: "d27",
      dateLabel: "27",
      month: "Jan",
      dow: "Wed",
      title: "Arrive Dallas / Fort Worth",
      place: "Dallas–Fort Worth, TX",
      items: [
        {
          time: "16:30 HKT departs",
          title: "Depart Hong Kong · CX876",
          region: "Hong Kong",
          note: "Economy · 14h20m flight · check in by ~14:00",
          map: mapSearch(PLACES.hkg),
        },
        {
          time: "16:50 CST arrives",
          title: "Arrive DFW Airport",
          region: "Dallas",
          note: "Immigration and baggage; allow ~1–2 hours",
          map: mapSearch(PLACES.dfw),
          route: {
            label: "Route to hotel",
            url: mapDir(PLACES.dfw, PLACES.hotelFw),
          },
        },
        {
          time: "Evening ~19:00–20:30",
          title: "Hotel check-in",
          region: "Fort Worth",
          note: "Hampton Inn & Suites Fort Worth Downtown · ~35–50 min drive from DFW",
          map: mapSearch(PLACES.hotelFw),
          route: {
            label: "DFW → hotel",
            url: mapDir(PLACES.dfw, PLACES.hotelFw),
          },
        },
      ],
    },
    {
      id: "d28",
      dateLabel: "28",
      month: "Jan",
      dow: "Thu",
      title: "Fort Worth culture day",
      place: "Fort Worth, TX",
      items: [
        {
          time: "Suggest 11:30 or 16:00",
          title: "Fort Worth Stockyards · cattle drive",
          region: "Fort Worth",
          note: "Herd Cattle Drive daily 11:30 / 16:00 (free, weather permitting) · view by Livestock Exchange · ~10–15 min from hotel",
          map: mapSearch(PLACES.stockyards),
          route: {
            label: "Hotel → Stockyards",
            url: mapDir(PLACES.hotelFw, PLACES.stockyards),
          },
        },
        {
          time: "~13:00–17:00 (Thu open)",
          title: "Kimbell Art Museum",
          region: "Fort Worth",
          note: "Open 10:00–17:00 · permanent collection free · special exhibitions extra · go after the 11:30 cattle drive",
          map: mapSearch(PLACES.kimbell),
          route: {
            label: "Stockyards → Kimbell",
            url: mapDir(PLACES.stockyards, PLACES.kimbell),
          },
        },
        {
          time: "Evening",
          title: "Return to hotel",
          region: "Fort Worth",
          note: "Flying to Knoxville tomorrow — pack tonight",
          map: mapSearch(PLACES.hotelFw),
          route: {
            label: "Kimbell → hotel",
            url: mapDir(PLACES.kimbell, PLACES.hotelFw),
          },
        },
      ],
    },
    {
      id: "d29",
      dateLabel: "29",
      month: "Jan",
      dow: "Fri",
      title: "Transfer to Knoxville",
      place: "DFW → Knoxville, TN",
      items: [
        {
          time: "10:49 CST departs",
          title: "AA3278 · DFW → TYS",
          region: "Dallas",
          note: "American Airlines nonstop · 2h06m flight · leave hotel by ~08:30–09:00",
          map: mapSearch(PLACES.dfw),
          route: {
            label: "Hotel → DFW",
            url: mapDir(PLACES.hotelFw, PLACES.dfw),
          },
        },
        {
          time: "13:55 EST arrives",
          title: "Hotel check-in",
          region: "Knoxville",
          note: "Cumberland House Knoxville · ~20–30 min drive from TYS",
          map: mapSearch(PLACES.hotelKn),
          route: {
            label: "TYS → hotel",
            url: mapDir(PLACES.tys, PLACES.hotelKn),
          },
        },
        {
          time: "Late afternoon",
          title: "SEC/AAS venue area orientation",
          region: "Knoxville",
          note: "University of Tennessee, Knoxville · ~10–15 min walk from hotel",
          map: mapSearch(PLACES.utk),
          route: {
            label: "Hotel → UTK",
            url: mapDir(PLACES.hotelKn, PLACES.utk),
          },
        },
      ],
    },
    {
      id: "d30",
      dateLabel: "30",
      month: "Jan",
      dow: "Sat",
      title: "SEC/AAS presentation day",
      place: "Knoxville, TN",
      items: [
        {
          time: "All day (per schedule)",
          title: "Attend SEC/AAS 2027",
          region: "Knoxville",
          note: "University of Tennessee, Knoxville",
          map: mapSearch(PLACES.utk),
          route: {
            label: "Hotel → venue",
            url: mapDir(PLACES.hotelKn, PLACES.utk),
          },
        },
        {
          time: "Presentation slot (TBD)",
          title: "Present research paper",
          region: "Knoxville",
          note: "Academic sessions and networking · times per official program",
          map: mapSearch(PLACES.utk),
        },
        {
          time: "Evening",
          title: "Return to hotel",
          region: "Knoxville",
          note: "Review slides and tomorrow’s plan",
          map: mapSearch(PLACES.hotelKn),
          route: {
            label: "Venue → hotel",
            url: mapDir(PLACES.utk, PLACES.hotelKn),
          },
        },
      ],
    },
    {
      id: "d31",
      dateLabel: "31",
      month: "Jan",
      dow: "Sun",
      title: "Knoxville → Dallas",
      place: "Knoxville / Dallas, TX",
      items: [
        {
          time: "13:00–16:00 (Sun open)",
          title: "East Tennessee History Center",
          region: "Knoxville",
          note: "Sun 13:00–17:00 · visit in the afternoon, leave for TYS ~16:30 · may be free admission Jun 2026–Feb 2027",
          map: mapSearch(PLACES.eastTn),
          route: {
            label: "Hotel → History Center",
            url: mapDir(PLACES.hotelKn, PLACES.eastTn),
          },
        },
        {
          time: "19:05 EST departs",
          title: "AA2776 · TYS → DFW",
          region: "Knoxville",
          note: "American Airlines nonstop · 2h45m flight · leave hotel by ~16:30–17:00",
          map: mapSearch(PLACES.tys),
          route: {
            label: "Hotel → TYS",
            url: mapDir(PLACES.hotelKn, PLACES.tys),
          },
        },
        {
          time: "20:50 CST arrives",
          title: "Hotel check-in",
          region: "Dallas",
          note: "Homewood Suites Dallas Downtown · ~30–45 min drive from DFW",
          map: mapSearch(PLACES.hotelDal),
          route: {
            label: "DFW → hotel",
            url: mapDir(PLACES.dfw, PLACES.hotelDal),
          },
        },
      ],
    },
    {
      id: "d01",
      dateLabel: "1",
      month: "Feb",
      dow: "Mon",
      title: "Early airport · return to Hong Kong",
      place: "Dallas, TX → Hong Kong",
      items: [
        {
          time: "Morning check-out",
          title: "Leave hotel for DFW",
          region: "Dallas",
          note: "Departs 10:50 · at airport by ~07:30–08:00 · downtown → DFW ~30–45 min (no time for DMA that day)",
          map: mapSearch(PLACES.dfw),
          route: {
            label: "Hotel → DFW",
            url: mapDir(PLACES.hotelDal, PLACES.dfw),
          },
        },
        {
          time: "10:50 CST departs",
          title: "Fly home · AA127 → CX381",
          region: "Dallas",
          note: "DFW → Shanghai Pudong (PVG) → HKG · same-day PVG connection (no layover tour, ~2h+ transfer) · total 21h15m · arrive HKG 2 Feb 22:05 HKT",
          map: mapSearch(PLACES.dfw),
          route: {
            label: "DFW → HKG (airport info)",
            url: mapDir(PLACES.dfw, PLACES.hkg),
          },
        },
      ],
    },
  ];

  const TODO_TABS = [
    { id: "prep", label: "Before departure", hint: "Visa, flights, conference, and departure prep" },
    { id: "gip", label: "GIP", hint: "Checked-bag packing list (cool Texas / Tennessee late January)" },
    { id: "hand", label: "Hand carry", hint: "Carry-on: documents, electronics, emergency spare set" },
  ];

  let activeTodoTab = "prep";

  let TODOS = [
    // Before departure
    { id: "visa", list: "prep", text: "Confirm U.S. visa / ESTA and passport validity" },
    { id: "flight-intl", list: "prep", text: "Confirm CX876 / AA127→CX381 booking and check-in times" },
    { id: "flight-dom", list: "prep", text: "Confirm AA3278 / AA2776 booking and seats" },
    { id: "hotels", list: "prep", text: "Confirm all three hotel bookings (Fort Worth / Knoxville / Dallas)" },
    { id: "conference", list: "prep", text: "Download SEC/AAS official program; confirm presentation slot" },
    { id: "slides", list: "prep", text: "Finish talk slides and offline backup" },
    { id: "pack", list: "prep", text: "Pack using GIP / Hand carry lists" },
    { id: "museum", list: "prep", text: "Check Dallas / Fort Worth museum hours and tickets" },
    // GIP checked baggage
    { id: "gip-suit", list: "gip", text: "Formal wear / suit jacket and dress pants" },
    { id: "gip-shirts", list: "gip", text: "Shirts / blouse (2–3) + tie / scarf" },
    { id: "gip-daily", list: "gip", text: "Casual tops, pants / skirts (enough for the trip)" },
    { id: "gip-warm", list: "gip", text: "Warm sweater / hoodie + winter coat" },
    { id: "gip-shoes", list: "gip", text: "Dress shoes + comfortable walking shoes" },
    { id: "gip-socks", list: "gip", text: "Socks, underwear (trip length + 1–2 spare sets)" },
    { id: "gip-sleep", list: "gip", text: "Sleepwear, slippers" },
    { id: "gip-toiletry", list: "gip", text: "Toiletries (toothbrush, cleanser, moisturizer; seal liquids)" },
    { id: "gip-rain", list: "gip", text: "Umbrella / light rain jacket" },
    { id: "gip-bag", list: "gip", text: "Spare foldable bag / tote" },
    { id: "gip-laundry", list: "gip", text: "Travel laundry soap / sheets (optional)" },
    // Hand carry
    { id: "hc-passport", list: "hand", text: "Passport + visa / ESTA confirmation printout" },
    { id: "hc-bookings", list: "hand", text: "Flight confirmations, all three hotel confirmations" },
    { id: "hc-wallet", list: "hand", text: "Wallet, cards, some USD cash" },
    { id: "hc-phone", list: "hand", text: "Phone + charger, power bank" },
    { id: "hc-laptop", list: "hand", text: "Laptop / tablet + charger, U.S. plug adapter" },
    { id: "hc-slides", list: "hand", text: "Talk slides offline / USB backup" },
    { id: "hc-comfort", list: "hand", text: "Headphones, neck pillow, eye mask / earplugs" },
    { id: "hc-meds", list: "hand", text: "Regular meds, masks, personal first-aid" },
    { id: "hc-liquids", list: "hand", text: "100 ml liquids / cosmetics (clear bag)" },
    { id: "hc-spare", list: "hand", text: "One spare outfit + underwear (if checked bag delayed)" },
    { id: "hc-eyes", list: "hand", text: "Glasses / contacts + solution" },
    { id: "hc-notes", list: "hand", text: "Pen, small notebook, business cards / conference materials (if any)" },
  ];

  const beforeRerenderHooks = [];
  const afterRerenderHooks = [];
  function onBeforeRerender(fn) {
    beforeRerenderHooks.push(fn);
  }
  function onAfterRerender(fn) {
    afterRerenderHooks.push(fn);
  }
  function runBeforeRerender() {
    beforeRerenderHooks.forEach((fn) => fn());
  }
  function runAfterRerender() {
    afterRerenderHooks.forEach((fn) => fn());
  }

  const STORAGE_KEY = "us-trip-2027-todos";
  const ITEMS_STORAGE_KEY = "us-trip-2027-todo-items-en";
  const PAGE_STORAGE_KEY = "us-trip-2027-page-en";
  const FIRESTORE_DOC = "trips/us-trip-2027";

  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".nav-menu");

  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      });
    });
  }

  const switcher = document.querySelector(".day-switcher");
  const panel = document.getElementById("timeline-panel");
  let activeId = DAYS[0].id;

  const TAG_TONE_OPTIONS = [
    "none",
    "coral",
    "yellow",
    "water",
    "green",
    "apricot",
    "blush",
    "mint",
    "sky",
    "sand",
    "butter",
    "fog",
  ];
  const TAG_TONE_CLASSES = TAG_TONE_OPTIONS.map((tone) => `chip-${tone}`);

  let tagTones = {
    "Hong Kong": "coral",
    Dallas: "green",
    "Fort Worth": "yellow",
    Knoxville: "water",
    Outbound: "coral",
    Domestic: "water",
    Return: "yellow",
  };

  function toneForTag(key, fallback = "none") {
    if (key && Object.prototype.hasOwnProperty.call(tagTones, key)) {
      return tagTones[key];
    }
    return fallback;
  }

  function chipToneClass(tone) {
    const value = TAG_TONE_OPTIONS.includes(tone) ? tone : "none";
    return `chip-${value}`;
  }

  function applyTagTonesToDom() {
    document.querySelectorAll(".chip[data-tag-key]").forEach((chip) => {
      const key = chip.dataset.tagKey;
      if (!key || !Object.prototype.hasOwnProperty.call(tagTones, key)) return;
      const tone = tagTones[key];
      TAG_TONE_CLASSES.forEach((cls) => chip.classList.remove(cls));
      chip.classList.add(chipToneClass(tone));
    });
  }

  function syncPlaceTonesFromTags() {
    PLACE_CARDS.forEach((place) => {
      if (place.area && Object.prototype.hasOwnProperty.call(tagTones, place.area)) {
        const tone = tagTones[place.area];
        place.tone = tone === "none" ? "coral" : tone;
      }
    });
  }

  function setTagTone(key, tone) {
    if (!key || !TAG_TONE_OPTIONS.includes(tone)) return;
    tagTones[key] = tone;
    syncPlaceTonesFromTags();
    applyTagTonesToDom();
  }

  function renameTagKey(oldKey, newKey) {
    if (!oldKey || !newKey || oldKey === newKey) return;
    if (!tagTones[newKey] && tagTones[oldKey]) {
      tagTones[newKey] = tagTones[oldKey];
    }
    applyTagTonesToDom();
  }

  function regionChip(region) {
    if (!region) return "";
    const tone = toneForTag(region, "none");
    return `<span class="chip ${chipToneClass(tone)}" data-tag-key="${escapeHtml(region)}">${escapeHtml(region)}</span>`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  let btnTones = {
    site: "none",
    call: "none",
    map: "none",
    route: "none",
  };

  function toneForBtn(key) {
    if (key && Object.prototype.hasOwnProperty.call(btnTones, key)) {
      return btnTones[key];
    }
    return "none";
  }

  function mapBtnClass(kind) {
    return `map-btn ${chipToneClass(toneForBtn(kind))}`.trim();
  }

  function applyBtnTonesToDom() {
    document.querySelectorAll(".map-btn").forEach((btn) => {
      const key = resolveBtnKey(btn);
      if (!key) return;
      btn.dataset.btnKey = key;
      TAG_TONE_CLASSES.forEach((cls) => btn.classList.remove(cls));
      btn.classList.add(chipToneClass(toneForBtn(key)));
    });
  }

  function resolveBtnKey(el) {
    if (!el) return "";
    if (el.dataset.btnKey) return el.dataset.btnKey;
    if (el.classList.contains("map-btn-site")) return "site";
    if (el.classList.contains("map-btn-route")) return "route";
    const href = el.getAttribute("href") || "";
    if (href.startsWith("tel:")) return "call";
    return "map";
  }

  function setBtnTone(key, tone) {
    if (!key || !TAG_TONE_OPTIONS.includes(tone)) return;
    btnTones[key] = tone;
    applyBtnTonesToDom();
  }

  function mapLinks(item) {
    const bits = [];
    if (item.map) {
      bits.push(
        `<a class="${mapBtnClass("map")}" data-btn-key="map" href="${escapeHtml(item.map)}" target="_blank" rel="noopener">Google Maps</a>`
      );
    }
    if (item.route) {
      bits.push(
        `<a class="${mapBtnClass("route")} map-btn-route" data-btn-key="route" href="${escapeHtml(item.route.url)}" target="_blank" rel="noopener">${escapeHtml(item.route.label)}</a>`
      );
    }
    if (!bits.length) return "";
    return `<div class="link-row">${bits.join("")}</div>`;
  }

  function renderSwitcher() {
    if (!switcher) return;
    switcher.innerHTML = DAYS.map(
      (day) => `
      <button
        type="button"
        class="day-tab"
        role="tab"
        id="tab-${day.id}"
        aria-selected="${day.id === activeId}"
        aria-controls="timeline-panel"
        data-day="${day.id}"
      >
        <span class="dow">${day.month} · ${day.dow}</span>
        <span class="dom">${day.dateLabel}</span>
      </button>`
    ).join("");

    switcher.querySelectorAll(".day-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.day;
        if (id && id !== activeId) {
          runBeforeRerender();
          activeId = id;
          renderSwitcher();
          renderTimeline(true);
          runAfterRerender();
          btn.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
        }
      });
    });
  }

  function renderTimeline(animate) {
    if (!panel) return;
    const day = DAYS.find((d) => d.id === activeId) || DAYS[0];

    panel.innerHTML = `
      <div class="day-header">
        <div>
          <h3>${escapeHtml(day.title)}</h3>
          <p>${escapeHtml(day.place)}</p>
        </div>
      </div>
      <ol class="timeline">
        ${day.items
          .map(
            (item) => `
          <li class="timeline-item">
            <span class="timeline-dot" aria-hidden="true"></span>
            <p class="timeline-time">${escapeHtml(item.time)}</p>
            <div class="timeline-body">
              <h4>${escapeHtml(item.title)}</h4>
              ${regionChip(item.region)}
              ${item.note ? `<p class="timeline-note">${escapeHtml(item.note)}</p>` : ""}
              ${mapLinks(item)}
            </div>
          </li>`
          )
          .join("")}
      </ol>
    `;

    panel.classList.remove("is-bounce");
    if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      void panel.offsetWidth;
      panel.classList.add("is-bounce");
    }
  }

  renderSwitcher();
  renderTimeline(false);

  const PLACE_KINDS = ["All", ...Array.from(new Set(PLACE_CARDS.map((p) => p.kind)))];
  const PLACE_FILTER_ALIASES = { 全部: "All", 機場: "Airport", 住宿: "Stay", 景點: "Sight", 會議: "Conference" };

  function normalizePlaceFilter(kind) {
    const mapped = PLACE_FILTER_ALIASES[kind] || kind;
    return PLACE_KINDS.includes(mapped) ? mapped : "All";
  }

  let placeFilter = "All";

  function renderPlaceFilters() {
    const filtersEl = document.getElementById("place-filters");
    if (!filtersEl) return;

    filtersEl.innerHTML = PLACE_KINDS.map((kind) => {
      const selected = kind === placeFilter;
      return `
        <button
          type="button"
          class="place-filter${selected ? " is-active" : ""}"
          aria-pressed="${selected}"
          data-kind="${escapeHtml(kind)}"
        >${escapeHtml(kind)}</button>`;
    }).join("");

    filtersEl.querySelectorAll(".place-filter").forEach((btn) => {
      btn.addEventListener("click", () => {
        const kind = btn.dataset.kind;
        if (!kind || kind === placeFilter) return;
        runBeforeRerender();
        placeFilter = normalizePlaceFilter(kind);
        renderPlaceFilters();
        renderPlaces();
        runAfterRerender();
      });
    });
  }

  function renderPlaces() {
    const rail = document.getElementById("places-list");
    if (!rail) return;

    const indexed = PLACE_CARDS.map((place, index) => ({ place, index })).filter(
      ({ place }) => placeFilter === "All" || place.kind === placeFilter
    );

    if (!indexed.length) {
      rail.innerHTML = `<p class="place-empty">No places in this category yet.</p>`;
      return;
    }

    rail.innerHTML = indexed
      .map(({ place, index }) => {
        const searchUrl = mapSearch(place.query);
        const navUrl = place.navFrom
          ? mapDir(place.navFrom, place.query)
          : mapNavTo(place.query);
        const embedUrl = mapEmbed(place.query);
        const siteBtn = place.website
          ? `<a class="${mapBtnClass("site")} map-btn-site" data-btn-key="site" href="${escapeHtml(place.website.url)}" target="_blank" rel="noopener">${escapeHtml(place.website.label)}</a>`
          : "";
        const callBtn = place.phone
          ? `<a class="${mapBtnClass("call")}" data-btn-key="call" href="tel:${escapeHtml(place.phone)}">Call ${escapeHtml(place.phoneLabel || place.phone)}</a>`
          : "";

        return `
        <article class="place-card frame" data-kind="${escapeHtml(place.kind)}" data-place-index="${index}">
          <div class="place-map">
            <iframe
              title="${escapeHtml(place.name)} map"
              src="${escapeHtml(embedUrl)}"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              allowfullscreen
            ></iframe>
          </div>
          <div class="place-body">
            <div class="place-meta">
              <span class="place-when">${escapeHtml(place.when)}</span>
              <span class="chip ${chipToneClass(toneForTag(place.area, place.tone || "none"))}" data-tag-key="${escapeHtml(place.area)}">${escapeHtml(place.area)} · ${escapeHtml(place.kind)}</span>
            </div>
            <h3>${escapeHtml(place.name)}</h3>
            <p class="place-addr">${escapeHtml(place.address)}</p>
            ${
              place.details && place.details.length
                ? `<ul class="place-details">${place.details
                    .map((line) => `<li>${escapeHtml(line)}</li>`)
                    .join("")}</ul>`
                : ""
            }
            <div class="place-actions">
              ${siteBtn}
              ${callBtn}
              <a class="${mapBtnClass("map")}" data-btn-key="map" href="${escapeHtml(searchUrl)}" target="_blank" rel="noopener">Map details</a>
              <a class="${mapBtnClass("route")} map-btn-route" data-btn-key="route" href="${escapeHtml(navUrl)}" target="_blank" rel="noopener">Directions</a>
            </div>
          </div>
        </article>`;
      })
      .join("");
  }

  renderPlaceFilters();
  renderPlaces();

  const listEl = document.getElementById("todo-list");
  const tabsEl = document.getElementById("todo-tabs");
  const hintEl = document.getElementById("todo-tab-hint");
  const doneEl = document.getElementById("todo-done");
  const totalEl = document.getElementById("todo-total");
  const barEl = document.getElementById("todo-bar-fill");
  const syncEl = document.getElementById("todo-sync-status");

  let todoState = {};
  let todoDocRef = null;
  let applyingRemote = false;

  function setSyncStatus(text) {
    if (syncEl) syncEl.textContent = text;
  }

  function loadLocalTodoState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveLocalTodoState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }

  function loadLocalTodoItems() {
    try {
      const raw = localStorage.getItem(ITEMS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  function saveLocalTodoItems(items) {
    try {
      localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }

  function normalizeTodoItems(items) {
    if (!Array.isArray(items)) return null;
    const cleaned = items
      .filter((item) => item && typeof item.text === "string" && item.id)
      .map((item) => ({
        id: String(item.id),
        list: item.list || "prep",
        text: String(item.text).trim() || "New item",
      }));
    return cleaned.length ? cleaned : null;
  }

  function applyTodoItems(items, checks) {
    const normalized = normalizeTodoItems(items);
    if (normalized) TODOS = normalized;
    todoState = normalizeTodoState(checks != null ? checks : todoState);
    saveLocalTodoItems(TODOS);
    saveLocalTodoState(todoState);
  }

  function newTodoId() {
    return `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function todosForTab(tabId) {
    return TODOS.filter((todo) => todo.list === tabId);
  }

  function normalizeTodoState(raw) {
    const next = {};
    TODOS.forEach((todo) => {
      next[todo.id] = Boolean(raw && raw[todo.id]);
    });
    return next;
  }

  function isEditMode() {
    return document.body.classList.contains("edit-mode");
  }

  function commitTodoListChange() {
    todoState = normalizeTodoState(todoState);
    saveLocalTodoState(todoState);
    saveLocalTodoItems(TODOS);
    if (isEditMode()) {
      runBeforeRerender();
      renderTodoTabs();
      renderTodos();
      runAfterRerender();
      window.dispatchEvent(new CustomEvent("trip-todos-changed"));
      return;
    }
    renderTodoTabs();
    renderTodos();
    persistTodoState();
  }

  function addTodoItem(text) {
    if (!isEditMode() || applyingRemote) return;
    const value = String(text || "").trim();
    if (!value) return;
    TODOS.push({
      id: newTodoId(),
      list: activeTodoTab,
      text: value,
    });
    commitTodoListChange();
  }

  function removeTodoItem(id) {
    if (!isEditMode() || applyingRemote) return;
    if (!id) return;
    const next = TODOS.filter((todo) => todo.id !== id);
    if (next.length === TODOS.length) return;
    TODOS = next;
    delete todoState[id];
    commitTodoListChange();
  }

  function updateTodoProgress() {
    const current = todosForTab(activeTodoTab);
    const total = current.length;
    const done = current.filter((t) => todoState[t.id]).length;
    if (totalEl) totalEl.textContent = String(total);
    if (doneEl) doneEl.textContent = String(done);
    if (barEl) barEl.style.width = `${total ? (done / total) * 100 : 0}%`;
  }

  function renderTodoTabs() {
    if (!tabsEl) return;
    tabsEl.innerHTML = TODO_TABS.map((tab) => {
      const selected = tab.id === activeTodoTab;
      const items = todosForTab(tab.id);
      const done = items.filter((t) => todoState[t.id]).length;
      return `
        <button
          type="button"
          class="todo-tab"
          role="tab"
          data-todo-tab="${tab.id}"
          aria-selected="${selected}"
        >
          <span class="todo-tab-label">${escapeHtml(tab.label)}</span>
          <span class="todo-tab-count">${done}/${items.length}</span>
        </button>`;
    }).join("");

    tabsEl.querySelectorAll(".todo-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.todoTab;
        if (!id || id === activeTodoTab) return;
        runBeforeRerender();
        activeTodoTab = id;
        renderTodoTabs();
        renderTodos();
        runAfterRerender();
      });
    });
  }

  function renderTodos() {
    if (!listEl) return;
    const tab = TODO_TABS.find((t) => t.id === activeTodoTab) || TODO_TABS[0];
    if (hintEl) hintEl.textContent = tab.hint || "";
    const editing = isEditMode();

    const items = todosForTab(activeTodoTab);
    listEl.innerHTML =
      items
        .map((todo) => {
          const checked = Boolean(todoState[todo.id]);
          const removeBtn = editing
            ? `<button type="button" class="todo-remove" data-todo-remove="${escapeHtml(todo.id)}" aria-label="Delete item">Delete</button>`
            : "";
          return `
        <li class="todo-item${editing ? " is-editing-item" : ""}">
          <label>
            <input type="checkbox" data-todo="${escapeHtml(todo.id)}" ${checked ? "checked" : ""} />
            <span class="todo-check" aria-hidden="true"></span>
            <span class="todo-text">${escapeHtml(todo.text)}</span>
          </label>
          ${removeBtn}
        </li>`;
        })
        .join("") +
      (editing
        ? `
      <li class="todo-add-row">
        <input type="text" class="todo-add-input" placeholder="Add item…" aria-label="Add item" maxlength="120" />
        <button type="button" class="todo-add-btn">Add</button>
      </li>`
        : "");

    listEl.querySelectorAll('input[type="checkbox"]').forEach((input) => {
      input.addEventListener("change", () => {
        const id = input.dataset.todo;
        if (!id || applyingRemote) return;
        todoState[id] = input.checked;
        updateTodoProgress();
        renderTodoTabs();
        saveLocalTodoState(todoState);
        persistTodoState();
      });
    });

    if (editing) {
      listEl.querySelectorAll("[data-todo-remove]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.todoRemove;
          if (!id || applyingRemote) return;
          removeTodoItem(id);
        });
      });

      const addInput = listEl.querySelector(".todo-add-input");
      const addBtn = listEl.querySelector(".todo-add-btn");
      const submitAdd = () => {
        if (!addInput || applyingRemote) return;
        const value = addInput.value;
        addInput.value = "";
        addTodoItem(value);
        requestAnimationFrame(() => {
          listEl.querySelector(".todo-add-input")?.focus();
        });
      };
      addBtn?.addEventListener("click", submitAdd);
      addInput?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          submitAdd();
        }
      });
    }

    updateTodoProgress();
  }

  function firebaseErrorText(err) {
    const code = err && err.code ? String(err.code) : "";
    if (code.includes("permission-denied")) {
      return "Permission denied: check that Firestore Rules are published";
    }
    if (code.includes("unavailable") || code.includes("failed-precondition")) {
      return "Firestore is temporarily unavailable — refresh in a moment";
    }
    return `Cloud sync failed (${code || "unknown"}); saving locally only for now`;
  }

  function persistTodoState() {
    saveLocalTodoItems(TODOS);
    saveLocalTodoState(todoState);
    if (!todoDocRef) return;
    setSyncStatus("Syncing…");
    todoDocRef
      .set(
        {
          checks: todoState,
          items: TODOS,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      )
      .then(() => setSyncStatus("Synced to cloud (visible to everyone)"))
      .catch((err) => {
        console.error(err);
        setSyncStatus(firebaseErrorText(err));
      });
  }

  function ensureFirebaseDoc() {
    if (todoDocRef) return todoDocRef;
    if (!window.isFirebaseConfigured || !window.isFirebaseConfigured()) return null;
    if (typeof firebase === "undefined") return null;
    try {
      if (!firebase.apps.length) {
        firebase.initializeApp(window.FIREBASE_CONFIG);
      }
      todoDocRef = firebase.firestore().doc(FIRESTORE_DOC);
      return todoDocRef;
    } catch (err) {
      console.error(err);
      return null;
    }
  }

  function savePageContent(snapshot) {
    try {
      localStorage.setItem(PAGE_STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      /* ignore */
    }
    if (snapshot && Array.isArray(snapshot.todos)) {
      const normalized = normalizeTodoItems(snapshot.todos);
      if (normalized) {
        TODOS = normalized;
        todoState = normalizeTodoState(todoState);
        saveLocalTodoItems(TODOS);
      }
    }
    const ref = ensureFirebaseDoc();
    if (!ref) {
      return Promise.resolve();
    }
    return ref.set(
      {
        page: snapshot,
        items: TODOS,
        checks: todoState,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  }

  function loadPageContent() {
    const ref = ensureFirebaseDoc();
    if (!ref) {
      try {
        const raw = localStorage.getItem(PAGE_STORAGE_KEY);
        return Promise.resolve(raw ? JSON.parse(raw) : null);
      } catch {
        return Promise.resolve(null);
      }
    }
    return ref
      .get()
      .then((snap) => {
        if (!snap.exists) return null;
        const data = snap.data() || {};
        if (data.page) {
          try {
            localStorage.setItem(PAGE_STORAGE_KEY, JSON.stringify(data.page));
          } catch {
            /* ignore */
          }
          return data.page;
        }
        return null;
      })
      .catch((err) => {
        console.error(err);
        try {
          const raw = localStorage.getItem(PAGE_STORAGE_KEY);
          return raw ? JSON.parse(raw) : null;
        } catch {
          return null;
        }
      });
  }

  function initTodos() {
    const localItems = loadLocalTodoItems();
    if (localItems) applyTodoItems(localItems, loadLocalTodoState());
    else todoState = normalizeTodoState(loadLocalTodoState());
    renderTodoTabs();
    renderTodos();

    if (!window.isFirebaseConfigured || !window.isFirebaseConfigured()) {
      setSyncStatus("Firebase not configured — local storage only (see FIREBASE_SETUP.md)");
      return;
    }

    if (typeof firebase === "undefined") {
      setSyncStatus("Firebase SDK failed to load — local storage only");
      return;
    }

    try {
      ensureFirebaseDoc();
      if (!todoDocRef) {
        setSyncStatus("Firebase init failed — local storage only");
        return;
      }
      setSyncStatus("Connecting to Firebase…");

      todoDocRef.onSnapshot(
        (snap) => {
          applyingRemote = true;
          if (snap.exists) {
            const data = snap.data() || {};
            if (Array.isArray(data.items) && data.items.length) {
              applyTodoItems(data.items, data.checks || {});
            } else {
              todoState = normalizeTodoState(data.checks || {});
              saveLocalTodoState(todoState);
              todoDocRef.set({ items: TODOS }, { merge: true }).catch((err) => {
                console.error(err);
              });
            }
          } else {
            todoState = normalizeTodoState({});
            todoDocRef
              .set({
                checks: todoState,
                items: TODOS,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
              })
              .catch((err) => {
                console.error(err);
                setSyncStatus(firebaseErrorText(err));
              });
          }
          runBeforeRerender();
          renderTodoTabs();
          renderTodos();
          runAfterRerender();
          setSyncStatus("Synced to cloud (visible to everyone)");
          applyingRemote = false;
        },
        (err) => {
          applyingRemote = false;
          console.error(err);
          setSyncStatus(firebaseErrorText(err));
        }
      );
    } catch (err) {
      console.error(err);
      setSyncStatus(firebaseErrorText(err));
    }
  }

  function deepClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function rerenderAll() {
    syncPlaceTonesFromTags();
    renderSwitcher();
    renderTimeline(false);
    renderPlaceFilters();
    renderPlaces();
    renderTodoTabs();
    renderTodos();
    applyTagTonesToDom();
    applyBtnTonesToDom();
  }

  window.TripApp = {
    getDays: () => DAYS,
    setDays: (next) => {
      DAYS = deepClone(next);
    },
    getPlaces: () => PLACE_CARDS,
    setPlaces: (next) => {
      PLACE_CARDS = deepClone(next);
    },
    getTodos: () => TODOS,
    setTodos: (next) => {
      if (!Array.isArray(next) || !next.length) return;
      const hasLists = next.some((item) => item.list);
      if (!hasLists) {
        const byId = Object.fromEntries(next.map((item) => [item.id, item]));
        TODOS = TODOS.map((todo) =>
          byId[todo.id] ? { ...todo, text: byId[todo.id].text } : todo
        );
      } else {
        TODOS = deepClone(next).map((item) => ({
          ...item,
          list: item.list || "prep",
        }));
      }
      todoState = normalizeTodoState(todoState);
    },
    getActiveDayId: () => activeId,
    setActiveDayId: (id) => {
      activeId = id;
    },
    getActiveTodoTab: () => activeTodoTab,
    setActiveTodoTab: (id) => {
      if (TODO_TABS.some((tab) => tab.id === id)) activeTodoTab = id;
    },
    getPlaceFilter: () => placeFilter,
    setPlaceFilter: (kind) => {
      placeFilter = normalizePlaceFilter(kind);
    },
    getTagTones: () => deepClone(tagTones),
    setTagTones: (next) => {
      if (!next || typeof next !== "object") return;
      tagTones = deepClone(next);
      syncPlaceTonesFromTags();
      applyTagTonesToDom();
    },
    getTagTone: (key) => toneForTag(key),
    setTagTone,
    renameTagKey,
    getTagToneOptions: () => TAG_TONE_OPTIONS.slice(),
    applyTagTones: applyTagTonesToDom,
    getBtnTones: () => deepClone(btnTones),
    setBtnTones: (next) => {
      if (!next || typeof next !== "object") return;
      btnTones = deepClone(next);
      applyBtnTonesToDom();
    },
    getBtnTone: (key) => toneForBtn(key),
    setBtnTone,
    applyBtnTones: applyBtnTonesToDom,
    refreshTodoList: () => {
      renderTodoTabs();
      renderTodos();
    },
    rerenderAll,
    savePageContent,
    loadPageContent,
    onBeforeRerender,
    onAfterRerender,
  };

  applyTagTonesToDom();
  applyBtnTonesToDom();
  initTodos();
})();