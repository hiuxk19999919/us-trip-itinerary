(() => {
  "use strict";

  const mapSearch = (q) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  const mapDir = (origin, destination) =>
    `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`;
  const mapNavTo = (destination) =>
    `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
  const mapEmbed = (q) =>
    `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&hl=zh-TW&output=embed`;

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

  const PLACE_CARDS = [
    {
      area: "Hong Kong",
      kind: "機場",
      tone: "coral",
      name: "香港國際機場（HKG）",
      address: "1 Sky Plaza Rd, Chek Lap Kok, Hong Kong",
      query: PLACES.hkg,
      when: "27 Jan 起飛",
      navFrom: null,
      website: { label: "香港機場官網", url: "https://www.hongkongairport.com/" },
    },
    {
      area: "Dallas–Fort Worth",
      kind: "機場",
      tone: "water",
      name: "Dallas Fort Worth International Airport（DFW）",
      address: "2400 Aviation Dr, DFW Airport, TX 75261, USA",
      query: PLACES.dfw,
      when: "進出港樞紐",
      navFrom: PLACES.hotelFw,
      website: { label: "DFW 官網", url: "https://www.dfwairport.com/" },
    },
    {
      area: "Fort Worth",
      kind: "住宿",
      tone: "yellow",
      name: "Hampton Inn & Suites Fort Worth Downtown",
      address: "1001 Commerce Street, Fort Worth, TX 76102, USA",
      query: PLACES.hotelFw,
      when: "27–29 Jan · 2 晚",
      navFrom: PLACES.dfw,
      phone: "+18173325300",
      phoneLabel: "+1 817-332-5300",
      website: {
        label: "旅館官網",
        url: "https://www.hilton.com/en/hotels/ftwdthx-hampton-suites-fort-worth-downtown/",
      },
    },
    {
      area: "Fort Worth",
      kind: "景點",
      tone: "green",
      name: "Fort Worth Stockyards",
      address: "131 E Exchange Ave, Fort Worth, TX 76164, USA",
      query: PLACES.stockyards,
      when: "28 Jan（四）",
      navFrom: PLACES.hotelFw,
      website: { label: "Stockyards 官網", url: "https://www.fortworthstockyards.org/" },
      details: [
        "Fort Worth Herd 趕牛秀：每日 11:30 及 16:00（視天氣；免費）",
        "建議在 Livestock Exchange Building 前觀看",
        "週五–日另有 Herd Experience 導覽 13:30–14:30（另行報名）",
        "28 Jan 建議：上午看 11:30 場，下午轉往 Kimbell",
      ],
    },
    {
      area: "Fort Worth",
      kind: "景點",
      tone: "green",
      name: "Kimbell Art Museum",
      address: "3333 Camp Bowie Blvd, Fort Worth, TX 76107, USA",
      query: PLACES.kimbell,
      when: "28 Jan（四）",
      navFrom: PLACES.stockyards,
      website: { label: "Kimbell 官網／開放時間", url: "https://kimbellart.org/visit" },
      details: [
        "開館：二至四、六 10:00–17:00；五 12:00–20:00；日 12:00–17:00；一休館",
        "28 Jan（四）開放 10:00–17:00",
        "常設展免費；特別展另收費（成人約 US$18）",
      ],
    },
    {
      area: "Knoxville",
      kind: "機場",
      tone: "water",
      name: "McGhee Tyson Airport（TYS）",
      address: "2055 Alcoa Hwy, Alcoa, TN 37701, USA",
      query: PLACES.tys,
      when: "29 Jan 抵／31 Jan 離",
      navFrom: PLACES.hotelKn,
      website: { label: "TYS 官網", url: "https://flyknoxville.com/" },
    },
    {
      area: "Knoxville",
      kind: "住宿",
      tone: "yellow",
      name: "Cumberland House Knoxville, Tapestry Collection by Hilton",
      address: "1109 White Avenue, Knoxville, TN 37916, USA",
      query: PLACES.hotelKn,
      when: "29–31 Jan · 2 晚",
      navFrom: PLACES.tys,
      phone: "+18659714663",
      phoneLabel: "+1 865-971-4663",
      website: {
        label: "旅館官網",
        url: "https://www.hilton.com/en/hotels/tyschup-cumberland-house-knoxville/",
      },
    },
    {
      area: "Knoxville",
      kind: "會議",
      tone: "coral",
      name: "University of Tennessee, Knoxville（SEC/AAS）",
      address: "Knoxville, TN 37996, USA",
      query: PLACES.utk,
      when: "29–31 Jan",
      navFrom: PLACES.hotelKn,
      website: { label: "UTK 官網", url: "https://www.utk.edu/" },
    },
    {
      area: "Knoxville",
      kind: "景點",
      tone: "green",
      name: "East Tennessee History Center",
      address: "601 S Gay St, Knoxville, TN 37902, USA",
      query: PLACES.eastTn,
      when: "31 Jan（日）下午",
      navFrom: PLACES.hotelKn,
      website: {
        label: "History Center 官網／參觀資訊",
        url: "https://www.easttnhistory.org/plan-your-visit/",
      },
      details: [
        "Museum of East Tennessee History 在此中心一樓",
        "開館：一至五 09:00–16:00；六 10:00–16:00；日 13:00–17:00",
        "31 Jan（日）開放 13:00–17:00 · 建議 13:00–16:00 參觀後再去 TYS",
        "2026/6/1–2027/2/14 期間館方宣布免費入場（以當日為準）",
      ],
    },
    {
      area: "Dallas",
      kind: "住宿",
      tone: "yellow",
      name: "Homewood Suites by Hilton Dallas Downtown",
      address: "1025 Elm Street, Dallas, TX 75202, USA",
      query: PLACES.hotelDal,
      when: "31 Jan – 1 Feb · 1 晚",
      navFrom: PLACES.dfw,
      phone: "+12147484000",
      phoneLabel: "+1 214-748-4000",
      website: {
        label: "旅館官網",
        url: "https://www.hilton.com/en/hotels/dalelhw-homewood-suites-dallas-downtown-tx/",
      },
    },
    {
      area: "Dallas",
      kind: "景點",
      tone: "green",
      name: "Dallas Museum of Art",
      address: "1717 N Harwood St, Dallas, TX 75201, USA",
      query: PLACES.dma,
      when: "注意：1 Feb 休館",
      navFrom: PLACES.hotelDal,
      website: { label: "DMA 官網／預約參觀", url: "https://dma.org/visit" },
      details: [
        "開館：三至日 11:00–17:00；一、二休館",
        "1 Feb 為星期一，DMA 當天不開放",
        "常設展一般免費，需取票／網上預約",
        "建議改為週日晚抵達後改行程，或 1 Feb 改去其他週一開放景點（如 Dealey Plaza／市中心散步）",
      ],
    },
  ];

  const DAYS = [
    {
      id: "d27",
      dateLabel: "27",
      month: "Jan",
      dow: "三",
      title: "抵達達拉斯／沃斯堡",
      place: "Dallas–Fort Worth, TX",
      items: [
        {
          time: "16:30 HKT 起飛",
          title: "香港起飛 · CX876",
          transport: { label: "飛機", tone: "coral" },
          note: "經濟艙 · 飛行 14h20m · 建議 14:00 前報到",
          must: true,
          map: mapSearch(PLACES.hkg),
        },
        {
          time: "16:50 CST 抵達",
          title: "抵達 DFW 機場",
          transport: { label: "機場", tone: "water" },
          note: "入境、領行李；約需 1–2 小時",
          map: mapSearch(PLACES.dfw),
          route: {
            label: "前往旅館路線",
            url: mapDir(PLACES.dfw, PLACES.hotelFw),
          },
        },
        {
          time: "晚上約 19:00–20:30",
          title: "旅館 Check-in",
          transport: { label: "住宿", tone: "yellow" },
          note: "Hampton Inn & Suites Fort Worth Downtown · DFW 車程約 35–50 分",
          must: true,
          map: mapSearch(PLACES.hotelFw),
          route: {
            label: "DFW → 旅館",
            url: mapDir(PLACES.dfw, PLACES.hotelFw),
          },
        },
      ],
    },
    {
      id: "d28",
      dateLabel: "28",
      month: "Jan",
      dow: "四",
      title: "沃斯堡文化散步",
      place: "Fort Worth, TX",
      items: [
        {
          time: "建議 11:30 或 16:00",
          title: "Fort Worth Stockyards · 趕牛秀",
          transport: { label: "步行／叫車", tone: "green" },
          note: "Herd Cattle Drive 每日 11:30／16:00（免費，視天氣）· Livestock Exchange 前觀看 · 旅館約 10–15 分",
          must: true,
          map: mapSearch(PLACES.stockyards),
          route: {
            label: "旅館 → Stockyards",
            url: mapDir(PLACES.hotelFw, PLACES.stockyards),
          },
        },
        {
          time: "約 13:00–17:00（四開館）",
          title: "Kimbell Art Museum",
          transport: { label: "參觀", tone: "water" },
          note: "當日 10:00–17:00 開放 · 常設展免費 · 特別展另收費 · 建議看完 11:30 趕牛秀後前往",
          map: mapSearch(PLACES.kimbell),
          route: {
            label: "Stockyards → Kimbell",
            url: mapDir(PLACES.stockyards, PLACES.kimbell),
          },
        },
        {
          time: "晚上",
          title: "返回旅館休息",
          transport: { label: "住宿", tone: "yellow" },
          note: "明日轉飛 Knoxville，提早整理行李",
          map: mapSearch(PLACES.hotelFw),
          route: {
            label: "Kimbell → 旅館",
            url: mapDir(PLACES.kimbell, PLACES.hotelFw),
          },
        },
      ],
    },
    {
      id: "d29",
      dateLabel: "29",
      month: "Jan",
      dow: "五",
      title: "轉往諾克斯維爾",
      place: "DFW → Knoxville, TN",
      items: [
        {
          time: "10:49 CST 起飛",
          title: "AA3278 · DFW → TYS",
          transport: { label: "飛機", tone: "coral" },
          note: "美國航空直航 · 飛行 2h06m · 建議 08:30–09:00 前離開旅館",
          must: true,
          map: mapSearch(PLACES.dfw),
          route: {
            label: "旅館 → DFW",
            url: mapDir(PLACES.hotelFw, PLACES.dfw),
          },
        },
        {
          time: "13:55 EST 抵達",
          title: "旅館 Check-in",
          transport: { label: "住宿", tone: "yellow" },
          note: "Cumberland House Knoxville · TYS 車程約 20–30 分",
          must: true,
          map: mapSearch(PLACES.hotelKn),
          route: {
            label: "TYS → 旅館",
            url: mapDir(PLACES.tys, PLACES.hotelKn),
          },
        },
        {
          time: "傍晚",
          title: "SEC/AAS 會場周邊熟悉",
          transport: { label: "步行", tone: "green" },
          note: "University of Tennessee, Knoxville · 旅館步行約 10–15 分",
          map: mapSearch(PLACES.utk),
          route: {
            label: "旅館 → UTK",
            url: mapDir(PLACES.hotelKn, PLACES.utk),
          },
        },
      ],
    },
    {
      id: "d30",
      dateLabel: "30",
      month: "Jan",
      dow: "六",
      title: "SEC/AAS 發表日",
      place: "Knoxville, TN",
      items: [
        {
          time: "全天（依議程）",
          title: "出席 SEC/AAS 2027",
          transport: { label: "會議", tone: "water" },
          note: "University of Tennessee, Knoxville",
          must: true,
          map: mapSearch(PLACES.utk),
          route: {
            label: "旅館 → 會場",
            url: mapDir(PLACES.hotelKn, PLACES.utk),
          },
        },
        {
          time: "發表時段（待議程）",
          title: "發表研究論文",
          transport: { label: "發表", tone: "coral" },
          note: "參與學術討論與交流 · 時段以正式議程為準",
          must: true,
          map: mapSearch(PLACES.utk),
        },
        {
          time: "晚上",
          title: "返回旅館",
          transport: { label: "住宿", tone: "yellow" },
          note: "整理簡報與隔日行程",
          map: mapSearch(PLACES.hotelKn),
          route: {
            label: "會場 → 旅館",
            url: mapDir(PLACES.utk, PLACES.hotelKn),
          },
        },
      ],
    },
    {
      id: "d31",
      dateLabel: "31",
      month: "Jan",
      dow: "日",
      title: "諾克斯維爾 → 達拉斯",
      place: "Knoxville / Dallas, TX",
      items: [
        {
          time: "13:00–16:00（日開館）",
          title: "East Tennessee History Center",
          transport: { label: "參觀", tone: "green" },
          note: "週日 13:00–17:00 · 建議下午參觀後約 16:30 出發去 TYS · 2026/6–2027/2 期間或可免費入場",
          map: mapSearch(PLACES.eastTn),
          route: {
            label: "旅館 → 歷史中心",
            url: mapDir(PLACES.hotelKn, PLACES.eastTn),
          },
        },
        {
          time: "19:05 EST 起飛",
          title: "AA2776 · TYS → DFW",
          transport: { label: "飛機", tone: "coral" },
          note: "美國航空直航 · 飛行 2h45m · 建議 16:30–17:00 前離開旅館",
          must: true,
          map: mapSearch(PLACES.tys),
          route: {
            label: "旅館 → TYS",
            url: mapDir(PLACES.hotelKn, PLACES.tys),
          },
        },
        {
          time: "20:50 CST 抵達",
          title: "旅館 Check-in",
          transport: { label: "住宿", tone: "yellow" },
          note: "Homewood Suites Dallas Downtown · DFW 車程約 30–45 分",
          must: true,
          map: mapSearch(PLACES.hotelDal),
          route: {
            label: "DFW → 旅館",
            url: mapDir(PLACES.dfw, PLACES.hotelDal),
          },
        },
      ],
    },
    {
      id: "d01",
      dateLabel: "1",
      month: "Feb",
      dow: "一",
      title: "達拉斯文化半日 · 返港",
      place: "Dallas, TX → Hong Kong",
      items: [
        {
          time: "白天（DMA 當天休館）",
          title: "達拉斯市區 · 改選開放景點",
          transport: { label: "參觀", tone: "water" },
          note: "DMA 週一休館（三至日 11:00–17:00）· 1 Feb 可改 Dealey Plaza／市中心散步，或僅作休整後晚間赴機場",
          must: true,
          map: mapSearch(PLACES.dma),
          route: {
            label: "旅館 → Arts District",
            url: mapDir(PLACES.hotelDal, PLACES.dma),
          },
        },
        {
          time: "建議 21:00 前到機場",
          title: "前往 DFW 準備返港",
          transport: { label: "機場", tone: "yellow" },
          note: "市區 → DFW 約 30–45 分 · 預留國際線報到與安檢",
          map: mapSearch(PLACES.dfw),
          route: {
            label: "旅館 → DFW",
            url: mapDir(PLACES.hotelDal, PLACES.dfw),
          },
        },
        {
          time: "23:30 CST 起飛",
          title: "飛返香港 · CX891",
          transport: { label: "飛機", tone: "coral" },
          note: "經濟艙 · 飛行 16h45m · 3 Feb 06:15 HKT 抵達香港",
          must: true,
          map: mapSearch(PLACES.dfw),
          route: {
            label: "DFW → HKG（機場資訊）",
            url: mapDir(PLACES.dfw, PLACES.hkg),
          },
        },
      ],
    },
  ];

  const TODOS = [
    { id: "visa", text: "確認美國簽證／ESTA 與護照效期" },
    { id: "flight-intl", text: "確認 CX876／CX891 訂位與報到時間" },
    { id: "flight-dom", text: "確認 AA3278／AA2776 訂位與座位" },
    { id: "hotels", text: "確認三間旅館訂房（Fort Worth／Knoxville／Dallas）" },
    { id: "conference", text: "下載 SEC/AAS 正式議程，確認發表時段" },
    { id: "slides", text: "完成論文簡報並備份離線檔" },
    { id: "pack", text: "準備正裝、轉接插頭、行動電源" },
    { id: "museum", text: "查達拉斯／沃斯堡博物館開放日與門票" },
  ];

  const STORAGE_KEY = "us-trip-2027-todos";

  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".nav-menu");

  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "關閉選單" : "開啟選單");
    });

    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "開啟選單");
      });
    });
  }

  const switcher = document.querySelector(".day-switcher");
  const panel = document.getElementById("timeline-panel");
  let activeId = DAYS[0].id;

  function transportChip(transport) {
    if (!transport) return "";
    const tone = transport.tone || "yellow";
    return `<span class="chip chip-${tone}">${escapeHtml(transport.label)}</span>`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function mapLinks(item) {
    const bits = [];
    if (item.map) {
      bits.push(
        `<a class="map-btn" href="${escapeHtml(item.map)}" target="_blank" rel="noopener">Google 地圖</a>`
      );
    }
    if (item.route) {
      bits.push(
        `<a class="map-btn map-btn-route" href="${escapeHtml(item.route.url)}" target="_blank" rel="noopener">${escapeHtml(item.route.label)}</a>`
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
        <span class="dow">${day.month} · 週${day.dow}</span>
        <span class="dom">${day.dateLabel}</span>
      </button>`
    ).join("");

    switcher.querySelectorAll(".day-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.day;
        if (id && id !== activeId) {
          activeId = id;
          renderSwitcher();
          renderTimeline(true);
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
              ${transportChip(item.transport)}
              ${item.must ? '<span class="chip chip-must">必去</span>' : ""}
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

  const PLACE_KINDS = ["全部", ...Array.from(new Set(PLACE_CARDS.map((p) => p.kind)))];
  let placeFilter = "全部";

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
        placeFilter = kind;
        renderPlaceFilters();
        renderPlaces();
      });
    });
  }

  function renderPlaces() {
    const rail = document.getElementById("places-list");
    if (!rail) return;

    const list =
      placeFilter === "全部"
        ? PLACE_CARDS
        : PLACE_CARDS.filter((place) => place.kind === placeFilter);

    if (!list.length) {
      rail.innerHTML = `<p class="place-empty">呢個類型暫時冇地點。</p>`;
      return;
    }

    rail.innerHTML = list
      .map((place) => {
        const searchUrl = mapSearch(place.query);
        const navUrl = place.navFrom
          ? mapDir(place.navFrom, place.query)
          : mapNavTo(place.query);
        const embedUrl = mapEmbed(place.query);
        const siteBtn = place.website
          ? `<a class="map-btn map-btn-site" href="${escapeHtml(place.website.url)}" target="_blank" rel="noopener">${escapeHtml(place.website.label)}</a>`
          : "";
        const callBtn = place.phone
          ? `<a class="map-btn" href="tel:${escapeHtml(place.phone)}">致電 ${escapeHtml(place.phoneLabel || place.phone)}</a>`
          : "";

        return `
        <article class="place-card frame" data-kind="${escapeHtml(place.kind)}">
          <div class="place-map">
            <iframe
              title="${escapeHtml(place.name)} 地圖"
              src="${escapeHtml(embedUrl)}"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              allowfullscreen
            ></iframe>
          </div>
          <div class="place-body">
            <div class="place-meta">
              <span class="place-when">${escapeHtml(place.when)}</span>
              <span class="chip chip-${escapeHtml(place.tone)}">${escapeHtml(place.area)} · ${escapeHtml(place.kind)}</span>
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
              <a class="map-btn" href="${escapeHtml(searchUrl)}" target="_blank" rel="noopener">地圖詳情</a>
              <a class="map-btn map-btn-route" href="${escapeHtml(navUrl)}" target="_blank" rel="noopener">導航</a>
            </div>
          </div>
        </article>`;
      })
      .join("");
  }

  renderPlaceFilters();
  renderPlaces();

  const listEl = document.getElementById("todo-list");
  const doneEl = document.getElementById("todo-done");
  const totalEl = document.getElementById("todo-total");
  const barEl = document.getElementById("todo-bar-fill");

  function loadTodoState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveTodoState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }

  let todoState = loadTodoState();

  function updateTodoProgress() {
    const total = TODOS.length;
    const done = TODOS.filter((t) => todoState[t.id]).length;
    if (totalEl) totalEl.textContent = String(total);
    if (doneEl) doneEl.textContent = String(done);
    if (barEl) barEl.style.width = `${total ? (done / total) * 100 : 0}%`;
  }

  function renderTodos() {
    if (!listEl) return;
    listEl.innerHTML = TODOS.map((todo) => {
      const checked = Boolean(todoState[todo.id]);
      return `
        <li class="todo-item">
          <label>
            <input type="checkbox" data-todo="${todo.id}" ${checked ? "checked" : ""} />
            <span class="todo-check" aria-hidden="true"></span>
            <span class="todo-text">${escapeHtml(todo.text)}</span>
          </label>
        </li>`;
    }).join("");

    listEl.querySelectorAll('input[type="checkbox"]').forEach((input) => {
      input.addEventListener("change", () => {
        const id = input.dataset.todo;
        if (!id) return;
        todoState[id] = input.checked;
        saveTodoState(todoState);
        updateTodoProgress();
      });
    });

    updateTodoProgress();
  }

  renderTodos();
})();
