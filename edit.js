(() => {
  "use strict";

  const api = window.TripApp;
  if (!api) {
    console.error("TripApp not ready");
    return;
  }

  const btnEdit = document.getElementById("btn-edit");
  const btnSave = document.getElementById("btn-save");
  const btnCancel = document.getElementById("btn-cancel");
  const btnBold = document.getElementById("btn-bold");
  const textFormatTools = document.getElementById("text-format-tools");
  const textHlSwatches = document.getElementById("text-hl-swatches");
  const editHint = document.getElementById("edit-hint");

  const HL_TONES = api.getTagToneOptions?.() || [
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
  const HL_CHIP_CLASSES = HL_TONES.map((tone) => `chip-${tone}`);

  function setBtnVisible(btn, visible) {
    if (!btn) return;
    btn.hidden = !visible;
    btn.classList.toggle("is-hidden", !visible);
    btn.setAttribute("aria-hidden", visible ? "false" : "true");
    if (!visible) btn.setAttribute("tabindex", "-1");
    else btn.removeAttribute("tabindex");
  }

  let editing = false;
  let dirty = false;
  let savedSnapshot = null;
  let dbSaveTimer = null;
  let dbSaveInFlight = null;
  let suppressDbSave = false;

  const EDITABLE_SELECTOR = [
    "#main h1",
    "#main h2",
    "#main h3",
    "#main h4",
    "#main .eyebrow",
    "#main .hero-lead",
    "#main .body-text",
    "#main .section-intro p",
    "#main .timeline-body .chip",
    "#main .stay-card .chip[data-tag-key]",
    "#main .flight-date",
    "#main .flight-no",
    "#main .code",
    "#main .city",
    "#main .time-big",
    "#main .flight-facts li",
    "#main .timeline-time",
    "#main .timeline-note",
    "#main .day-header p",
    "#main .todo-text",
    "#main .todo-tab-label",
    "#main .todo-tab-hint",
    "#main .place-when",
    "#main .place-addr",
    "#main .place-details li",
    "#main .place-card .chip[data-tag-key]",
    "#main .stay-dates",
    "#main .stay-addr",
    "#main .stay-contact li",
    "#main .note-frame p",
    ".site-footer > p",
  ].join(",");

  function updateEditChrome() {
    if (!editing) return;
    if (btnSave) {
      btnSave.disabled = false;
      btnSave.textContent = "Done";
    }
    if (editHint) {
      editHint.textContent = dirty
        ? "Changes syncing to cloud…"
        : "Saved to cloud — tap Done to exit";
    }
  }

  function setDirty(value) {
    dirty = value;
    document.body.classList.toggle("is-dirty", dirty);
    updateEditChrome();
    if (editing && dirty && !suppressDbSave) scheduleDbSave();
  }

  function scheduleDbSave() {
    if (!editing || suppressDbSave) return;
    if (dbSaveTimer) window.clearTimeout(dbSaveTimer);
    dbSaveTimer = window.setTimeout(() => {
      dbSaveTimer = null;
      void flushDbSave();
    }, 700);
  }

  async function flushDbSave() {
    if (!editing || suppressDbSave) return;
    if (dbSaveTimer) {
      window.clearTimeout(dbSaveTimer);
      dbSaveTimer = null;
    }
    harvestDynamicEdits();
    const snapshot = takeSnapshot();
    if (editHint && dirty) editHint.textContent = "Saving to cloud…";
    const pending = api
      .savePageContent(snapshot)
      .then(() => {
        if (!editing) return;
        savedSnapshot = snapshot;
        dirty = false;
        document.body.classList.remove("is-dirty");
        updateEditChrome();
      })
      .catch((err) => {
        console.error(err);
        if (editing && editHint) {
          editHint.textContent = "Cloud save failed — tap Done to retry";
        }
        dirty = true;
        document.body.classList.add("is-dirty");
        updateEditChrome();
        if (!suppressDbSave) scheduleDbSave();
      });
    dbSaveInFlight = pending;
    await pending;
    if (dbSaveInFlight === pending) dbSaveInFlight = null;
  }

  function getEditableSelectionContext() {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
    const range = sel.getRangeAt(0);
    const startEl =
      range.startContainer.nodeType === 1
        ? range.startContainer
        : range.startContainer.parentElement;
    const endEl =
      range.endContainer.nodeType === 1
        ? range.endContainer
        : range.endContainer.parentElement;
    if (!startEl || !endEl) return null;
    const editable = startEl.closest(".is-editable");
    if (!editable || !editable.contains(range.endContainer)) return null;
    if (!endEl.closest(".is-editable")) return null;
    return { sel, range, editable };
  }

  function unwrapElement(el) {
    if (!el || !el.parentNode) return;
    const parent = el.parentNode;
    while (el.firstChild) parent.insertBefore(el.firstChild, el);
    parent.removeChild(el);
    parent.normalize();
  }

  function closestMark(range, editable) {
    const nodes = [range.startContainer, range.endContainer, range.commonAncestorContainer];
    for (const node of nodes) {
      const el = node.nodeType === 1 ? node : node.parentElement;
      const mark = el?.closest?.("mark.text-hl");
      if (mark && editable.contains(mark)) return mark;
    }
    return null;
  }

  function closestStrong(range, editable) {
    const nodes = [range.startContainer, range.endContainer, range.commonAncestorContainer];
    for (const node of nodes) {
      const el = node.nodeType === 1 ? node : node.parentElement;
      const strong = el?.closest?.("strong");
      if (strong && editable.contains(strong)) return strong;
    }
    return null;
  }

  function wrapRangeWith(range, tagName, className) {
    const el = document.createElement(tagName);
    if (className) el.className = className;
    try {
      range.surroundContents(el);
    } catch (_) {
      const frag = range.extractContents();
      el.appendChild(frag);
      range.insertNode(el);
    }
    return el;
  }

  function applyHighlightTone(tone) {
    if (!editing) return;
    const ctx = getEditableSelectionContext();
    if (!ctx) {
      if (editHint) editHint.textContent = "Select text first to highlight";
      return;
    }
    const { range, editable } = ctx;
    const existing = closestMark(range, editable);

    if (tone === "none") {
      if (existing) {
        unwrapElement(existing);
        setDirty(true);
      }
      return;
    }

    if (!HL_TONES.includes(tone) || tone === "none") return;

    if (existing) {
      HL_CHIP_CLASSES.forEach((cls) => existing.classList.remove(cls));
      existing.classList.add("text-hl", `chip-${tone}`);
      setDirty(true);
      return;
    }

    wrapRangeWith(range, "mark", `text-hl chip-${tone}`);
    setDirty(true);
  }

  function toggleBoldSelection() {
    if (!editing) return;
    const ctx = getEditableSelectionContext();
    if (!ctx) {
      if (editHint) editHint.textContent = "Select text first to bold";
      return;
    }
    const { range, editable } = ctx;
    const existing = closestStrong(range, editable);
    if (existing) {
      unwrapElement(existing);
    } else {
      wrapRangeWith(range, "strong", "");
    }
    setDirty(true);
  }

  function buildHighlightSwatches() {
    if (!textHlSwatches) return;
    const labels = { none: "Clear highlight" };
    textHlSwatches.innerHTML = HL_TONES.map(
      (tone) => `
      <button
        type="button"
        class="text-hl-swatch chip-${tone}"
        data-hl-tone="${tone}"
        title="${labels[tone] || `Highlight ${tone}`}"
        aria-label="${labels[tone] || `Highlight ${tone}`}"
      ></button>`
    ).join("");
    textHlSwatches.querySelectorAll("[data-hl-tone]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        applyHighlightTone(btn.dataset.hlTone);
      });
    });
  }

  function setTextFormatVisible(visible) {
    if (!textFormatTools) return;
    textFormatTools.hidden = !visible;
    textFormatTools.classList.toggle("is-hidden", !visible);
    textFormatTools.setAttribute("aria-hidden", visible ? "false" : "true");
  }

  function isEditableTarget(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.matches(".todo-tab-label") || el.closest(".todo-tab-label")) {
      return el.matches(".todo-tab-label");
    }
    if (el.matches(".todo-tab-hint") || el.closest(".todo-tab-hint")) {
      return el.matches(".todo-tab-hint");
    }
    if (el.closest("a, button, input, textarea, select, .place-map, .place-map-pin, .place-kind-field, .place-kind-composer, .link-row, .place-actions, .hero-cta, .world-clock, .day-switcher, .place-filters, .todo-tabs, .todo-progress, .todo-add-row, .todo-remove, .todo-tab-add, .todo-tab-remove, .timeline-add-row, .timeline-remove, .stay-remove, .place-remove, .place-add-row, .tag-tone-edit, .tag-tone-picker, .nav, .edit-actions, .text-format-tools, #todo-sync-status, .todo-sync-line, #weather-cities, #weather-strip, #weather-subtitle, #weather-refresh")) {
      return false;
    }
    if (el.id === "todo-sync-status" || el.querySelector("#todo-sync-status")) {
      return false;
    }
    return el.matches(EDITABLE_SELECTOR);
  }

  const BTN_KEY_LABELS = {
    site: "Website button",
    call: "Call button",
    map: "Map button",
    route: "Directions button",
    ctaDays: "Itinerary button",
    ctaFlights: "Flight info button",
  };

  function closeTonePickers() {
    document.querySelectorAll(".tag-tone-picker").forEach((el) => el.remove());
  }

  function clearTagColorControls() {
    closeTonePickers();
    document.querySelectorAll(".tag-chip-wrap").forEach((wrap) => {
      const target = wrap.querySelector(
        ".chip[data-tag-key], .map-btn, .btn[data-btn-key], a.btn"
      );
      if (target) wrap.parentNode?.insertBefore(target, wrap);
      wrap.remove();
    });
  }

  function openTonePicker(anchor, key, kind) {
    closeTonePickers();
    const picker = document.createElement("div");
    picker.className = "tag-tone-picker";
    picker.setAttribute("role", "listbox");
    const label = kind === "btn" ? BTN_KEY_LABELS[key] || key : key;
    picker.setAttribute("aria-label", `Choose color for “${label}”`);
    const options = api.getTagToneOptions?.() || [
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
    const labels = { none: "No fill" };
    const current =
      kind === "btn" ? api.getBtnTone?.(key) || "none" : api.getTagTone?.(key) || "none";
    picker.innerHTML = options
      .map(
        (tone) => `
      <button
        type="button"
        class="tag-tone-option chip-${tone}${tone === current ? " is-current" : ""}"
        data-tone="${tone}"
        role="option"
        aria-selected="${tone === current}"
        aria-label="${labels[tone] || tone}"
        title="${labels[tone] || tone}"
      ></button>`
      )
      .join("");
    anchor.appendChild(picker);
    picker.querySelectorAll("[data-tone]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const tone = btn.dataset.tone;
        if (kind === "btn") {
          api.setBtnTone(key, tone);
        } else {
          api.setTagTone(key, tone);
          api.getPlaces().forEach((place) => {
            if (place.area === key) place.tone = tone;
          });
        }
        setDirty(true);
        closeTonePickers();
        decorateTagColorControls();
      });
    });
  }

  function attachToneEditButton(target, key, kind) {
    const wrap = document.createElement("span");
    wrap.className = "tag-chip-wrap";
    target.parentNode?.insertBefore(wrap, target);
    wrap.appendChild(target);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tag-tone-edit";
    btn.dataset.toneKind = kind;
    btn.dataset.toneKey = key;
    const label = kind === "btn" ? BTN_KEY_LABELS[key] || key : key;
    btn.title = `Change “${label}” color (same type updates together)`;
    btn.setAttribute("aria-label", `Change “${label}” color`);
    const tone =
      kind === "btn" ? api.getBtnTone?.(key) || "none" : api.getTagTone?.(key) || "none";
    btn.innerHTML = `<span class="tag-tone-swatch chip-${tone}"></span>`;
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (btn.querySelector(".tag-tone-picker")) {
        closeTonePickers();
        return;
      }
      openTonePicker(btn, key, kind);
    });
    wrap.appendChild(btn);
  }

  function decorateTagColorControls() {
    clearTagColorControls();
    api.applyBtnTones?.();
    document.querySelectorAll(".chip[data-tag-key]").forEach((chip) => {
      const key = chip.dataset.tagKey;
      if (!key) return;
      attachToneEditButton(chip, key, "tag");
    });
    document.querySelectorAll(".map-btn, .btn[data-btn-key]").forEach((mapBtn) => {
      const key = mapBtn.dataset.btnKey;
      if (!key) return;
      attachToneEditButton(mapBtn, key, "btn");
    });
  }

  function clearStayRemoveControls() {
    document.querySelectorAll(".stay-remove").forEach((btn) => btn.remove());
  }

  function decorateStayRemoveControls() {
    clearStayRemoveControls();
    const cards = [...document.querySelectorAll("#stays .stay-card")];
    const canRemove = cards.length > 1;
    cards.forEach((card) => {
      card.classList.add("is-editing-stay");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "stay-remove";
      btn.textContent = "Delete";
      btn.setAttribute("aria-label", "Delete stay");
      btn.hidden = !canRemove;
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const remaining = document.querySelectorAll("#stays .stay-card");
        if (remaining.length <= 1) return;
        card.remove();
        decorateStayRemoveControls();
        setDirty(true);
      });
      card.insertBefore(btn, card.firstChild);
    });
  }

  function enableEditing() {
    document.querySelectorAll(EDITABLE_SELECTOR).forEach((el) => {
      if (!isEditableTarget(el)) return;
      el.contentEditable = "true";
      el.spellcheck = true;
      el.classList.add("is-editable");
      if (el.classList.contains("todo-tab-label") || el.classList.contains("todo-text")) {
        el.addEventListener("click", stopTodoEditEvent);
        el.addEventListener("mousedown", stopTodoEditEvent);
      }
    });
    decorateTagColorControls();
    decorateStayRemoveControls();
  }

  function stopTodoEditEvent(e) {
    e.stopPropagation();
  }

  function editablePlainText(el) {
    if (!el) return "";
    return (el.innerText || el.textContent || "").replace(/\u00a0/g, " ").trim();
  }

  function focusEditableEnd(el) {
    if (!el) return;
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  }

  const SINGLE_LINE_EDITABLE =
    "h1, h2, h3, h4, .eyebrow, .chip, .place-when, .flight-date, .flight-no, .code, .city, .time-big, .timeline-time, .todo-tab-label, .todo-text, .stay-dates";
  const LIST_LINE_EDITABLE =
    ".place-details > li, .flight-facts > li, .stay-contact > li";
  const MULTILINE_EDITABLE =
    ".timeline-note, .place-addr, .section-intro p, .hero-lead, .body-text, .note-frame p, .todo-tab-hint";

  function disableEditing() {
    clearTagColorControls();
    clearStayRemoveControls();
    document.querySelectorAll(".stay-card.is-editing-stay").forEach((card) => {
      card.classList.remove("is-editing-stay");
    });
    document.querySelectorAll(".is-editable").forEach((el) => {
      if (el.classList.contains("todo-tab-label") || el.classList.contains("todo-text")) {
        el.removeEventListener("click", stopTodoEditEvent);
        el.removeEventListener("mousedown", stopTodoEditEvent);
      }
      el.contentEditable = "false";
      el.classList.remove("is-editable");
      el.removeAttribute("contenteditable");
    });
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function htmlIfPresent(sel) {
    const el = document.querySelector(sel);
    return el ? el.innerHTML || "" : null;
  }

  function cleanEditableChromeHtml(root) {
    if (!root) return "";
    const clone = root.cloneNode(true);
    clone
      .querySelectorAll(
        ".stay-remove, .tag-tone-edit, .tag-tone-picker, .timeline-remove, .timeline-add-row"
      )
      .forEach((el) => el.remove());
    clone.querySelectorAll(".tag-chip-wrap").forEach((wrap) => {
      const target = wrap.querySelector(
        ".chip[data-tag-key], .map-btn, .btn[data-btn-key], a.btn"
      );
      if (target) wrap.replaceWith(target);
      else wrap.remove();
    });
    clone.querySelectorAll(".is-editable").forEach((el) => {
      el.classList.remove("is-editable");
      el.removeAttribute("contenteditable");
      el.removeAttribute("spellcheck");
    });
    clone.querySelectorAll(".is-editing-stay").forEach((el) => {
      el.classList.remove("is-editing-stay");
    });
    return clone.innerHTML || "";
  }

  function takeSnapshot() {
    const staticHtml = {};
    const pairs = [
      ["hero", "#hero .hero-main"],
      ["flights", "#flights .cards"],
      ["stays", "#stays .cards"],
      ["note", ".note-frame"],
      ["footer", ".site-footer > p"],
      ["daysIntro", "#days .section-intro"],
      ["staysIntro", "#stays .section-intro"],
      ["placesIntro", "#places .section-intro"],
      ["flightsIntro", "#flights .section-intro"],
      ["todosIntro", "#todos .todo-intro > div"],
      ["weatherTitle", "#weather-title"],
    ];
    pairs.forEach(([key, sel]) => {
      const el = document.querySelector(sel);
      if (!el) return;
      if (key === "stays" || key === "flights" || key === "hero" || key === "note") {
        staticHtml[key] = cleanEditableChromeHtml(el);
      } else {
        const html = htmlIfPresent(sel);
        if (html != null) staticHtml[key] = html;
      }
    });
    return {
      staticHtml,
      days: clone(api.getDays()),
      places: clone(api.getPlaces()),
      placeKinds: clone(api.getPlaceKinds?.() || []),
      todos: clone(api.getTodos()),
      todoTabs: clone(api.getTodoTabs?.() || []),
      tagTones: clone(api.getTagTones?.() || {}),
      btnTones: clone(api.getBtnTones?.() || {}),
      activeDayId: api.getActiveDayId(),
      activeTodoTab: api.getActiveTodoTab?.() || api.getTodoTabs?.()?.[0]?.id || "prep",
      placeFilter: api.getPlaceFilter(),
    };
  }

  function applySnapshot(snap) {
    if (!snap) return;
    const s = snap.staticHtml || {};
    const setHtml = (sel, html) => {
      const el = document.querySelector(sel);
      if (el && typeof html === "string" && html) el.innerHTML = html;
    };
    setHtml("#hero .hero-main", s.hero);
    setHtml("#flights .cards", s.flights);
    setHtml("#stays .cards", s.stays);
    setHtml(".note-frame", s.note);
    setHtml(".site-footer > p", s.footer);
    setHtml("#days .section-intro", s.daysIntro);
    setHtml("#stays .section-intro", s.staysIntro);
    setHtml("#places .section-intro", s.placesIntro);
    setHtml("#flights .section-intro", s.flightsIntro);
    setHtml("#todos .todo-intro > div", s.todosIntro);
    if (typeof s.weatherTitle === "string" && s.weatherTitle) {
      const weatherTitle = document.querySelector("#weather-title");
      if (weatherTitle) weatherTitle.innerHTML = s.weatherTitle;
    }

    if (Array.isArray(snap.days)) api.setDays(snap.days);
    if (Array.isArray(snap.places)) api.setPlaces(snap.places);
    if (Array.isArray(snap.placeKinds) && api.setPlaceKinds) {
      api.setPlaceKinds(snap.placeKinds);
    }
    if (Array.isArray(snap.todos)) api.setTodos(snap.todos);
    if (Array.isArray(snap.todoTabs) && api.setTodoTabs) api.setTodoTabs(snap.todoTabs);
    if (snap.tagTones && api.setTagTones) api.setTagTones(snap.tagTones);
    if (snap.btnTones && api.setBtnTones) api.setBtnTones(snap.btnTones);
    if (snap.activeDayId) api.setActiveDayId(snap.activeDayId);
    if (snap.activeTodoTab && api.setActiveTodoTab) api.setActiveTodoTab(snap.activeTodoTab);
    // Keep Places filter on All after load/restore (don't inherit old snapshot filter)
    api.setPlaceFilter?.("All");
    api.rerenderAll();
  }

  function harvestDynamicEdits() {
    // Pull timeline edits into current day before re-render / save
    const day = api.getDays().find((d) => d.id === api.getActiveDayId());
    if (day) {
      const titleEl = document.querySelector("#timeline-panel .day-header h3");
      const placeEl = document.querySelector("#timeline-panel .day-header p");
      if (titleEl) day.title = titleEl.textContent.trim();
      if (placeEl) day.place = placeEl.textContent.trim();
      const nextItems = [];
      const byId = Object.fromEntries(
        (day.items || [])
          .filter((item) => item && item.id)
          .map((item) => [item.id, item])
      );
      document
        .querySelectorAll("#timeline-panel .timeline-item[data-reorder-id], #timeline-panel .timeline-item[data-item-index]")
        .forEach((li) => {
          const reorderId = li.dataset.reorderId;
          const idx = Number(li.dataset.itemIndex);
          const prev =
            (reorderId && byId[reorderId]) ||
            (Number.isInteger(idx) && idx >= 0 ? day.items[idx] : null);
          const time = li.querySelector(".timeline-time");
          const title = li.querySelector("h4");
          const region = li.querySelector(".chip[data-tag-key], .chip");
          const note = li.querySelector(".timeline-note");
          const item = {
            ...(prev || {}),
            id: reorderId || prev?.id,
            time: time ? time.textContent.trim() || "Time" : prev?.time || "Time",
            title: title ? title.textContent.trim() || "New stop" : prev?.title || "New stop",
            region: region
              ? region.textContent.trim() || prev?.region || "Trip"
              : prev?.region || "Trip",
            note: note ? editablePlainText(note) : prev?.note || "",
          };
          if (region) {
            const oldKey = region.dataset.tagKey || prev?.region || "";
            const newKey = item.region;
            if (oldKey && newKey && oldKey !== newKey && api.renameTagKey) {
              api.renameTagKey(oldKey, newKey);
              region.dataset.tagKey = newKey;
            }
          }
          nextItems.push(item);
        });
      if (nextItems.length) day.items = nextItems;
    }

    document.querySelectorAll("#stays .stay-card .chip[data-tag-key]").forEach((chip) => {
      const label = chip.textContent.trim();
      if (!label) return;
      const oldKey = chip.dataset.tagKey || "";
      // Keep tone key as the city/label before "·" when present
      const nextKey = (label.split("·")[0] || label).trim() || oldKey;
      if (oldKey && nextKey && oldKey !== nextKey && api.renameTagKey) {
        api.renameTagKey(oldKey, nextKey);
      }
      if (nextKey) chip.dataset.tagKey = nextKey;
    });

    document.querySelectorAll("#todo-list .todo-item").forEach((li) => {
      const id =
        li.querySelector("input[data-todo]")?.dataset.todo ||
        li.dataset.reorderId;
      const text = li.querySelector(".todo-text");
      if (!id || !text) return;
      const todo = api.getTodos().find((t) => t.id === id);
      if (todo) todo.text = text.textContent.trim();
    });

    document.querySelectorAll("#todo-tabs .todo-tab[data-todo-tab]").forEach((btn) => {
      const id = btn.dataset.todoTab;
      const labelEl = btn.querySelector(".todo-tab-label");
      if (!id || !labelEl) return;
      const tab = api.getTodoTabs?.().find((t) => t.id === id);
      if (tab) {
        const next = labelEl.textContent.trim();
        if (next) tab.label = next;
      }
    });

    const hintEl = document.getElementById("todo-tab-hint");
    if (hintEl) {
      const tabId = api.getActiveTodoTab?.();
      const tab = api.getTodoTabs?.().find((t) => t.id === tabId);
      if (tab) tab.hint = hintEl.textContent.trim();
    }

    document.querySelectorAll("#places-list .place-card[data-place-index]").forEach((card) => {
      const idx = Number(card.dataset.placeIndex);
      const places = api.getPlaces();
      const place = places[idx];
      if (!place) return;
      const when = card.querySelector(".place-when");
      const h3 = card.querySelector("h3");
      const addr = card.querySelector(".place-addr");
      const queryEl = card.querySelector("input.place-query");
      const chip = card.querySelector(".chip[data-tag-key]");
      if (when) place.when = when.textContent.trim();
      if (h3) place.name = h3.textContent.trim() || "New place";
      if (addr) place.address = addr.textContent.trim();
      if (queryEl) {
        const raw = queryEl.value.trim();
        const normalized = api.normalizeMapQuery?.(raw) || raw;
        place.query =
          normalized || place.name || place.address || place.query || "New place";
        if (normalized && queryEl.value !== normalized) {
          queryEl.value = normalized;
        }
      } else if (!place.query || place.query === "New place") {
        place.query = place.name || place.address || place.query;
      }
      if (chip) {
        const label = chip.textContent.trim();
        const parts = label.split("·").map((part) => part.trim()).filter(Boolean);
        const nextArea = parts[0] || place.area || "New area";
        const oldKey = chip.dataset.tagKey || place.area || "";
        place.area = nextArea;
        if (oldKey && nextArea && oldKey !== nextArea && api.renameTagKey) {
          api.renameTagKey(oldKey, nextArea);
        }
        chip.dataset.tagKey = nextArea;
      }
      const kindSelect = card.querySelector(".place-kind-select");
      if (kindSelect && kindSelect.value && kindSelect.value !== "__add__") {
        place.kind = kindSelect.value;
      }
      const details = [...card.querySelectorAll(".place-details li")]
        .map((li) => editablePlainText(li))
        .filter(Boolean);
      place.details = details;
    });
  }

  function enterEditMode() {
    editing = true;
    document.body.classList.add("edit-mode");
    suppressDbSave = true;
    savedSnapshot = takeSnapshot();
    api.refreshTodoList?.();
    api.refreshTimeline?.();
    api.refreshPlaces?.();
    enableEditing();
    dirty = false;
    document.body.classList.remove("is-dirty");
    suppressDbSave = false;
    updateEditChrome();
    setBtnVisible(btnEdit, false);
    setBtnVisible(btnSave, true);
    setBtnVisible(btnCancel, true);
    setTextFormatVisible(true);
    document.body.classList.add("edit-toolbar-open");
  }

  function exitEditMode() {
    if (dbSaveTimer) {
      window.clearTimeout(dbSaveTimer);
      dbSaveTimer = null;
    }
    editing = false;
    disableEditing();
    document.body.classList.remove("edit-mode");
    document.body.classList.remove("edit-toolbar-open");
    api.refreshTodoList?.();
    api.refreshTimeline?.();
    api.refreshPlaces?.();
    dirty = false;
    document.body.classList.remove("is-dirty");
    setBtnVisible(btnEdit, true);
    setBtnVisible(btnSave, false);
    if (btnSave) {
      btnSave.disabled = false;
      btnSave.textContent = "Done";
    }
    setBtnVisible(btnCancel, false);
    setTextFormatVisible(false);
  }

  async function saveEdits() {
    if (!editing) return;
    if (btnSave) {
      btnSave.disabled = true;
      btnSave.textContent = dirty ? "Saving…" : "Done";
    }
    try {
      if (dirty || dbSaveTimer || dbSaveInFlight) {
        await flushDbSave();
        if (dbSaveInFlight) await dbSaveInFlight;
      }
      savedSnapshot = takeSnapshot();
      exitEditMode();
      if (editHint) editHint.textContent = "Done";
    } catch (err) {
      console.error(err);
      if (editHint) editHint.textContent = "Save failed: " + (err.message || "please retry");
      setDirty(true);
    } finally {
      if (btnSave && editing) {
        btnSave.disabled = false;
        updateEditChrome();
      } else if (btnSave) {
        btnSave.textContent = "Done";
      }
    }
  }

  async function cancelEdits() {
    // Already synced — Cancel just exits, does not rewind cloud
    if (!dirty && !dbSaveTimer && !dbSaveInFlight) {
      exitEditMode();
      if (editHint) editHint.textContent = "";
      return;
    }
    if (!window.confirm("Discard changes that are still syncing?")) return;
    suppressDbSave = true;
    if (dbSaveTimer) {
      window.clearTimeout(dbSaveTimer);
      dbSaveTimer = null;
    }
    applySnapshot(savedSnapshot);
    try {
      if (savedSnapshot) await api.savePageContent(savedSnapshot);
    } catch (err) {
      console.error(err);
      if (editHint) editHint.textContent = "Could not revert cloud copy";
    }
    exitEditMode();
    suppressDbSave = false;
    if (editHint) editHint.textContent = "";
  }

  setBtnVisible(btnEdit, true);
  setBtnVisible(btnSave, false);
  setBtnVisible(btnCancel, false);
  setTextFormatVisible(false);
  if (btnSave) {
    btnSave.disabled = false;
    btnSave.textContent = "Done";
  }

  buildHighlightSwatches();
  textFormatTools?.addEventListener("mousedown", (e) => {
    // Keep text selection when clicking format controls
    e.preventDefault();
  });
  btnBold?.addEventListener("click", (e) => {
    e.preventDefault();
    toggleBoldSelection();
  });

  btnEdit?.addEventListener("click", () => enterEditMode());
  btnSave?.addEventListener("click", () => saveEdits());
  btnCancel?.addEventListener("click", () => cancelEdits());

  document.addEventListener("input", (e) => {
    if (!editing) return;
    if (
      e.target &&
      e.target.closest &&
      e.target.closest(".is-editable, .todo-add-input, input.place-query")
    ) {
      setDirty(true);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (!editing || e.key !== "Enter" || e.isComposing) return;
    const el = e.target?.closest?.(".is-editable");
    if (!el) return;

    if (el.matches(SINGLE_LINE_EDITABLE)) {
      e.preventDefault();
      return;
    }

    const listItem = el.matches(LIST_LINE_EDITABLE)
      ? el
      : el.closest(LIST_LINE_EDITABLE);
    if (listItem && !e.shiftKey) {
      e.preventDefault();
      const next = document.createElement("li");
      next.contentEditable = "true";
      next.spellcheck = true;
      next.classList.add("is-editable");
      listItem.after(next);
      focusEditableEnd(next);
      setDirty(true);
      return;
    }

    if (el.matches(MULTILINE_EDITABLE) || e.shiftKey || listItem) {
      e.preventDefault();
      document.execCommand("insertLineBreak");
      setDirty(true);
    }
  });

  window.addEventListener("trip-todos-changed", () => {
    if (editing) setDirty(true);
  });

  window.addEventListener("trip-days-changed", () => {
    if (editing) setDirty(true);
  });

  window.addEventListener("trip-places-changed", () => {
    if (editing) setDirty(true);
  });

  window.addEventListener("beforeunload", (e) => {
    if (editing && dirty) {
      // Best-effort flush so typed text is not lost
      try {
        harvestDynamicEdits();
        const snapshot = takeSnapshot();
        const ref = api.savePageContent?.(snapshot);
        if (ref && typeof ref.catch === "function") ref.catch(() => {});
      } catch (_) {
        /* ignore */
      }
      e.preventDefault();
      e.returnValue = "";
    }
  });

  // Before day/place re-render while editing, harvest first
  api.onBeforeRerender(() => {
    if (editing) harvestDynamicEdits();
  });
  api.onAfterRerender(() => {
    if (editing) enableEditing();
    else {
      api.applyTagTones?.();
      api.applyBtnTones?.();
    }
  });

  document.addEventListener("click", (e) => {
    if (!editing) return;
    if (e.target?.closest?.(".tag-tone-edit, .tag-tone-picker")) return;
    closeTonePickers();
    const toneBtn = e.target?.closest?.(".map-btn, .btn[data-btn-key]");
    if (toneBtn) {
      e.preventDefault();
      e.stopPropagation();
    }
  });

  function downloadBackupRecord() {
    if (editing) harvestDynamicEdits();
    const snapshot = takeSnapshot();
    const record = {
      exportedAt: new Date().toISOString(),
      app: "us-trip-itinerary",
      version: 1,
      page: snapshot,
      checks: api.getChecks?.() || {},
    };
    const stamp = record.exportedAt.slice(0, 10);
    const blob = new Blob([JSON.stringify(record, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `us-trip-backup-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    if (editHint) {
      editHint.textContent = editing
        ? dirty
          ? "Changes syncing to cloud…"
          : "Backup downloaded"
        : "Backup downloaded";
      if (!editing) {
        window.setTimeout(() => {
          if (editHint && editHint.textContent === "Backup downloaded") {
            editHint.textContent = "";
          }
        }, 2500);
      }
    }
  }

  document
    .getElementById("btn-export-backup")
    ?.addEventListener("click", () => downloadBackupRecord());

  // Load shared page content from Firebase (source of truth for edited text).
  // Checklist items/tabs prefer live fields from onSnapshot; page still restores HTML copy.
  api.loadPageContent().then((snap) => {
    if (snap) {
      applySnapshot({
        ...snap,
        // Keep checklist owned by items/todoTabs listeners to avoid stale labels
        todos: undefined,
        todoTabs: undefined,
        activeTodoTab: undefined,
      });
      savedSnapshot = null;
    }
  });
})();
