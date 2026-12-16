(() => {
  "use strict";

  function normalizeMapQuery(raw) {
    const text = String(raw || "").trim();
    if (!text) return "";

    const looksLikeUrl =
      /^https?:\/\//i.test(text) ||
      /^maps\.app\.goo\.gl\//i.test(text) ||
      /^goo\.gl\/maps\//i.test(text) ||
      /^maps\.google\./i.test(text) ||
      /^www\.google\.[^/\s]+\/maps/i.test(text);

    if (!looksLikeUrl) return text;

    let href = text;
    if (!/^https?:\/\//i.test(href)) href = `https://${href}`;

    try {
      const url = new URL(href);
      const host = url.hostname.replace(/^www\./, "");
      const isMapsHost =
        host === "maps.google.com" ||
        host.startsWith("maps.google.") ||
        host === "google.com" ||
        host.endsWith(".google.com") ||
        host === "goo.gl" ||
        host === "maps.app.goo.gl";

      if (!isMapsHost && !/\/maps/i.test(url.pathname)) return text;

      const q =
        url.searchParams.get("q") ||
        url.searchParams.get("query") ||
        url.searchParams.get("destination") ||
        url.searchParams.get("daddr");
      if (q && q.trim()) return q.trim();

      const at = url.pathname.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
      if (at) return `${at[1]},${at[2]}`;

      const bang = url.pathname.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
      if (bang) return `${bang[1]},${bang[2]}`;

      const place = url.pathname.match(/\/maps\/place\/([^/@]+)/i);
      if (place?.[1]) {
        try {
          return decodeURIComponent(place[1].replace(/\+/g, " "));
        } catch (_) {
          return place[1].replace(/\+/g, " ");
        }
      }

      const searchPath = url.pathname.match(/\/maps\/search\/([^/@]+)/i);
      if (searchPath?.[1]) {
        try {
          return decodeURIComponent(searchPath[1].replace(/\+/g, " "));
        } catch (_) {
          return searchPath[1].replace(/\+/g, " ");
        }
      }
    } catch (_) {
      /* fall through */
    }

    return text;
  }

  const mapSearch = (q) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(normalizeMapQuery(q) || q)}`;
  const mapDir = (origin, destination) =>
    `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(normalizeMapQuery(origin) || origin)}&destination=${encodeURIComponent(normalizeMapQuery(destination) || destination)}`;
  const mapNavTo = (destination) =>
    `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(normalizeMapQuery(destination) || destination)}`;
  const mapEmbed = (q) => {
    const pin = normalizeMapQuery(q) || q;
    return `https://maps.google.com/maps?q=${encodeURIComponent(pin)}&z=15&hl=en&output=embed`;
  };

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
          title: "Fly home · CX891",
          region: "Dallas",
          note: "DFW → HKG direct · Cathay Pacific CX891 · 16h45m · depart 23:30 CST 1 Feb · arrive 06:15 HKT 3 Feb",
          map: mapSearch(PLACES.dfw),
          route: {
            label: "DFW → HKG (airport info)",
            url: mapDir(PLACES.dfw, PLACES.hkg),
          },
        },
      ],
    },
  ];

  let TODO_TABS = [
    {
      id: "prep",
      label: "Cabin 7kg",
      hint: "Personal item / underseat bag · keep under 7kg",
    },
    {
      id: "gip",
      label: "Checked bag",
      hint: "Hold luggage for cool Texas & Tennessee late January",
    },
    {
      id: "hand",
      label: "Carry-on",
      hint: "Cabin trolley · documents, devices, and a spare set",
    },
  ];

  function applyTodoTabs(next) {
    if (!Array.isArray(next) || !next.length) return;
    const defaults = Object.fromEntries(TODO_TABS.map((tab) => [tab.id, tab]));
    const dropped = new Set(["before"]);
    const staleLabels = /細\s*gip|細GIP|^GIP$/i;
    const seen = new Set();
    const ordered = [];
    next.forEach((tab) => {
      if (!tab || !tab.id || seen.has(tab.id)) return;
      const id = String(tab.id);
      if (dropped.has(id)) return;
      const base = defaults[id] || { id, label: id, hint: "" };
      let label = String(tab.label || base.label).trim() || base.label;
      let hint =
        tab.hint != null ? String(tab.hint).trim() : base.hint || "";
      // Prefer current English defaults when Firebase/page still has old 細gip / GIP names
      if (defaults[id] && staleLabels.test(label)) {
        label = defaults[id].label;
        if (!hint || staleLabels.test(hint) || /visa, flights/i.test(hint)) {
          hint = defaults[id].hint;
        }
      }
      ordered.push({ id, label, hint });
      seen.add(id);
    });
    TODO_TABS.forEach((tab) => {
      if (!seen.has(tab.id)) ordered.push(tab);
    });
    TODO_TABS = ordered;
    if (!TODO_TABS.some((tab) => tab.id === activeTodoTab)) {
      activeTodoTab = TODO_TABS[0]?.id || activeTodoTab;
    }
  }

  function reorderTodoTabs(orderedIds) {
    const byId = Object.fromEntries(TODO_TABS.map((tab) => [tab.id, tab]));
    const next = orderedIds.map((id) => byId[id]).filter(Boolean);
    TODO_TABS.forEach((tab) => {
      if (!orderedIds.includes(tab.id)) next.push(tab);
    });
    TODO_TABS = next;
  }

  function reorderTodosInTab(tabId, orderedIds) {
    const inTab = TODOS.filter((todo) => todo.list === tabId);
    const byId = Object.fromEntries(inTab.map((todo) => [todo.id, todo]));
    const reordered = orderedIds.map((id) => byId[id]).filter(Boolean);
    inTab.forEach((todo) => {
      if (!orderedIds.includes(todo.id)) reordered.push(todo);
    });
    const result = [];
    let inserted = false;
    TODOS.forEach((todo) => {
      if (todo.list !== tabId) {
        result.push(todo);
      } else if (!inserted) {
        result.push(...reordered);
        inserted = true;
      }
    });
    if (!inserted) result.push(...reordered);
    TODOS = result;
  }

  let activeTodoTab = TODO_TABS[0]?.id || "prep";
  let checklistDefaultTabApplied = false;

  let TODOS = [
    // Cabin 7kg — personal item
    { id: "cab-passport", list: "prep", text: "Passport + ESTA / visa printout" },
    { id: "cab-wallet", list: "prep", text: "Wallet, cards, and a little USD cash" },
    { id: "cab-phone", list: "prep", text: "Phone, cable, and charged power bank" },
    { id: "cab-meds", list: "prep", text: "Day-of meds and a small first-aid pouch" },
    { id: "cab-eyes", list: "prep", text: "Glasses or contacts + solution" },
    { id: "cab-comfort", list: "prep", text: "Headphones, earplugs, and eye mask" },
    { id: "cab-layer", list: "prep", text: "Light layer or scarf for cold cabin air" },
    { id: "cab-liquids", list: "prep", text: "Clear bag · liquids 100 ml or under" },
    { id: "cab-weight", list: "prep", text: "Weigh bag — keep the personal item under 7kg" },
    // Checked bag
    { id: "gip-coat", list: "gip", text: "Winter coat suitable for ~0–10°C days" },
    { id: "gip-formal", list: "gip", text: "Conference outfit (jacket / dress pants or equivalent)" },
    { id: "gip-shirts", list: "gip", text: "2–3 shirts or blouses + tie or scarf if needed" },
    { id: "gip-daily", list: "gip", text: "Casual tops and bottoms for 5–6 days" },
    { id: "gip-knit", list: "gip", text: "Warm sweater or hoodie for evenings" },
    { id: "gip-shoes", list: "gip", text: "Dress shoes + comfortable walking shoes" },
    { id: "gip-socks", list: "gip", text: "Socks and underwear · trip length + 1–2 spares" },
    { id: "gip-sleep", list: "gip", text: "Sleepwear and compact slippers" },
    { id: "gip-toiletry", list: "gip", text: "Toiletries in sealed bags (brush, cleanser, moisturizer)" },
    { id: "gip-rain", list: "gip", text: "Compact umbrella or light rain shell" },
    { id: "gip-tote", list: "gip", text: "Foldable tote for museums and groceries" },
    // Carry-on
    { id: "hc-bookings", list: "hand", text: "Flight and all three hotel confirmation PDFs / printouts" },
    { id: "hc-laptop", list: "hand", text: "Laptop or tablet + charger and U.S. plug adapter" },
    { id: "hc-slides", list: "hand", text: "Talk slides offline and USB backup" },
    { id: "hc-spare", list: "hand", text: "One spare outfit + underwear (if checked bag is delayed)" },
    { id: "hc-notes", list: "hand", text: "Pen, small notebook, and business cards" },
    { id: "hc-conf", list: "hand", text: "Conference badge printout or QR if issued early" },
    { id: "hc-snack", list: "hand", text: "Light snacks and an empty bottle for after security" },
    { id: "hc-charger", list: "hand", text: "Multi-port charger / cable kit for hotel nights" },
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

  const FIRESTORE_DOC = "trips/us-trip-2027";
  const LEGACY_LOCAL_KEYS = [
    "us-trip-2027-todos",
    "us-trip-2027-todo-items",
    "us-trip-2027-todo-items-en",
    "us-trip-2027-page",
    "us-trip-2027-page-en",
  ];

  function clearLegacyLocalStorage() {
    try {
      LEGACY_LOCAL_KEYS.forEach((key) => localStorage.removeItem(key));
    } catch {
      /* ignore */
    }
  }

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
    return `<span class="chip ${chipToneClass(tone)}" data-tag-key="${escapeHtml(region)}">${formatMultilineHtml(region)}</span>`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatMultilineHtml(str) {
    return escapeHtml(str || "").replace(/\n/g, "<br>");
  }

  let btnTones = {
    site: "none",
    call: "none",
    map: "none",
    route: "none",
    ctaDays: "coral",
    ctaFlights: "none",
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

  function ensureHeroCtaBtnKeys() {
    document.querySelectorAll(".hero-cta a.btn").forEach((btn) => {
      if (btn.dataset.btnKey) return;
      const href = btn.getAttribute("href") || "";
      const text = btn.textContent || "";
      if (href.includes("#days") || /itinerary/i.test(text)) {
        btn.dataset.btnKey = "ctaDays";
      } else if (href.includes("#flights") || /flight/i.test(text)) {
        btn.dataset.btnKey = "ctaFlights";
      }
      btn.classList.remove("btn-coral", "btn-outline");
    });
  }

  function applyBtnTonesToDom() {
    ensureHeroCtaBtnKeys();
    document.querySelectorAll(".map-btn, .hero-cta a.btn, .btn[data-btn-key]").forEach((btn) => {
      const key = resolveBtnKey(btn);
      if (!key) return;
      btn.dataset.btnKey = key;
      TAG_TONE_CLASSES.forEach((cls) => btn.classList.remove(cls));
      btn.classList.remove("btn-coral", "btn-outline");
      btn.classList.add(chipToneClass(toneForBtn(key)));
    });
  }

  function resolveBtnKey(el) {
    if (!el) return "";
    if (el.dataset.btnKey) return el.dataset.btnKey;
    if (el.classList.contains("map-btn-site")) return "site";
    if (el.classList.contains("map-btn-route")) return "route";
    if (el.closest(".hero-cta")) {
      const href = el.getAttribute("href") || "";
      const text = el.textContent || "";
      if (href.includes("#days") || /itinerary/i.test(text)) return "ctaDays";
      if (href.includes("#flights") || /flight/i.test(text)) return "ctaFlights";
    }
    const href = el.getAttribute("href") || "";
    if (href.startsWith("tel:")) return "call";
    if (el.classList.contains("map-btn")) return "map";
    return "";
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

  function defaultRegionForDay(day) {
    const place = String(day?.place || "").trim();
    if (!place) return "Trip";
    return place.split(/[·,→]/)[0].trim() || "Trip";
  }

  function newTimelineItemId() {
    return `stop-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function ensureTimelineItemIds(day) {
    if (!day || !Array.isArray(day.items)) return;
    day.items.forEach((item) => {
      if (!item || typeof item !== "object") return;
      if (!item.id) item.id = newTimelineItemId();
    });
  }

  function addTimelineItem() {
    if (!isEditMode()) return;
    const day = DAYS.find((d) => d.id === activeId) || DAYS[0];
    if (!day) return;
    runBeforeRerender();
    ensureTimelineItemIds(day);
    day.items.push({
      id: newTimelineItemId(),
      time: "Time",
      title: "New stop",
      region: defaultRegionForDay(day),
      note: "Add details…",
    });
    renderTimeline(false);
    runAfterRerender();
    window.dispatchEvent(new CustomEvent("trip-days-changed"));
  }

  function removeTimelineItem(itemId) {
    if (!isEditMode()) return;
    const day = DAYS.find((d) => d.id === activeId) || DAYS[0];
    if (!day || !Array.isArray(day.items)) return;
    ensureTimelineItemIds(day);
    if (day.items.length <= 1) return;
    const next = day.items.filter((item) => item.id !== itemId);
    if (next.length === day.items.length) return;
    runBeforeRerender();
    day.items = next;
    renderTimeline(false);
    runAfterRerender();
    window.dispatchEvent(new CustomEvent("trip-days-changed"));
  }

  function reorderTimelineItems(orderedIds) {
    if (!isEditMode()) return;
    const day = DAYS.find((d) => d.id === activeId) || DAYS[0];
    if (!day || !Array.isArray(day.items)) return;
    ensureTimelineItemIds(day);
    runBeforeRerender();
    const byId = Object.fromEntries(day.items.map((item) => [item.id, item]));
    const next = orderedIds.map((id) => byId[id]).filter(Boolean);
    day.items.forEach((item) => {
      if (!orderedIds.includes(item.id)) next.push(item);
    });
    day.items = next;
    renderTimeline(false);
    runAfterRerender();
    window.dispatchEvent(new CustomEvent("trip-days-changed"));
  }

  function renderTimeline(animate) {
    if (!panel) return;
    const day = DAYS.find((d) => d.id === activeId) || DAYS[0];
    ensureTimelineItemIds(day);
    const editing = isEditMode();
    const canRemove = editing && day.items.length > 1;

    panel.innerHTML = `
      <div class="day-header">
        <div>
          <h3>${formatMultilineHtml(day.title)}</h3>
          <p>${formatMultilineHtml(day.place)}</p>
        </div>
      </div>
      <ol class="timeline">
        ${day.items
          .map((item, index) => {
            const removeBtn = canRemove
              ? `<button type="button" class="timeline-remove" data-timeline-remove="${escapeHtml(item.id)}" aria-label="Remove stop">Delete</button>`
              : "";
            const dragHandle = editing
              ? `<span class="timeline-drag" aria-hidden="true" title="Drag to reorder">⠿</span>`
              : "";
            const noteHtml =
              item.note || editing
                ? `<p class="timeline-note">${formatMultilineHtml(item.note || "")}</p>`
                : "";
            return `
          <li class="timeline-item${editing ? " is-editing-item is-draggable" : ""}" data-item-index="${index}" data-reorder-id="${escapeHtml(item.id)}">
            ${dragHandle}
            <span class="timeline-dot" aria-hidden="true"></span>
            <p class="timeline-time">${formatMultilineHtml(item.time)}</p>
            <div class="timeline-body">
              <div class="timeline-body-top">
                <h4>${formatMultilineHtml(item.title)}</h4>
                ${removeBtn}
              </div>
              ${regionChip(item.region)}
              ${noteHtml}
              ${editing ? "" : mapLinks(item)}
            </div>
          </li>`;
          })
          .join("")}
        ${
          editing
            ? `<li class="timeline-add-row">
                <button type="button" class="timeline-add-btn" id="timeline-add-btn">+ Add stop</button>
              </li>`
            : ""
        }
      </ol>
    `;

    if (editing) {
      panel.querySelectorAll("[data-timeline-remove]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          removeTimelineItem(btn.dataset.timelineRemove);
        });
      });
      panel.querySelector("#timeline-add-btn")?.addEventListener("click", (e) => {
        e.preventDefault();
        addTimelineItem();
      });
      const list = panel.querySelector(".timeline");
      enableListReorder(list, ".timeline-item[data-reorder-id]", (ids) => {
        reorderTimelineItems(ids);
      });
    }

    panel.classList.remove("is-bounce");
    if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      void panel.offsetWidth;
      panel.classList.add("is-bounce");
    }
  }

  renderSwitcher();
  renderTimeline(false);

  const PLACE_FILTER_ALIASES = { 全部: "All", 機場: "Airport", 住宿: "Stay", 景點: "Sight", 會議: "Conference" };
  const PLACE_KIND_DEFAULTS = ["Airport", "Stay", "Sight", "Conference"];
  let PLACE_KINDS_CUSTOM = [];

  function placeKindOptions() {
    const kinds = [];
    const add = (kind) => {
      const name = String(kind || "").trim();
      if (!name || name === "All" || kinds.includes(name)) return;
      kinds.push(name);
    };
    PLACE_KIND_DEFAULTS.forEach(add);
    PLACE_KINDS_CUSTOM.forEach(add);
    PLACE_CARDS.forEach((place) => add(place.kind));
    return kinds;
  }

  function placeKinds() {
    return ["All", ...placeKindOptions()];
  }

  function normalizePlaceFilter(kind) {
    const mapped = PLACE_FILTER_ALIASES[kind] || kind;
    return placeKinds().includes(mapped) ? mapped : "All";
  }

  function addPlaceKind(rawName) {
    const name = String(rawName || "").trim();
    if (!name || name === "All") return null;
    if (PLACE_FILTER_ALIASES[name]) return PLACE_FILTER_ALIASES[name];
    if (!placeKindOptions().includes(name)) {
      PLACE_KINDS_CUSTOM.push(name);
    }
    return name;
  }

  function setPlaceKindForCard(index, kind) {
    if (!isEditMode()) return;
    const idx = Number(index);
    const place = PLACE_CARDS[idx];
    if (!place) return;
    const next = addPlaceKind(kind) || place.kind || "Sight";
    place.kind = next;
    runBeforeRerender();
    renderPlaceFilters();
    renderPlaces();
    runAfterRerender();
    window.dispatchEvent(new CustomEvent("trip-places-changed"));
  }

  let placeFilter = "All";
  let placeKindComposer = null; // null | { forIndex: number|null }

  function openPlaceKindComposer(forIndex = null) {
    if (!isEditMode()) return;
    placeKindComposer = {
      forIndex: Number.isInteger(Number(forIndex)) ? Number(forIndex) : null,
    };
    runBeforeRerender();
    renderPlaceFilters();
    renderPlaces();
    runAfterRerender();
    window.setTimeout(() => {
      document.getElementById("place-kind-new-input")?.focus();
    }, 0);
  }

  function closePlaceKindComposer() {
    placeKindComposer = null;
    runBeforeRerender();
    renderPlaceFilters();
    renderPlaces();
    runAfterRerender();
  }

  function submitPlaceKindComposer(rawName) {
    if (!isEditMode()) return;
    const next = addPlaceKind(rawName);
    if (!next) {
      document.getElementById("place-kind-new-input")?.focus();
      return;
    }
    const idx = placeKindComposer?.forIndex;
    if (Number.isInteger(idx) && PLACE_CARDS[idx]) {
      PLACE_CARDS[idx].kind = next;
    }
    placeKindComposer = null;
    placeFilter = next;
    runBeforeRerender();
    renderPlaceFilters();
    renderPlaces();
    runAfterRerender();
    window.dispatchEvent(new CustomEvent("trip-places-changed"));
  }

  function placeKindComposerHtml() {
    if (!placeKindComposer) return "";
    return `
      <div class="place-kind-composer" id="place-kind-composer">
        <input
          id="place-kind-new-input"
          class="place-kind-new-input"
          type="text"
          maxlength="32"
          placeholder="e.g. Food"
          aria-label="New place type"
        />
        <button type="button" class="place-kind-new-save" id="place-kind-new-save">Add</button>
        <button type="button" class="place-kind-new-cancel" id="place-kind-new-cancel">Cancel</button>
      </div>`;
  }

  function bindPlaceKindComposer(root) {
    const box = root?.querySelector?.("#place-kind-composer");
    if (!box) return;
    const input = box.querySelector("#place-kind-new-input");
    box.querySelector("#place-kind-new-save")?.addEventListener("click", (e) => {
      e.preventDefault();
      submitPlaceKindComposer(input?.value || "");
    });
    box.querySelector("#place-kind-new-cancel")?.addEventListener("click", (e) => {
      e.preventDefault();
      closePlaceKindComposer();
    });
    input?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        submitPlaceKindComposer(input.value || "");
      } else if (e.key === "Escape") {
        e.preventDefault();
        closePlaceKindComposer();
      }
    });
  }

  function addPlaceCard() {
    if (!isEditMode()) return;
    runBeforeRerender();
    const kind = placeFilter !== "All" ? placeFilter : "Sight";
    PLACE_CARDS.push({
      area: "New area",
      kind,
      tone: "none",
      name: "New place",
      address: "Address",
      query: "",
      when: "When",
      navFrom: null,
      details: ["Add details…"],
    });
    renderPlaceFilters();
    renderPlaces();
    runAfterRerender();
    window.dispatchEvent(new CustomEvent("trip-places-changed"));
  }

  function removePlaceCard(index) {
    if (!isEditMode()) return;
    const idx = Number(index);
    if (!Number.isInteger(idx) || idx < 0 || idx >= PLACE_CARDS.length) return;
    runBeforeRerender();
    PLACE_CARDS.splice(idx, 1);
    if (
      placeFilter !== "All" &&
      !PLACE_CARDS.some((place) => place.kind === placeFilter)
    ) {
      placeFilter = "All";
    }
    renderPlaceFilters();
    renderPlaces();
    runAfterRerender();
    window.dispatchEvent(new CustomEvent("trip-places-changed"));
  }

  function renderPlaceFilters() {
    const filtersEl = document.getElementById("place-filters");
    if (!filtersEl) return;
    const kinds = placeKinds();
    const editing = isEditMode();
    if (!editing) placeKindComposer = null;
    placeFilter = normalizePlaceFilter(placeFilter);

    filtersEl.innerHTML =
      kinds
        .map((kind) => {
          const selected = kind === placeFilter;
          return `
        <button
          type="button"
          class="place-filter${selected ? " is-active" : ""}"
          aria-pressed="${selected}"
          data-kind="${escapeHtml(kind)}"
        >${escapeHtml(kind)}</button>`;
        })
        .join("") +
      (editing
        ? placeKindComposer
          ? placeKindComposerHtml()
          : `<button type="button" class="place-filter place-filter-add" id="place-kind-add-btn">+ Type</button>`
        : "");

    filtersEl.querySelectorAll(".place-filter[data-kind]").forEach((btn) => {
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

    filtersEl.querySelector("#place-kind-add-btn")?.addEventListener("click", (e) => {
      e.preventDefault();
      openPlaceKindComposer(null);
    });
    bindPlaceKindComposer(filtersEl);
  }

  function renderPlaces() {
    const rail = document.getElementById("places-list");
    if (!rail) return;
    const editing = isEditMode();

    const indexed = PLACE_CARDS.map((place, index) => ({ place, index })).filter(
      ({ place }) => placeFilter === "All" || place.kind === placeFilter
    );

    if (!indexed.length && !editing) {
      rail.innerHTML = `<p class="place-empty">No places in this category yet.</p>`;
      return;
    }

    rail.innerHTML =
      indexed
        .map(({ place, index }) => {
          const searchUrl = mapSearch(place.query || place.name || place.address);
          const navUrl = place.navFrom
            ? mapDir(place.navFrom, place.query || place.name)
            : mapNavTo(place.query || place.name);
          const embedUrl = mapEmbed(place.query || place.name || place.address);
          const siteBtn = place.website
            ? `<a class="${mapBtnClass("site")} map-btn-site" data-btn-key="site" href="${escapeHtml(place.website.url)}" target="_blank" rel="noopener">${escapeHtml(place.website.label)}</a>`
            : "";
          const callBtn = place.phone
            ? `<a class="${mapBtnClass("call")}" data-btn-key="call" href="tel:${escapeHtml(place.phone)}">Call ${escapeHtml(place.phoneLabel || place.phone)}</a>`
            : "";
          const removeBtn = editing
            ? `<button type="button" class="place-remove" data-place-remove="${index}" aria-label="Delete place">Delete</button>`
            : "";
          const details =
            place.details && place.details.length
              ? place.details
              : editing
                ? [""]
                : null;

          const kindOptions = placeKindOptions();
          if (place.kind && !kindOptions.includes(place.kind)) {
            kindOptions.push(place.kind);
          }
          const kindSelect = editing
            ? `<label class="place-kind-field">
                <span class="place-kind-label">Type</span>
                <select class="place-kind-select" data-place-kind="${index}" aria-label="Place type">
                  ${kindOptions
                    .map(
                      (kind) =>
                        `<option value="${escapeHtml(kind)}"${
                          kind === place.kind ? " selected" : ""
                        }>${escapeHtml(kind)}</option>`
                    )
                    .join("")}
                  <option value="__add__">+ Add type…</option>
                </select>
              </label>`
            : "";

          return `
        <article class="place-card frame${editing ? " is-editing-place" : ""}" data-kind="${escapeHtml(place.kind)}" data-place-index="${index}">
          ${removeBtn}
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
              <span class="place-when">${formatMultilineHtml(place.when || "")}</span>
              <span class="chip ${chipToneClass(toneForTag(place.area, place.tone || "none"))}" data-tag-key="${escapeHtml(place.area)}">${
                editing
                  ? formatMultilineHtml(place.area)
                  : `${formatMultilineHtml(place.area)} · ${escapeHtml(place.kind)}`
              }</span>
              ${kindSelect}
            </div>
            <h3>${formatMultilineHtml(place.name)}</h3>
            <p class="place-addr">${formatMultilineHtml(place.address || "")}</p>
            ${
              editing
                ? `<div class="place-map-pin" data-place-pin="${index}">
              <p class="place-map-pin-title">地圖定位</p>
              <p class="place-map-pin-help">去 Google Maps 開個地點 → 撳「分享」→「複製連結」→ 貼喺下面</p>
              <div class="place-map-pin-row">
                <input
                  class="place-query"
                  type="url"
                  inputmode="url"
                  autocomplete="off"
                  spellcheck="false"
                  placeholder="貼 Google Maps 連結呢度"
                  value="${escapeHtml(place.query || "")}"
                  aria-label="Google Maps link"
                />
                <button type="button" class="place-map-paste" data-place-paste="${index}">Paste</button>
              </div>
            </div>`
                : ""
            }
            ${
              details
                ? `<ul class="place-details">${details
                    .map((line) => `<li>${formatMultilineHtml(line)}</li>`)
                    .join("")}</ul>`
                : ""
            }
            ${
              editing
                ? ""
                : `<div class="place-actions">
              ${siteBtn}
              ${callBtn}
              <a class="${mapBtnClass("map")}" data-btn-key="map" href="${escapeHtml(searchUrl)}" target="_blank" rel="noopener">Map details</a>
              <a class="${mapBtnClass("route")} map-btn-route" data-btn-key="route" href="${escapeHtml(navUrl)}" target="_blank" rel="noopener">Directions</a>
            </div>`
            }
          </div>
        </article>`;
        })
        .join("") +
      (editing
        ? `<div class="place-add-row">
            <button type="button" class="place-add-btn" id="place-add-btn">+ Add place</button>
          </div>`
        : !indexed.length
          ? `<p class="place-empty">No places in this category yet.</p>`
          : "");

    if (editing) {
      rail.querySelectorAll("[data-place-remove]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          removePlaceCard(btn.dataset.placeRemove);
        });
      });
      rail.querySelector("#place-add-btn")?.addEventListener("click", (e) => {
        e.preventDefault();
        addPlaceCard();
      });

      rail.querySelectorAll(".place-kind-select").forEach((select) => {
        select.addEventListener("change", () => {
          const idx = select.dataset.placeKind;
          const value = select.value;
          if (value === "__add__") {
            openPlaceKindComposer(idx);
            return;
          }
          setPlaceKindForCard(idx, value);
        });
      });

      const applyMapPin = (index, raw, inputEl) => {
        const idx = Number(index);
        const place = PLACE_CARDS[idx];
        if (!place) return;
        const normalized = normalizeMapQuery(raw) || String(raw || "").trim();
        const next =
          normalized || place.name || place.address || place.query || "New place";
        place.query = next;
        if (inputEl && inputEl.value !== next) inputEl.value = next;
        const card = rail.querySelector(`[data-place-index="${idx}"]`);
        const iframe = card?.querySelector(".place-map iframe");
        if (iframe) {
          iframe.src = mapEmbed(next);
        }
        window.dispatchEvent(new CustomEvent("trip-places-changed"));
      };

      rail.querySelectorAll(".place-query").forEach((input) => {
        const card = input.closest("[data-place-index]");
        const idx = card?.dataset.placeIndex;
        input.addEventListener("change", () => applyMapPin(idx, input.value, input));
        input.addEventListener("paste", () => {
          window.setTimeout(() => applyMapPin(idx, input.value, input), 0);
        });
      });

      rail.querySelectorAll("[data-place-paste]").forEach((btn) => {
        btn.addEventListener("click", async (e) => {
          e.preventDefault();
          e.stopPropagation();
          const idx = btn.dataset.placePaste;
          const card = rail.querySelector(`[data-place-index="${idx}"]`);
          const input = card?.querySelector(".place-query");
          try {
            const text = await navigator.clipboard.readText();
            if (input) input.value = text.trim();
            applyMapPin(idx, text, input);
          } catch (_) {
            input?.focus();
            input?.select();
          }
        });
      });
    }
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

  function addTodoTab(label) {
    if (!isEditMode() || applyingRemote) return;
    const name = String(label || "").trim() || "New list";
    const id = `list-${Date.now().toString(36)}`;
    TODO_TABS.push({
      id,
      label: name,
      hint: "Custom checklist",
    });
    activeTodoTab = id;
    commitTodoListChange();
  }

  function removeTodoTab(tabId) {
    if (!isEditMode() || applyingRemote) return;
    if (!tabId || TODO_TABS.length <= 1) return;
    if (!TODO_TABS.some((tab) => tab.id === tabId)) return;
    TODO_TABS = TODO_TABS.filter((tab) => tab.id !== tabId);
    TODOS = TODOS.filter((todo) => todo.list !== tabId);
    if (activeTodoTab === tabId) {
      activeTodoTab = TODO_TABS[0].id;
    }
    todoState = normalizeTodoState(todoState);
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

  function enableListReorder(container, itemSelector, onReorder) {
    if (!container) return;
    let dragId = null;
    let dragged = false;

    container.querySelectorAll(itemSelector).forEach((el) => {
      el.setAttribute("draggable", "true");
      el.addEventListener("dragstart", (e) => {
        if (
          e.target.closest(
            ".todo-tab-label.is-editable, .todo-text.is-editable, .todo-remove, .todo-tab-remove, .todo-tab-add, .timeline-remove, .timeline-add-row, .timeline-add-btn, .is-editable, input, a, .todo-add-row"
          )
        ) {
          e.preventDefault();
          return;
        }
        dragId = el.dataset.reorderId;
        dragged = false;
        el.classList.add("is-dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", dragId || "");
      });
      el.addEventListener("dragend", () => {
        el.classList.remove("is-dragging");
        container.querySelectorAll(".is-drag-over").forEach((node) => node.classList.remove("is-drag-over"));
        dragId = null;
      });
      el.addEventListener("dragover", (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        el.classList.add("is-drag-over");
      });
      el.addEventListener("dragleave", () => {
        el.classList.remove("is-drag-over");
      });
      el.addEventListener("drop", (e) => {
        e.preventDefault();
        el.classList.remove("is-drag-over");
        const fromId = dragId || e.dataTransfer.getData("text/plain");
        const toId = el.dataset.reorderId;
        if (!fromId || !toId || fromId === toId) return;
        dragged = true;
        const ids = [...container.querySelectorAll(itemSelector)]
          .map((node) => node.dataset.reorderId)
          .filter(Boolean);
        const from = ids.indexOf(fromId);
        const to = ids.indexOf(toId);
        if (from < 0 || to < 0) return;
        ids.splice(from, 1);
        ids.splice(to, 0, fromId);
        onReorder(ids);
      });
      el.addEventListener("click", (e) => {
        if (dragged) {
          e.preventDefault();
          e.stopPropagation();
          dragged = false;
        }
      }, true);
    });
  }

  function renderTodoTabs() {
    if (!tabsEl) return;
    const editing = isEditMode();
    const canRemove = editing && TODO_TABS.length > 1;
    tabsEl.innerHTML =
      TODO_TABS.map((tab) => {
        const selected = tab.id === activeTodoTab;
        const items = todosForTab(tab.id);
        const done = items.filter((t) => todoState[t.id]).length;
        const remove =
          canRemove
            ? `<button type="button" class="todo-tab-remove" data-todo-tab-remove="${escapeHtml(tab.id)}" aria-label="Remove list">×</button>`
            : "";
        return `
        <button
          type="button"
          class="todo-tab${editing ? " is-draggable" : ""}"
          role="tab"
          data-todo-tab="${tab.id}"
          data-reorder-id="${tab.id}"
          aria-selected="${selected}"
        >
          ${editing ? `<span class="todo-drag" aria-hidden="true">⠿</span>` : ""}
          <span class="todo-tab-label">${formatMultilineHtml(tab.label)}</span>
          <span class="todo-tab-count">${done}/${items.length}</span>
          ${remove}
        </button>`;
      }).join("") +
      (editing
        ? `<button type="button" class="todo-tab-add" id="todo-tab-add" aria-label="Add checklist tab">+ Add list</button>`
        : "");

    tabsEl.querySelectorAll(".todo-tab").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        if (
          e.target &&
          e.target.closest &&
          e.target.closest(".todo-tab-label.is-editable, .todo-drag, .todo-tab-remove")
        ) {
          return;
        }
        const id = btn.dataset.todoTab;
        if (!id || id === activeTodoTab) return;
        runBeforeRerender();
        activeTodoTab = id;
        renderTodoTabs();
        renderTodos();
        runAfterRerender();
      });
    });

    if (editing) {
      tabsEl.querySelectorAll("[data-todo-tab-remove]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          const id = btn.dataset.todoTabRemove;
          if (!id) return;
          if (!window.confirm("Remove this checklist and its items?")) return;
          removeTodoTab(id);
        });
      });
      tabsEl.querySelector("#todo-tab-add")?.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const name = window.prompt("New checklist name", "New list");
        if (name == null) return;
        addTodoTab(name);
      });
      enableListReorder(tabsEl, ".todo-tab[data-reorder-id]", (ids) => {
        reorderTodoTabs(ids);
        commitTodoListChange();
      });
    }
  }

  function renderTodos() {
    if (!listEl) return;
    const tab = TODO_TABS.find((t) => t.id === activeTodoTab) || TODO_TABS[0];
    if (hintEl) hintEl.innerHTML = formatMultilineHtml(tab.hint || "");
    const editing = isEditMode();

    const items = todosForTab(activeTodoTab);
    const emptyMsg =
      !items.length && !editing
        ? `<li class="todo-empty">No items yet</li>`
        : "";
    listEl.innerHTML =
      items
        .map((todo) => {
          const checked = Boolean(todoState[todo.id]);
          const removeBtn = editing
            ? `<button type="button" class="todo-remove" data-todo-remove="${escapeHtml(todo.id)}" aria-label="Delete item">Delete</button>`
            : "";
          const dragHandle = editing
            ? `<span class="todo-drag" aria-hidden="true" title="Drag to reorder">⠿</span>`
            : "";
          if (editing) {
            return `
        <li class="todo-item is-editing-item is-draggable" data-reorder-id="${escapeHtml(todo.id)}">
          ${dragHandle}
          <div class="todo-main">
            <span class="todo-check-wrap" aria-hidden="true">
              <span class="todo-check${checked ? " is-checked" : ""}"></span>
            </span>
            <span class="todo-text">${formatMultilineHtml(todo.text)}</span>
          </div>
          ${removeBtn}
        </li>`;
          }
          return `
        <li class="todo-item" data-reorder-id="${escapeHtml(todo.id)}">
          <label>
            <input type="checkbox" data-todo="${escapeHtml(todo.id)}" ${checked ? "checked" : ""} />
            <span class="todo-check" aria-hidden="true"></span>
            <span class="todo-text">${formatMultilineHtml(todo.text)}</span>
          </label>
        </li>`;
        })
        .join("") +
      emptyMsg +
      (editing
        ? `
      <li class="todo-add-row">
        <input type="text" class="todo-add-input" placeholder="Add item…" aria-label="Add item" maxlength="120" />
        <button type="button" class="todo-add-btn">Add</button>
      </li>`
        : "");

    if (!editing) {
      listEl.querySelectorAll('input[type="checkbox"]').forEach((input) => {
        input.addEventListener("change", () => {
          const id = input.dataset.todo;
          if (!id || applyingRemote) return;
          todoState[id] = input.checked;
          updateTodoProgress();
          renderTodoTabs();
          persistTodoState();
        });
      });
    }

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

      enableListReorder(listEl, ".todo-item[data-reorder-id]", (ids) => {
        reorderTodosInTab(activeTodoTab, ids);
        commitTodoListChange();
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
    return `Cloud sync failed (${code || "unknown"})`;
  }

  function persistTodoState() {
    const ref = ensureFirebaseDoc();
    if (!ref) {
      setSyncStatus("Firebase unavailable — changes not saved");
      return;
    }
    setSyncStatus("Syncing…");
    ref
      .set(
        {
          checks: todoState,
          items: TODOS,
          todoTabs: TODO_TABS,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      )
      .then(() => setSyncStatus("Synced to cloud"))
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

  function mergePageRecords(existing, next) {
    const base = existing && typeof existing === "object" ? deepClone(existing) : {};
    const incoming = next && typeof next === "object" ? deepClone(next) : {};
    const mergedStatic = {
      ...(base.staticHtml || {}),
      ...(incoming.staticHtml || {}),
    };
    return {
      ...base,
      ...incoming,
      staticHtml: mergedStatic,
      todos: deepClone(TODOS),
      todoTabs: deepClone(TODO_TABS),
    };
  }

  function savePageContent(snapshot) {
    if (snapshot && Array.isArray(snapshot.todos)) {
      const normalized = normalizeTodoItems(snapshot.todos);
      if (normalized) {
        TODOS = normalized;
        todoState = normalizeTodoState(todoState);
      }
    }
    const ref = ensureFirebaseDoc();
    if (!ref) {
      return Promise.reject(new Error("Firebase unavailable"));
    }
    if (snapshot && Array.isArray(snapshot.todoTabs)) {
      applyTodoTabs(snapshot.todoTabs);
    }
    // Merge with existing page so multi-page edits (index vs places) do not wipe each other
    return ref.get().then((snap) => {
      const existing = snap.exists ? (snap.data() || {}).page : null;
      const pageRecord = mergePageRecords(existing, snapshot || {});
      return ref.set(
        {
          page: pageRecord,
          items: TODOS,
          checks: todoState,
          todoTabs: TODO_TABS,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
    });
  }

  function loadPageContent() {
    const ref = ensureFirebaseDoc();
    if (!ref) return Promise.resolve(null);
    return ref
      .get()
      .then((snap) => {
        if (!snap.exists) return null;
        const data = snap.data() || {};
        return data.page || null;
      })
      .catch((err) => {
        console.error(err);
        return null;
      });
  }

  function initTodos() {
    clearLegacyLocalStorage();
    todoState = normalizeTodoState({});
    renderTodoTabs();
    renderTodos();

    if (!window.isFirebaseConfigured || !window.isFirebaseConfigured()) {
      setSyncStatus("Firebase not configured (see FIREBASE_SETUP.md)");
      return;
    }

    if (typeof firebase === "undefined") {
      setSyncStatus("Firebase SDK failed to load");
      return;
    }

    try {
      ensureFirebaseDoc();
      if (!todoDocRef) {
        setSyncStatus("Firebase init failed");
        return;
      }
      setSyncStatus("Connecting to Firebase…");

      todoDocRef.onSnapshot(
        (snap) => {
          applyingRemote = true;
          if (snap.exists) {
            const data = snap.data() || {};
            if (Array.isArray(data.todoTabs) && data.todoTabs.length) {
              applyTodoTabs(data.todoTabs);
            }
            if (Array.isArray(data.items) && data.items.length) {
              applyTodoItems(data.items, data.checks || {});
            } else {
              todoState = normalizeTodoState(data.checks || {});
              todoDocRef
                .set({ items: TODOS, todoTabs: TODO_TABS }, { merge: true })
                .catch((err) => {
                  console.error(err);
                });
            }
          } else {
            todoState = normalizeTodoState({});
            todoDocRef
              .set({
                checks: todoState,
                items: TODOS,
                todoTabs: TODO_TABS,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
              })
              .catch((err) => {
                console.error(err);
                setSyncStatus(firebaseErrorText(err));
              });
          }
          // First paint: open the first tab in the user's saved order
          if (!checklistDefaultTabApplied && TODO_TABS.length) {
            activeTodoTab = TODO_TABS[0].id;
            checklistDefaultTabApplied = true;
          } else if (!TODO_TABS.some((tab) => tab.id === activeTodoTab)) {
            activeTodoTab = TODO_TABS[0]?.id || activeTodoTab;
          }
          runBeforeRerender();
          renderTodoTabs();
          renderTodos();
          runAfterRerender();
          setSyncStatus("Synced to cloud");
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

  const WEATHER_CITIES = {
    hkg: {
      id: "hkg",
      label: "Hong Kong",
      short: "HKG",
      lat: 22.3193,
      lon: 114.1694,
      tz: "Asia/Hong_Kong",
      className: "weather-city-hkg",
      liveCard: false,
    },
    fw: {
      id: "fw",
      label: "Fort Worth",
      short: "FW",
      lat: 32.7555,
      lon: -97.3308,
      tz: "America/Chicago",
      className: "weather-city-fw",
    },
    kn: {
      id: "kn",
      label: "Knoxville",
      short: "Knox",
      lat: 35.9606,
      lon: -83.9207,
      tz: "America/New_York",
      className: "weather-city-kn",
    },
    dal: {
      id: "dal",
      label: "Dallas",
      short: "Dallas",
      lat: 32.7767,
      lon: -96.797,
      tz: "America/Chicago",
      className: "weather-city-dal",
    },
  };

  const WEATHER_TRIP_DAYS = [
    {
      date: "2027-01-27",
      day: "27",
      month: "Jan",
      dow: "Wed",
      city: "fw",
      from: "hkg",
      shift: true,
      cityLabel: "Hong Kong → Fort Worth",
    },
    {
      date: "2027-01-28",
      day: "28",
      month: "Jan",
      dow: "Thu",
      city: "fw",
      cityLabel: "Fort Worth",
    },
    {
      date: "2027-01-29",
      day: "29",
      month: "Jan",
      dow: "Fri",
      city: "kn",
      from: "fw",
      shift: true,
      cityLabel: "DFW → Knoxville",
    },
    {
      date: "2027-01-30",
      day: "30",
      month: "Jan",
      dow: "Sat",
      city: "kn",
      cityLabel: "Knoxville",
    },
    {
      date: "2027-01-31",
      day: "31",
      month: "Jan",
      dow: "Sun",
      city: "dal",
      from: "kn",
      shift: true,
      cityLabel: "Knoxville → Dallas",
    },
    {
      date: "2027-02-01",
      day: "1",
      month: "Feb",
      dow: "Mon",
      city: "dal",
      cityLabel: "Dallas",
    },
    {
      date: "2027-02-02",
      day: "2",
      month: "Feb",
      dow: "Tue",
      city: "hkg",
      from: "dal",
      shift: true,
      cityLabel: "Dallas → Hong Kong",
    },
  ];

  function weatherCodeLabel(code) {
    const c = Number(code);
    if (c === 0) return "Clear";
    if (c === 1) return "Mainly clear";
    if (c === 2) return "Partly cloudy";
    if (c === 3) return "Overcast";
    if (c === 45 || c === 48) return "Fog";
    if (c >= 51 && c <= 57) return "Drizzle";
    if (c >= 61 && c <= 67) return "Rain";
    if (c >= 71 && c <= 77) return "Snow";
    if (c >= 80 && c <= 82) return "Showers";
    if (c >= 85 && c <= 86) return "Snow showers";
    if (c >= 95) return "Thunderstorm";
    return "Mixed";
  }

  function weatherIconSvg(code) {
    const c = Number(code);
    if (c === 0 || c === 1) {
      return `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><circle cx="24" cy="24" r="9" fill="currentColor" opacity="0.85"/><g stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity="0.55"><path d="M24 6v4M24 38v4M6 24h4M38 24h4M11 11l3 3M34 34l3 3M37 11l-3 3M14 34l-3 3"/></g></svg>`;
    }
    if (c === 2) {
      return `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><circle cx="18" cy="20" r="8" fill="currentColor" opacity="0.8"/><path d="M14 32h22a7 7 0 0 0 0-14 9 9 0 0 0-17-3 8 8 0 0 0-5 17z" fill="currentColor" opacity="0.45"/></svg>`;
    }
    if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82) || (c >= 51 && c <= 57)) {
      return `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><path d="M10 28h28a8 8 0 0 0 0-16 10 10 0 0 0-19-3 9 9 0 0 0-9 19z" fill="currentColor" opacity="0.5"/><path d="M16 34h4M24 34h4M32 34h4" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity="0.75"/></svg>`;
    }
    if ((c >= 71 && c <= 77) || (c >= 85 && c <= 86)) {
      return `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><path d="M10 26h28a8 8 0 0 0 0-16 10 10 0 0 0-19-3 9 9 0 0 0-9 19z" fill="currentColor" opacity="0.45"/><path d="M18 34l2 3M24 33l2 3M30 34l2 3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/></svg>`;
    }
    return `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><path d="M8 28h32a8 8 0 0 0 0-16 11 11 0 0 0-21-2 9 9 0 0 0-11 18z" fill="currentColor" opacity="0.55"/></svg>`;
  }

  function formatTempC(value) {
    if (value == null || Number.isNaN(Number(value))) return "–";
    const n = Math.round(Number(value));
    return `${n}°`;
  }

  function dailyByDate(payload) {
    const map = new Map();
    if (!payload || !payload.daily || !Array.isArray(payload.daily.time)) return map;
    payload.daily.time.forEach((date, i) => {
      map.set(date, {
        date,
        high: payload.daily.temperature_2m_max?.[i],
        low: payload.daily.temperature_2m_min?.[i],
        code: payload.daily.weather_code?.[i],
        precip: payload.daily.precipitation_probability_max?.[i],
      });
    });
    return map;
  }

  async function fetchCityWeather(city) {
    const url =
      `https://api.open-meteo.com/v1/forecast` +
      `?latitude=${city.lat}&longitude=${city.lon}` +
      `&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
      `&timezone=${encodeURIComponent(city.tz)}` +
      `&forecast_days=16`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Weather ${city.id} HTTP ${res.status}`);
    const data = await res.json();
    return {
      city,
      current: data.current || null,
      daily: dailyByDate(data),
      fetchedAt: Date.now(),
    };
  }

  function renderLiveCityCard(entry) {
    const { city, current } = entry;
    const temp = current?.temperature_2m;
    const feels = current?.apparent_temperature;
    const code = current?.weather_code;
    const wind = current?.wind_speed_10m;
    const humidity = current?.relative_humidity_2m;
    return `
      <article class="weather-city ${city.className}" data-weather-city="${city.id}">
        <div class="weather-city-top">
          <p class="weather-city-label">${escapeHtml(city.label)}</p>
          <span class="weather-live-pill">Live</span>
        </div>
        <p class="weather-city-range"><span class="wx-hi">${escapeHtml(formatTempC(temp))}</span></p>
        <p class="weather-city-f">Feels ${escapeHtml(formatTempC(feels))}</p>
        <p class="weather-city-cond">${escapeHtml(weatherCodeLabel(code))}</p>
        <p class="weather-city-meta">Wind ${escapeHtml(wind == null ? "–" : `${Math.round(wind)} km/h`)} · Humidity ${escapeHtml(humidity == null ? "–" : `${Math.round(humidity)}%`)}</p>
        <p class="weather-day-icon weather-city-icon">${weatherIconSvg(code)}</p>
      </article>`;
  }

  function renderTripDayCard(day, byCity) {
    const primary = byCity[day.city];
    const secondary = day.from ? byCity[day.from] : null;
    const primaryDay = primary?.daily.get(day.date);
    const secondaryDay = secondary?.daily.get(day.date);
    const live = Boolean(primaryDay);
    const shift = Boolean(day.shift);

    let tempsHtml;
    let cond;
    if (live && shift && secondaryDay) {
      tempsHtml = `<strong>${escapeHtml(formatTempC(secondaryDay.high))}→${escapeHtml(formatTempC(primaryDay.high))}</strong> <span>${escapeHtml(formatTempC(primaryDay.low))}</span>`;
      cond = `${weatherCodeLabel(secondaryDay.code)} → ${weatherCodeLabel(primaryDay.code)}`;
    } else if (live) {
      tempsHtml = `<strong>${escapeHtml(formatTempC(primaryDay.high))}</strong> <span>${escapeHtml(formatTempC(primaryDay.low))}</span>`;
      const precip =
        primaryDay.precip != null ? ` · ${Math.round(primaryDay.precip)}% rain` : "";
      cond = `${weatherCodeLabel(primaryDay.code)}${precip}`;
    } else {
      tempsHtml = `<strong class="wx-pending">–</strong> <span>high / low</span>`;
      cond = "Live forecast pending";
    }

    const code = live ? primaryDay.code : 3;
    return `
      <article class="weather-day${shift ? " weather-day-shift" : ""}${live ? " is-live" : " is-pending"}" role="listitem" data-city="${day.city}" data-date="${day.date}">
        <p class="weather-day-date"><span>${escapeHtml(day.day)}</span> ${escapeHtml(day.month)}</p>
        <p class="weather-day-dow">${escapeHtml(day.dow)}</p>
        <p class="weather-day-city">${escapeHtml(day.cityLabel)}</p>
        <p class="weather-day-icon">${weatherIconSvg(code)}</p>
        <p class="weather-day-temps">${tempsHtml}</p>
        <p class="weather-day-cond">${escapeHtml(cond)}</p>
        ${live ? `<p class="weather-day-badge">Forecast</p>` : `<p class="weather-day-badge is-muted">Soon</p>`}
      </article>`;
  }

  async function initWeather() {
    const citiesEl = document.getElementById("weather-cities");
    const stripEl = document.getElementById("weather-strip");
    const subtitleEl = document.getElementById("weather-subtitle");
    const refreshBtn = document.getElementById("weather-refresh");
    if (!citiesEl || !stripEl) return;

    let timer = null;

    const load = async () => {
      citiesEl.setAttribute("aria-busy", "true");
      stripEl.setAttribute("aria-busy", "true");
      if (subtitleEl) subtitleEl.textContent = "Updating live weather…";

      try {
        const entries = await Promise.all(
          Object.values(WEATHER_CITIES).map((city) => fetchCityWeather(city))
        );
        const byCity = Object.fromEntries(entries.map((entry) => [entry.city.id, entry]));

        citiesEl.innerHTML = entries
          .filter((entry) => entry.city.liveCard !== false)
          .map(renderLiveCityCard)
          .join("");
        stripEl.innerHTML = WEATHER_TRIP_DAYS.map((day) =>
          renderTripDayCard(day, byCity)
        ).join("");

        const liveDays = WEATHER_TRIP_DAYS.filter((day) =>
          byCity[day.city]?.daily.has(day.date)
        ).length;
        const updated = new Date();
        const stamp = updated.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });

        if (subtitleEl) {
          subtitleEl.textContent =
            liveDays > 0
              ? `Live now · ${liveDays}/${WEATHER_TRIP_DAYS.length} trip days have forecast · updated ${stamp}`
              : `Live now in each city · trip-day forecast unlocks ~16 days out · updated ${stamp}`;
        }

        citiesEl.setAttribute("aria-busy", "false");
        stripEl.setAttribute("aria-busy", "false");
        if (refreshBtn) refreshBtn.hidden = false;
        applyBtnTonesToDom();
      } catch (err) {
        console.error(err);
        if (subtitleEl) subtitleEl.textContent = "Live weather unavailable — retry shortly";
        citiesEl.innerHTML = `
          <article class="weather-city weather-city-fw">
            <p class="weather-city-label">Weather</p>
            <p class="weather-city-cond">Could not reach Open-Meteo. Check your connection and tap Refresh.</p>
          </article>`;
        stripEl.innerHTML = WEATHER_TRIP_DAYS.map((day) =>
          renderTripDayCard(day, {})
        ).join("");
        if (refreshBtn) refreshBtn.hidden = false;
      }
    };

    refreshBtn?.addEventListener("click", () => {
      void load();
    });

    await load();
    timer = window.setInterval(() => {
      void load();
    }, 30 * 60 * 1000);
    window.addEventListener(
      "beforeunload",
      () => {
        if (timer) window.clearInterval(timer);
      },
      { once: true }
    );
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

  const WORLD_CLOCKS = [
    {
      id: "hkg",
      label: "HKG",
      short: "HKG",
      tz: "Asia/Hong_Kong",
      home: true,
      className: "world-clock-hkg",
    },
    {
      id: "dal",
      label: "Dallas",
      short: "DFW",
      tz: "America/Chicago",
      className: "world-clock-dal",
    },
    {
      id: "kn",
      label: "Knoxville",
      short: "TYS",
      tz: "America/New_York",
      className: "world-clock-kn",
    },
  ];

  function clockParts(date, timeZone) {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-GB", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        weekday: "short",
        day: "numeric",
        month: "short",
        hour12: false,
      })
        .formatToParts(date)
        .filter((part) => part.type !== "literal")
        .map((part) => [part.type, part.value])
    );
    return {
      hour: parts.hour || "00",
      minute: parts.minute || "00",
      second: parts.second || "00",
      day: [parts.weekday, parts.day, parts.month].filter(Boolean).join(" "),
    };
  }

  function setTextIfChanged(el, value) {
    if (!el) return;
    if (el.textContent !== value) el.textContent = value;
  }

  function mountWorldClock() {
    const listEl = document.getElementById("world-clock-list");
    if (!listEl || listEl.dataset.mounted === "1") return;
    const now = new Date();
    listEl.innerHTML = WORLD_CLOCKS.map((city, index) => {
      const parts = clockParts(now, city.tz);
      return `
        <article
          class="world-clock-card ${escapeHtml(city.className)}${city.home ? " is-home" : ""}"
          data-tz="${escapeHtml(city.tz)}"
          style="--clock-delay: ${0.06 + index * 0.06}s"
        >
          <p class="world-clock-city">${escapeHtml(city.label)}</p>
          <p class="world-clock-time" aria-label="Local time">
            <span data-clock-hour>${escapeHtml(parts.hour)}</span><span class="world-clock-colon" aria-hidden="true">:</span><span data-clock-minute>${escapeHtml(parts.minute)}</span><span class="world-clock-colon" aria-hidden="true">:</span><span data-clock-second>${escapeHtml(parts.second)}</span>
          </p>
          <p class="world-clock-meta">
            <span data-clock-day>${escapeHtml(parts.day)}</span>
          </p>
        </article>`;
    }).join("");
    listEl.dataset.mounted = "1";
  }

  function tickWorldClock() {
    const listEl = document.getElementById("world-clock-list");
    if (!listEl) return;
    if (listEl.dataset.mounted !== "1") {
      mountWorldClock();
      return;
    }
    const now = new Date();
    const cards = listEl.querySelectorAll(".world-clock-card");
    WORLD_CLOCKS.forEach((city, index) => {
      const card = cards[index];
      if (!card) return;
      const parts = clockParts(now, city.tz);
      setTextIfChanged(card.querySelector("[data-clock-hour]"), parts.hour);
      setTextIfChanged(card.querySelector("[data-clock-minute]"), parts.minute);
      setTextIfChanged(card.querySelector("[data-clock-second]"), parts.second);
      setTextIfChanged(card.querySelector("[data-clock-day]"), parts.day);
    });
  }

  function initWorldClock() {
    const root = document.getElementById("world-clock");
    if (!root) return;
    mountWorldClock();
    tickWorldClock();
    const timer = window.setInterval(tickWorldClock, 1000);
    window.addEventListener(
      "pagehide",
      () => {
        window.clearInterval(timer);
      },
      { once: true }
    );
  }

  window.TripApp = {
    getDays: () => DAYS,
    setDays: (next) => {
      DAYS = deepClone(next);
      DAYS.forEach((day) => ensureTimelineItemIds(day));
    },
    getPlaces: () => PLACE_CARDS,
    setPlaces: (next) => {
      if (!Array.isArray(next)) return;
      PLACE_CARDS = deepClone(next);
    },
    refreshPlaces: () => {
      renderPlaceFilters();
      renderPlaces();
    },
    addPlaceCard,
    removePlaceCard,
    normalizeMapQuery,
    getTodos: () => TODOS,
    getChecks: () => deepClone(todoState),
    setTodos: (next) => {
      if (!Array.isArray(next) || !next.length) return;
      const hasLists = next.some((item) => item.list);
      if (!hasLists) {
        const byId = Object.fromEntries(next.map((item) => [item.id, item]));
        TODOS = TODOS.map((todo) =>
          byId[todo.id] ? { ...todo, text: byId[todo.id].text } : todo
        );
      } else {
        TODOS = deepClone(next)
          .filter((item) => item && item.list !== "before")
          .map((item) => ({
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
    getTodoTabs: () => TODO_TABS,
    setTodoTabs: (next) => {
      applyTodoTabs(next);
      if (!TODO_TABS.some((tab) => tab.id === activeTodoTab)) {
        activeTodoTab = TODO_TABS[0]?.id || "prep";
      }
    },
    getActiveTodoTab: () => activeTodoTab,
    setActiveTodoTab: (id) => {
      if (TODO_TABS.some((tab) => tab.id === id)) activeTodoTab = id;
    },
    getPlaceFilter: () => placeFilter,
    setPlaceFilter: (kind) => {
      placeFilter = normalizePlaceFilter(kind);
    },
    getPlaceKinds: () => placeKindOptions(),
    setPlaceKinds: (next) => {
      if (!Array.isArray(next)) return;
      PLACE_KINDS_CUSTOM = next
        .map((kind) => String(kind || "").trim())
        .filter(
          (kind) =>
            kind &&
            kind !== "All" &&
            !PLACE_KIND_DEFAULTS.includes(kind)
        );
    },
    addPlaceKind,
    openPlaceKindComposer,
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
      btnTones = {
        site: "none",
        call: "none",
        map: "none",
        route: "none",
        ctaDays: "coral",
        ctaFlights: "none",
        ...deepClone(next),
      };
      applyBtnTonesToDom();
    },
    getBtnTone: (key) => toneForBtn(key),
    setBtnTone,
    applyBtnTones: applyBtnTonesToDom,
    refreshTodoList: () => {
      renderTodoTabs();
      renderTodos();
    },
    refreshTimeline: () => {
      renderSwitcher();
      renderTimeline(false);
    },
    addTimelineItem,
    removeTimelineItem,
    rerenderAll,
    savePageContent,
    loadPageContent,
    onBeforeRerender,
    onAfterRerender,
  };

  applyTagTonesToDom();
  applyBtnTonesToDom();
  initTodos();
  initWeather();
  initWorldClock();
})();