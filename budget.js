(() => {
  "use strict";

  const FIRESTORE_DOC = "trips/us-trip-2027";
  const BASE_CURRENCY = "USD";
  const CAT_COLORS = [
    "#F2A497",
    "#A8D3E6",
    "#F6D27A",
    "#F0B27A",
    "#B9DAA5",
    "#D2D0C8",
    "#F5C6C6",
    "#A8D5C2",
    "#9BC4E2",
    "#E8D4B8",
    "#F3E2A0",
  ];
  const CAT_TONES = [
    "coral",
    "water",
    "yellow",
    "apricot",
    "green",
    "fog",
    "blush",
    "mint",
    "sky",
    "sand",
    "butter",
  ];
  const DEFAULT_CATEGORIES = [
    { id: "food", label: "Food & Drinks", color: "#F2A497", tone: "coral" },
    { id: "transport", label: "Uber / Transport", color: "#A8D3E6", tone: "water" },
    { id: "attractions", label: "Attractions", color: "#F6D27A", tone: "yellow" },
    { id: "shopping", label: "Shopping", color: "#F0B27A", tone: "apricot" },
    { id: "tips", label: "Tips", color: "#B9DAA5", tone: "green" },
    { id: "misc", label: "Miscellaneous", color: "#D2D0C8", tone: "fog" },
  ];
  const CURRENCIES = ["USD", "HKD"];
  const FALLBACK_RATES = {
    USD: 1,
    HKD: 7.8,
  };

  const listEl = document.getElementById("budget-list");
  const summaryEl = document.getElementById("budget-summary");
  const syncEl = document.getElementById("budget-sync");
  const ratesMetaEl = document.getElementById("budget-rates-meta");
  const filterDateEl = document.getElementById("budget-filter-date");
  const filterCategoryEl = document.getElementById("budget-filter-category");
  const chartBlockEl = document.getElementById("budget-chart-block");
  const donutEl = document.getElementById("budget-donut");
  const legendEl = document.getElementById("budget-chart-legend");
  const dialog = document.getElementById("budget-dialog");
  const form = document.getElementById("budget-form");
  const titleInput = document.getElementById("budget-title-input");
  const amountInput = document.getElementById("budget-amount");
  const currencySelect = document.getElementById("budget-currency");
  const categorySelect = document.getElementById("budget-category");
  const dateInput = document.getElementById("budget-date");
  const editIdInput = document.getElementById("budget-edit-id");
  const dialogTitle = document.getElementById("budget-dialog-title");
  const addBtn = document.getElementById("budget-add");
  const cancelBtn = document.getElementById("budget-cancel");
  const refreshRatesBtn = document.getElementById("budget-refresh-rates");
  const catAddBtn = document.getElementById("budget-cat-add");
  const catAddFormBtn = document.getElementById("budget-cat-add-form");
  const catDialog = document.getElementById("budget-cat-dialog");
  const catForm = document.getElementById("budget-cat-form");
  const catNameInput = document.getElementById("budget-cat-name");
  const catErrorEl = document.getElementById("budget-cat-error");
  const catCancelBtn = document.getElementById("budget-cat-cancel");

  let expenses = [];
  let categories = DEFAULT_CATEGORIES.map((c) => ({ ...c }));
  let rates = { ...FALLBACK_RATES };
  let ratesUpdatedAt = null;
  let docRef = null;
  let expenseType = "daily";
  let filterDate = "all";
  let filterCategory = "all";
  let preferSelectNewCatInForm = false;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function setSync(text) {
    if (syncEl) syncEl.textContent = text || "";
  }

  function slugifyCategory(label) {
    const base = String(label || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32);
    return base || `cat-${Date.now().toString(36)}`;
  }

  function nextCatStyle(index) {
    return {
      color: CAT_COLORS[index % CAT_COLORS.length],
      tone: CAT_TONES[index % CAT_TONES.length],
    };
  }

  function normalizeCategory(raw, index = 0) {
    if (!raw || typeof raw !== "object") return null;
    const label = String(raw.label || "").trim();
    if (!label) return null;
    const style = nextCatStyle(index);
    const id = String(raw.id || slugifyCategory(label)).trim() || slugifyCategory(label);
    return {
      id,
      label,
      color: String(raw.color || style.color),
      tone: String(raw.tone || style.tone),
    };
  }

  function normalizeCategories(rawList) {
    const seen = new Set();
    const list = [];
    const source =
      Array.isArray(rawList) && rawList.length
        ? rawList
        : DEFAULT_CATEGORIES;
    source.forEach((raw, index) => {
      const cat = normalizeCategory(raw, index);
      if (!cat || seen.has(cat.id)) return;
      seen.add(cat.id);
      list.push(cat);
    });
    if (!list.length) return DEFAULT_CATEGORIES.map((c) => ({ ...c }));
    // Ensure any expense categories still exist in the list
    expenses.forEach((exp) => {
      if (!exp?.category || seen.has(exp.category)) return;
      const orphan = normalizeCategory(
        { id: exp.category, label: exp.category },
        list.length
      );
      if (orphan) {
        seen.add(orphan.id);
        list.push(orphan);
      }
    });
    return list;
  }

  function categoryMeta(id) {
    return (
      categories.find((c) => c.id === id) ||
      categories[categories.length - 1] ||
      DEFAULT_CATEGORIES[DEFAULT_CATEGORIES.length - 1]
    );
  }

  function categoryLabel(id) {
    return categoryMeta(id).label;
  }

  function typeLabel(type) {
    return type === "prepay" ? "Prepayment" : "Daily spend";
  }

  function todayIso() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function newId() {
    return `exp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function toUsd(amount, currency) {
    const code = String(currency || BASE_CURRENCY).toUpperCase();
    const value = Number(amount);
    if (!Number.isFinite(value)) return 0;
    if (code === BASE_CURRENCY) return value;
    const rate = Number(rates[code]);
    if (!Number.isFinite(rate) || rate <= 0) return value;
    return value / rate;
  }

  function toHkd(usdAmount) {
    const rate = Number(rates.HKD);
    const value = Number(usdAmount);
    if (!Number.isFinite(value)) return 0;
    if (!Number.isFinite(rate) || rate <= 0) return value * FALLBACK_RATES.HKD;
    return value * rate;
  }

  function formatMoney(amount, currency = BASE_CURRENCY) {
    const value = Number(amount);
    const code = String(currency || BASE_CURRENCY).toUpperCase();
    if (!Number.isFinite(value)) return `– ${code}`;
    return `${value.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} ${code}`;
  }

  function formatUsd(amount) {
    return formatMoney(amount, BASE_CURRENCY);
  }

  function formatAltMoney(amount, currency) {
    const code = String(currency || BASE_CURRENCY).toUpperCase();
    const usd = toUsd(amount, code);
    if (code === "USD") return formatMoney(toHkd(usd), "HKD");
    return formatMoney(usd, "USD");
  }

  function formatDateLabel(iso) {
    if (!iso) return "";
    const d = new Date(`${iso}T12:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function normalizeExpense(raw) {
    if (!raw || typeof raw !== "object") return null;
    const title = String(raw.title || "").trim();
    const amount = Number(raw.amount);
    if (!title || !Number.isFinite(amount) || amount < 0) return null;
    const category = String(raw.category || "").trim() || "misc";
    const currency = CURRENCIES.includes(String(raw.currency || "").toUpperCase())
      ? String(raw.currency).toUpperCase()
      : BASE_CURRENCY;
    const type = raw.type === "prepay" ? "prepay" : "daily";
    const date = String(raw.date || todayIso()).slice(0, 10);
    return {
      id: String(raw.id || newId()),
      title,
      amount,
      currency,
      category,
      type,
      date,
    };
  }

  function normalizeBudget(data) {
    const list = Array.isArray(data?.expenses)
      ? data.expenses.map(normalizeExpense).filter(Boolean)
      : [];
    list.sort(
      (a, b) =>
        String(b.date).localeCompare(String(a.date)) ||
        String(b.id).localeCompare(String(a.id))
    );
    const nextRates = { ...FALLBACK_RATES };
    if (data?.rates && typeof data.rates === "object") {
      Object.keys(nextRates).forEach((code) => {
        const n = Number(data.rates[code]);
        if (Number.isFinite(n) && n > 0) nextRates[code] = n;
      });
    }
    nextRates.USD = 1;
    return {
      expenses: list,
      rates: nextRates,
      ratesUpdatedAt: data?.ratesUpdatedAt || null,
      categories: normalizeCategories(data?.categories),
    };
  }

  function filteredExpenses() {
    return expenses.filter((exp) => {
      if (filterDate !== "all" && exp.date !== filterDate) return false;
      if (filterCategory !== "all" && exp.category !== filterCategory) return false;
      return true;
    });
  }

  function fillCategoryOptions(preferredId) {
    const selectedForm =
      preferredId ||
      categorySelect?.value ||
      categories[0]?.id ||
      "misc";
    if (categorySelect) {
      categorySelect.innerHTML = categories
        .map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`)
        .join("");
      categorySelect.value = categories.some((c) => c.id === selectedForm)
        ? selectedForm
        : categories[0]?.id || "";
    }
    if (filterCategoryEl) {
      const current = filterCategory;
      filterCategoryEl.innerHTML =
        `<option value="all">All categories</option>` +
        categories
          .map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`)
          .join("");
      filterCategoryEl.value = categories.some((c) => c.id === current) || current === "all"
        ? current
        : "all";
      filterCategory = filterCategoryEl.value;
    }
  }

  function fillSelects() {
    if (currencySelect) {
      currencySelect.innerHTML = CURRENCIES.map(
        (code) => `<option value="${code}">${code}</option>`
      ).join("");
      currencySelect.value = BASE_CURRENCY;
    }
    fillCategoryOptions();
  }

  function setCatError(message) {
    if (!catErrorEl) return;
    if (!message) {
      catErrorEl.hidden = true;
      catErrorEl.textContent = "";
      return;
    }
    catErrorEl.hidden = false;
    catErrorEl.textContent = message;
  }

  function openCatDialog(preferSelectInForm = false) {
    preferSelectNewCatInForm = Boolean(preferSelectInForm);
    setCatError("");
    if (catNameInput) catNameInput.value = "";
    if (typeof catDialog?.showModal === "function") catDialog.showModal();
    else catDialog?.setAttribute("open", "");
    requestAnimationFrame(() => catNameInput?.focus());
  }

  function closeCatDialog() {
    if (typeof catDialog?.close === "function") catDialog.close();
    else catDialog?.removeAttribute("open");
    catForm?.reset();
    setCatError("");
    preferSelectNewCatInForm = false;
  }

  function saveNewCategory(labelRaw) {
    const label = String(labelRaw || "").trim();
    if (!label) {
      setCatError("Enter a category name.");
      catNameInput?.focus();
      return null;
    }
    const existing = categories.find(
      (c) => c.label.toLowerCase() === label.toLowerCase()
    );
    if (existing) {
      fillCategoryOptions(existing.id);
      if (preferSelectNewCatInForm && categorySelect) {
        categorySelect.value = existing.id;
      }
      if (filterCategoryEl) {
        filterCategory = existing.id;
        filterCategoryEl.value = existing.id;
      }
      closeCatDialog();
      renderAll();
      return existing;
    }
    let id = slugifyCategory(label);
    if (categories.some((c) => c.id === id)) {
      id = `${id}-${Date.now().toString(36).slice(-4)}`;
    }
    const style = nextCatStyle(categories.length);
    const cat = { id, label, color: style.color, tone: style.tone };
    categories = [...categories, cat];
    fillCategoryOptions(cat.id);
    if (preferSelectNewCatInForm && categorySelect) categorySelect.value = cat.id;
    if (filterCategoryEl) {
      filterCategory = cat.id;
      filterCategoryEl.value = cat.id;
    }
    closeCatDialog();
    renderAll();
    persist();
    return cat;
  }

  function refreshDateFilterOptions() {
    if (!filterDateEl) return;
    const dates = [...new Set(expenses.map((exp) => exp.date))].sort();
    const current = filterDate;
    filterDateEl.innerHTML =
      `<option value="all">All dates</option>` +
      dates
        .map(
          (date) =>
            `<option value="${escapeHtml(date)}">${escapeHtml(formatDateLabel(date))}</option>`
        )
        .join("");
    filterDateEl.value = dates.includes(current) || current === "all" ? current : "all";
    filterDate = filterDateEl.value;
  }

  function setExpenseType(type) {
    expenseType = type === "prepay" ? "prepay" : "daily";
    document.querySelectorAll(".budget-type-btn").forEach((btn) => {
      const active = btn.dataset.type === expenseType;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function renderRatesMeta() {
    if (!ratesMetaEl) return;
    if (!ratesUpdatedAt) {
      ratesMetaEl.textContent = "Using fallback rates until refresh";
      return;
    }
    let stamp = ratesUpdatedAt;
    if (typeof ratesUpdatedAt.toDate === "function") {
      stamp = ratesUpdatedAt.toDate();
    } else if (typeof ratesUpdatedAt === "string" || typeof ratesUpdatedAt === "number") {
      stamp = new Date(ratesUpdatedAt);
    }
    if (!(stamp instanceof Date) || Number.isNaN(stamp.getTime())) {
      ratesMetaEl.textContent = "Rates ready";
      return;
    }
    ratesMetaEl.textContent = `Rates updated ${stamp.toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  }

  function categoryBreakdown(list) {
    return categories
      .map((cat) => {
        const sum = list
          .filter((exp) => exp.category === cat.id)
          .reduce((s, exp) => s + toUsd(exp.amount, exp.currency), 0);
        return { ...cat, sum };
      })
      .filter((row) => row.sum > 0);
  }

  function renderSummary(list) {
    if (!summaryEl) return;
    if (!expenses.length) {
      summaryEl.hidden = true;
      summaryEl.innerHTML = "";
      return;
    }
    const totalUsd = list.reduce((sum, exp) => sum + toUsd(exp.amount, exp.currency), 0);
    const filteredNote =
      list.length !== expenses.length
        ? `<p class="budget-total-filter-note">${list.length} of ${expenses.length} expenses</p>`
        : "";
    summaryEl.hidden = false;
    summaryEl.innerHTML = `
      <div class="budget-total">
        <div>
          <p class="budget-total-label">Total · USD</p>
          ${filteredNote}
        </div>
        <div class="budget-total-amounts">
          <p class="budget-total-value">${escapeHtml(formatUsd(totalUsd))}</p>
          <p class="budget-total-alt">≈ ${escapeHtml(formatMoney(toHkd(totalUsd), "HKD"))}</p>
        </div>
      </div>`;
  }

  function polar(cx, cy, r, angleDeg) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  }

  function donutSlice(cx, cy, rOuter, rInner, startDeg, endDeg) {
    const large = endDeg - startDeg > 180 ? 1 : 0;
    const o1 = polar(cx, cy, rOuter, startDeg);
    const o2 = polar(cx, cy, rOuter, endDeg);
    const i1 = polar(cx, cy, rInner, endDeg);
    const i2 = polar(cx, cy, rInner, startDeg);
    return [
      `M ${o1.x} ${o1.y}`,
      `A ${rOuter} ${rOuter} 0 ${large} 1 ${o2.x} ${o2.y}`,
      `L ${i1.x} ${i1.y}`,
      `A ${rInner} ${rInner} 0 ${large} 0 ${i2.x} ${i2.y}`,
      "Z",
    ].join(" ");
  }

  function renderChart(list) {
    if (!chartBlockEl || !donutEl || !legendEl) return;
    const rows = categoryBreakdown(list);
    const totalUsd = rows.reduce((s, row) => s + row.sum, 0);
    if (!rows.length || totalUsd <= 0) {
      chartBlockEl.hidden = true;
      donutEl.innerHTML = "";
      legendEl.innerHTML = "";
      return;
    }

    chartBlockEl.hidden = false;
    const cx = 100;
    const cy = 100;
    const rOuter = 88;
    const rInner = 52;
    let angle = 0;
    const slices =
      rows.length === 1
        ? `<circle cx="${cx}" cy="${cy}" r="${(rOuter + rInner) / 2}" fill="none" stroke="${rows[0].color}" stroke-width="${rOuter - rInner}" />`
        : rows
            .map((row) => {
              const sweep = (row.sum / totalUsd) * 360;
              const start = angle;
              const end = angle + sweep;
              angle = end;
              return `<path d="${donutSlice(cx, cy, rOuter, rInner, start, end)}" fill="${row.color}" stroke="#3E3A39" stroke-width="2"></path>`;
            })
            .join("");

    donutEl.innerHTML = `
      <svg class="budget-donut" viewBox="0 0 200 200" role="img" aria-label="Category share chart">
        ${slices}
        <circle cx="${cx}" cy="${cy}" r="${rInner - 2}" fill="#FFFCF6"></circle>
        <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="budget-donut-total">${escapeHtml(formatUsd(totalUsd))}</text>
        <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="budget-donut-sub">≈ ${escapeHtml(formatMoney(toHkd(totalUsd), "HKD"))}</text>
      </svg>`;

    legendEl.innerHTML = rows
      .map((row) => {
        const pct = Math.round((row.sum / totalUsd) * 100);
        return `
        <li class="budget-legend-item">
          <span class="budget-legend-swatch" style="background:${row.color}"></span>
          <span class="budget-legend-label">${escapeHtml(row.label)}</span>
          <span class="budget-legend-pct">${pct}%</span>
          <span class="budget-legend-amt">
            <strong>${escapeHtml(formatUsd(row.sum))}</strong>
            <small>≈ ${escapeHtml(formatMoney(toHkd(row.sum), "HKD"))}</small>
          </span>
        </li>`;
      })
      .join("");
  }

  function renderAll() {
    fillCategoryOptions();
    refreshDateFilterOptions();
    const list = filteredExpenses();
    renderSummary(list);
    renderList(list);
    renderChart(list);
  }

  function renderList(list) {
    if (!listEl) return;
    if (!expenses.length) {
      listEl.innerHTML = `<p class="budget-empty">No expenses yet.</p>`;
      return;
    }
    if (!list.length) {
      listEl.innerHTML = `<p class="budget-empty">No expenses match these filters.</p>`;
      return;
    }
    listEl.innerHTML = list
      .map(
        (exp) => `
        <article class="budget-item" role="listitem" data-id="${escapeHtml(exp.id)}">
          <div class="budget-item-main">
            <div class="budget-item-top">
              <span class="budget-cat chip chip-${escapeHtml(catTone(exp.category))}">${escapeHtml(categoryLabel(exp.category))}</span>
              <span class="budget-type-tag">${escapeHtml(typeLabel(exp.type))}</span>
            </div>
            <h3 class="budget-item-title">${escapeHtml(exp.title)}</h3>
            <p class="budget-item-meta">${escapeHtml(formatDateLabel(exp.date))}</p>
          </div>
          <div class="budget-item-side">
            <p class="budget-item-amount">${escapeHtml(formatMoney(exp.amount, exp.currency))}</p>
            <p class="budget-item-alt">≈ ${escapeHtml(formatAltMoney(exp.amount, exp.currency))}</p>
            <div class="budget-item-actions">
              <button type="button" class="budget-item-edit" data-edit="${escapeHtml(exp.id)}">Edit</button>
              <button type="button" class="budget-item-delete" data-delete="${escapeHtml(exp.id)}">Delete</button>
            </div>
          </div>
        </article>`
      )
      .join("");

    listEl.querySelectorAll("[data-edit]").forEach((btn) => {
      btn.addEventListener("click", () => openDialog(btn.dataset.edit));
    });
    listEl.querySelectorAll("[data-delete]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.delete;
        if (!id) return;
        expenses = expenses.filter((exp) => exp.id !== id);
        renderAll();
        persist();
      });
    });
  }

  function catTone(id) {
    return categoryMeta(id).tone || "fog";
  }

  function openDialog(editId) {
    const existing = editId ? expenses.find((exp) => exp.id === editId) : null;
    if (dialogTitle) dialogTitle.textContent = existing ? "Edit expense" : "Add expense";
    if (editIdInput) editIdInput.value = existing?.id || "";
    if (titleInput) titleInput.value = existing?.title || "";
    if (amountInput) amountInput.value = existing ? String(existing.amount) : "";
    if (currencySelect) currencySelect.value = existing?.currency || BASE_CURRENCY;
    if (categorySelect) {
      categorySelect.value =
        existing?.category || categories[0]?.id || "food";
    }
    if (dateInput) dateInput.value = existing?.date || todayIso();
    setExpenseType(existing?.type || "daily");
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    requestAnimationFrame(() => titleInput?.focus());
  }

  function closeDialog() {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
    form?.reset();
    if (editIdInput) editIdInput.value = "";
    setExpenseType("daily");
  }

  function ensureDoc() {
    if (docRef) return docRef;
    if (!window.isFirebaseConfigured || !window.isFirebaseConfigured()) return null;
    if (typeof firebase === "undefined") return null;
    try {
      if (!firebase.apps.length) firebase.initializeApp(window.FIREBASE_CONFIG);
      docRef = firebase.firestore().doc(FIRESTORE_DOC);
      return docRef;
    } catch (err) {
      console.error(err);
      return null;
    }
  }

  function persist() {
    const ref = ensureDoc();
    if (!ref) {
      setSync("Firebase unavailable — changes stay on this device only");
      return Promise.resolve();
    }
    setSync("Syncing…");
    const payload = {
      budget: {
        expenses,
        categories,
        rates,
        ratesUpdatedAt:
          ratesUpdatedAt && typeof ratesUpdatedAt === "object" && ratesUpdatedAt.toDate
            ? ratesUpdatedAt
            : ratesUpdatedAt
              ? firebase.firestore.Timestamp.fromDate(new Date(ratesUpdatedAt))
              : null,
      },
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    };
    return ref
      .set(payload, { merge: true })
      .then(() => setSync("Synced to cloud"))
      .catch((err) => {
        console.error(err);
        setSync("Cloud sync failed");
      });
  }

  async function fetchRates() {
    setSync("Updating rates…");
    try {
      const res = await fetch("https://open.er-api.com/v6/latest/USD");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.result !== "success" || !data.rates) throw new Error("Bad rates payload");
      const next = { ...FALLBACK_RATES };
      CURRENCIES.forEach((code) => {
        const n = Number(data.rates[code]);
        if (Number.isFinite(n) && n > 0) next[code] = n;
      });
      next.USD = 1;
      rates = next;
      ratesUpdatedAt = data.time_last_update_utc
        ? new Date(data.time_last_update_utc)
        : new Date();
      renderRatesMeta();
      renderAll();
      await persist();
      setSync("Rates updated");
    } catch (err) {
      console.error(err);
      setSync("Could not update rates — using last known values");
      renderRatesMeta();
    }
  }

  function initNav() {
    const toggle = document.querySelector(".nav-toggle");
    const menu = document.querySelector(".nav-menu");
    if (!toggle || !menu) return;
    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function bindUi() {
    addBtn?.addEventListener("click", () => openDialog());
    cancelBtn?.addEventListener("click", () => closeDialog());
    refreshRatesBtn?.addEventListener("click", () => fetchRates());
    catAddBtn?.addEventListener("click", () => openCatDialog(false));
    catAddFormBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      openCatDialog(true);
    });
    catCancelBtn?.addEventListener("click", () => closeCatDialog());
    catDialog?.addEventListener("cancel", (e) => {
      e.preventDefault();
      closeCatDialog();
    });
    catForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      saveNewCategory(catNameInput?.value);
    });

    filterDateEl?.addEventListener("change", () => {
      filterDate = filterDateEl.value || "all";
      renderAll();
    });
    filterCategoryEl?.addEventListener("change", () => {
      filterCategory = filterCategoryEl.value || "all";
      renderAll();
    });

    document.querySelectorAll(".budget-type-btn").forEach((btn) => {
      btn.addEventListener("click", () => setExpenseType(btn.dataset.type));
    });

    dialog?.addEventListener("cancel", (e) => {
      e.preventDefault();
      closeDialog();
    });

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = String(titleInput?.value || "").trim();
      const amount = Number(amountInput?.value);
      const currency = currencySelect?.value || BASE_CURRENCY;
      const category = categorySelect?.value || categories[0]?.id || "misc";
      const date = dateInput?.value || todayIso();
      const id = String(editIdInput?.value || "").trim();
      if (!title || !Number.isFinite(amount) || amount < 0) return;

      const next = normalizeExpense({
        id: id || newId(),
        title,
        amount,
        currency,
        category,
        type: expenseType,
        date,
      });
      if (!next) return;

      const idx = expenses.findIndex((exp) => exp.id === next.id);
      if (idx >= 0) expenses[idx] = next;
      else expenses.unshift(next);
      expenses.sort(
        (a, b) =>
          String(b.date).localeCompare(String(a.date)) ||
          String(b.id).localeCompare(String(a.id))
      );
      closeDialog();
      renderAll();
      persist();
    });
  }

  function initFirebase() {
    const ref = ensureDoc();
    if (!ref) {
      setSync("Firebase not configured");
      renderAll();
      renderRatesMeta();
      return;
    }
    setSync("Connecting…");
    ref.onSnapshot(
      (snap) => {
        const data = snap.exists ? snap.data() || {} : {};
          const normalized = normalizeBudget(data.budget || {});
          expenses = normalized.expenses;
          categories = normalized.categories;
          // Re-run so orphan expense categories are folded in after expenses load
          categories = normalizeCategories(normalized.categories);
          rates = normalized.rates;
          ratesUpdatedAt = normalized.ratesUpdatedAt;
          renderRatesMeta();
          renderAll();
          setSync(snap.exists ? "Synced to cloud" : "Ready");
      },
      (err) => {
        console.error(err);
        setSync("Cloud sync failed");
        renderAll();
        renderRatesMeta();
      }
    );
  }

  fillSelects();
  initNav();
  bindUi();
  setExpenseType("daily");
  initFirebase();
})();
