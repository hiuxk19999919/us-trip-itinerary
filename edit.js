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
  const editHint = document.getElementById("edit-hint");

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
    "#main .place-when",
    "#main .place-addr",
    "#main .place-details li",
    "#main .stay-dates",
    "#main .stay-addr",
    "#main .stay-contact li",
    "#main .note-frame p",
    ".site-footer > p",
  ].join(",");

  function setDirty(value) {
    dirty = value;
    if (btnSave) btnSave.disabled = !editing || !dirty;
    if (editHint) {
      editHint.textContent = editing
        ? dirty
          ? "Unsaved changes — please Save"
          : "Editing — save when finished"
        : "";
    }
    document.body.classList.toggle("is-dirty", dirty);
  }

  function isEditableTarget(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.matches(".todo-tab-label") || el.closest(".todo-tab-label")) {
      return el.matches(".todo-tab-label");
    }
    if (el.closest("a, button, input, textarea, .place-map, .link-row, .place-actions, .hero-cta, .day-switcher, .place-filters, .todo-tabs, .todo-progress, .todo-tab-hint, .todo-add-row, .todo-remove, .tag-tone-edit, .tag-tone-picker, .nav, .edit-actions, #todo-sync-status")) {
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
  };

  function closeTonePickers() {
    document.querySelectorAll(".tag-tone-picker").forEach((el) => el.remove());
  }

  function clearTagColorControls() {
    closeTonePickers();
    document.querySelectorAll(".tag-chip-wrap").forEach((wrap) => {
      const target = wrap.querySelector(".chip[data-tag-key], .map-btn");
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
    document.querySelectorAll(".chip[data-tag-key]").forEach((chip) => {
      const key = chip.dataset.tagKey;
      if (!key) return;
      attachToneEditButton(chip, key, "tag");
    });
    document.querySelectorAll(".map-btn").forEach((mapBtn) => {
      const key = mapBtn.dataset.btnKey;
      if (!key) return;
      attachToneEditButton(mapBtn, key, "btn");
    });
  }

  function enableEditing() {
    document.querySelectorAll(EDITABLE_SELECTOR).forEach((el) => {
      if (!isEditableTarget(el)) return;
      el.contentEditable = "true";
      el.spellcheck = true;
      el.classList.add("is-editable");
      if (el.classList.contains("todo-tab-label")) {
        el.addEventListener("click", stopTodoTabLabelEvent);
        el.addEventListener("mousedown", stopTodoTabLabelEvent);
      }
    });
    decorateTagColorControls();
  }

  function stopTodoTabLabelEvent(e) {
    e.stopPropagation();
  }

  function disableEditing() {
    clearTagColorControls();
    document.querySelectorAll(".is-editable").forEach((el) => {
      if (el.classList.contains("todo-tab-label")) {
        el.removeEventListener("click", stopTodoTabLabelEvent);
        el.removeEventListener("mousedown", stopTodoTabLabelEvent);
      }
      el.contentEditable = "false";
      el.classList.remove("is-editable");
      el.removeAttribute("contenteditable");
    });
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function takeSnapshot() {
    return {
      staticHtml: {
        hero: document.querySelector("#hero .hero-frame")?.innerHTML || "",
        purpose: document.querySelector("#purpose .frame")?.innerHTML || "",
        flights: document.querySelector("#flights .cards")?.innerHTML || "",
        stays: document.querySelector("#stays .cards")?.innerHTML || "",
        note: document.querySelector(".note-frame")?.innerHTML || "",
        footer: document.querySelector(".site-footer > p")?.innerHTML || "",
        daysIntro: document.querySelector("#days .section-intro")?.innerHTML || "",
        staysIntro: document.querySelector("#stays .section-intro")?.innerHTML || "",
        placesIntro: document.querySelector("#places .section-intro")?.innerHTML || "",
        flightsIntro: document.querySelector("#flights .section-intro")?.innerHTML || "",
      },
      days: clone(api.getDays()),
      places: clone(api.getPlaces()),
      todos: clone(api.getTodos()),
      todoTabs: clone(api.getTodoTabs?.() || []),
      tagTones: clone(api.getTagTones?.() || {}),
      btnTones: clone(api.getBtnTones?.() || {}),
      activeDayId: api.getActiveDayId(),
      activeTodoTab: api.getActiveTodoTab?.() || "prep",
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
    setHtml("#hero .hero-frame", s.hero);
    setHtml("#purpose .frame", s.purpose);
    setHtml("#flights .cards", s.flights);
    setHtml("#stays .cards", s.stays);
    setHtml(".note-frame", s.note);
    setHtml(".site-footer > p", s.footer);
    setHtml("#days .section-intro", s.daysIntro);
    setHtml("#stays .section-intro", s.staysIntro);
    setHtml("#places .section-intro", s.placesIntro);
    setHtml("#flights .section-intro", s.flightsIntro);

    if (Array.isArray(snap.days)) api.setDays(snap.days);
    if (Array.isArray(snap.places)) api.setPlaces(snap.places);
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
      document.querySelectorAll("#timeline-panel .timeline-item").forEach((li, idx) => {
        const item = day.items[idx];
        if (!item) return;
        const time = li.querySelector(".timeline-time");
        const title = li.querySelector("h4");
        const region = li.querySelector(".chip[data-tag-key], .chip");
        const note = li.querySelector(".timeline-note");
        if (time) item.time = time.textContent.trim();
        if (title) item.title = title.textContent.trim();
        if (region) {
          const oldKey = region.dataset.tagKey || "";
          const newKey = region.textContent.trim();
          item.region = newKey;
          if (oldKey && newKey && oldKey !== newKey && api.renameTagKey) {
            api.renameTagKey(oldKey, newKey);
            region.dataset.tagKey = newKey;
          }
        }
        if (note) item.note = note.textContent.trim();
      });
    }

    document.querySelectorAll("#todo-list .todo-item").forEach((li) => {
      const id = li.querySelector("input[data-todo]")?.dataset.todo;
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

    document.querySelectorAll("#places-list .place-card[data-place-index]").forEach((card) => {
      const idx = Number(card.dataset.placeIndex);
      const places = api.getPlaces();
      const place = places[idx];
      if (!place) return;
      const when = card.querySelector(".place-when");
      const h3 = card.querySelector("h3");
      const addr = card.querySelector(".place-addr");
      if (when) place.when = when.textContent.trim();
      if (h3) place.name = h3.textContent.trim();
      if (addr) place.address = addr.textContent.trim();
      const details = [...card.querySelectorAll(".place-details li")].map((li) => li.textContent.trim());
      if (details.length) place.details = details;
    });
  }

  function enterEditMode() {
    editing = true;
    document.body.classList.add("edit-mode");
    savedSnapshot = takeSnapshot();
    api.refreshTodoList?.();
    enableEditing();
    setDirty(false);
    setBtnVisible(btnEdit, false);
    setBtnVisible(btnSave, true);
    setBtnVisible(btnCancel, true);
    document.body.classList.add("edit-toolbar-open");
  }

  function exitEditMode() {
    editing = false;
    disableEditing();
    document.body.classList.remove("edit-mode");
    document.body.classList.remove("edit-toolbar-open");
    api.refreshTodoList?.();
    setDirty(false);
    setBtnVisible(btnEdit, true);
    setBtnVisible(btnSave, false);
    if (btnSave) btnSave.disabled = true;
    setBtnVisible(btnCancel, false);
  }

  async function saveEdits() {
    if (!editing) return;
    harvestDynamicEdits();
    const snapshot = takeSnapshot();
    if (btnSave) {
      btnSave.disabled = true;
      btnSave.textContent = "Saving…";
    }
    try {
      await api.savePageContent(snapshot);
      savedSnapshot = snapshot;
      exitEditMode();
      if (editHint) editHint.textContent = "Saved";
    } catch (err) {
      console.error(err);
      if (editHint) editHint.textContent = "Save failed: " + (err.message || "please retry");
      setDirty(true);
    } finally {
      if (btnSave) btnSave.textContent = "Save";
    }
  }

  function cancelEdits() {
    if (dirty && !window.confirm("Discard unsaved changes?")) return;
    applySnapshot(savedSnapshot);
    exitEditMode();
  }

  setBtnVisible(btnEdit, true);
  setBtnVisible(btnSave, false);
  setBtnVisible(btnCancel, false);
  if (btnSave) btnSave.disabled = true;

  btnEdit?.addEventListener("click", () => enterEditMode());
  btnSave?.addEventListener("click", () => saveEdits());
  btnCancel?.addEventListener("click", () => cancelEdits());

  document.addEventListener("input", (e) => {
    if (!editing) return;
    if (e.target && e.target.closest && e.target.closest(".is-editable, .todo-add-input")) {
      setDirty(true);
    }
  });

  window.addEventListener("trip-todos-changed", () => {
    if (editing) setDirty(true);
  });

  window.addEventListener("beforeunload", (e) => {
    if (editing && dirty) {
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
    const mapBtn = e.target?.closest?.(".map-btn");
    if (mapBtn) {
      e.preventDefault();
      e.stopPropagation();
    }
  });

  // Load shared page content
  api.loadPageContent().then((snap) => {
    if (snap) {
      applySnapshot(snap);
      savedSnapshot = snap;
    }
  });
})();
