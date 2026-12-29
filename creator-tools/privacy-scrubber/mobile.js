// Compact mobile layout. Reuses the desktop controls and state.
const $ = (id) => document.getElementById(id);

function make(tag, attrs = {}, html = "") {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.innerHTML = html;
  return el;
}

function placeholderBefore(el) {
  const mark = document.createComment("desktop position");
  el.before(mark);
  return mark;
}

export function initMobile(getState, presets, renderStage) {
  const mq = window.matchMedia("(max-width: 760px)");
  const root = document.documentElement;

  const defs = [
    { key: "report", label: "Report", title: "Metadata report", el: document.querySelector(".ps-report-col"), done: "Done" },
    { key: "size", label: "Size", title: "Resize", el: document.querySelector('[aria-labelledby="resize-heading"]'), done: "View preview" },
    { key: "redact", label: "Redact", title: "Redact private details", el: $("redactTools"), done: "Draw on photo" },
    { key: "output", label: "Output", title: "Output & download", el: document.querySelector('[aria-labelledby="output-heading"]'), done: "Done" },
  ];

  const backdrop = make("div", { class: "ps-m ps-backdrop", id: "mobileBackdrop", hidden: "" });
  const bar = make("nav", { class: "ps-m ps-mobile-bar", id: "mobileBar", "aria-label": "Photo tools", hidden: "" }, `
    <button type="button" class="ps-mobile-status" id="mobileExportStatus" hidden></button>
    <div class="ps-mobile-tabs">
      ${defs.map(d => `<button type="button" class="ps-mobile-tab" data-open-sheet="${d.key}" aria-haspopup="dialog" aria-controls="sheet-${d.key}" aria-expanded="false">${d.label}</button>`).join("")}
    </div>
    <div class="ps-mobile-downloads">
      <button type="button" class="ps-btn ps-btn-accent" id="mobileDownloadOne">↓ Download selected</button>
      <button type="button" class="ps-btn ps-btn-primary" id="mobileDownloadAll">↓ Download ZIP</button>
    </div>`);
  document.body.append(backdrop, bar);

  const gps = make("button", { type: "button", class: "ps-m ps-mobile-gps", id: "mobileGps", "aria-haspopup": "dialog", "aria-controls": "sheet-report", hidden: "" });
  document.querySelector(".ps-stage-col").prepend(gps);
  gps.addEventListener("click", () => {
    const state = getState();
    if (state.it && !state.it.meta.gps) {
      const index = state.items.findIndex(x => x.meta.gps);
      if (index >= 0) $("fileList").querySelectorAll(".ps-file-btn")[index].click();
    }
    openSheet("report", gps);
  });

  // Overlay the dimensions on the preview on phones, freeing a full row for preview modes.
  const dims = $("dimsLabel");
  const dimsMark = placeholderBefore(dims);

  const presetWrap = make("div", { class: "ps-m ps-mobile-preset" }, '<label class="ps-sr" for="mobilePreset">Size preset</label><select class="ps-input" id="mobilePreset"></select>');
  const presetSelect = presetWrap.querySelector("select");
  for (const p of presets) {
    const o = document.createElement("option");
    o.value = p.id;
    o.textContent = p.name + (p.w ? " — " + p.w + " × " + p.h : "");
    presetSelect.appendChild(o);
  }
  $("presetGrid").before(presetWrap);
  presetSelect.addEventListener("change", () => {
    const b = Array.from($("presetGrid").children).find(x => x.dataset.preset === presetSelect.value);
    if (b) b.click();
  });

  // Secondary information is collapsed on mobile. Move the existing note so its content stays shared.
  const note = document.querySelector(".ps-note");
  const noteMark = placeholderBefore(note);
  const info = make("div", { class: "ps-m ps-mobile-info", id: "mobileInfo" }, `
    <details class="ps-accordion"><summary>How scrubbing works</summary><div class="ps-accordion-body" id="mobileHow"></div></details>
    <details class="ps-accordion" id="mobileFaq"><summary>Frequently asked questions</summary>
      <div class="ps-accordion-body ps-faq">
        <h3>Do my photos get uploaded?</h3>
        <div class="ps-faq-privacy" id="faqPrivacy"></div>
        <h3>Which photos can I use?</h3>
        <p>JPG, PNG, and WebP, one at a time or in a batch. If your browser can't open an iPhone HEIC photo, export it as a JPG first.</p>
        <h3>What happens to file names and hidden data?</h3>
        <p>Downloads get fresh, clean file names. Each download is re-checked to verify that hidden metadata was removed.</p>
      </div>
    </details>
    <details class="ps-accordion"><summary>Tips for hiding private details</summary>
      <div class="ps-accordion-body ps-faq">
        <p>Check for license plates, house numbers, street signs, faces, screens, and trail markers before sharing.</p>
        <p>Choose <strong>Draw redact boxes</strong> and drag over each detail. Redactions become part of the downloaded image.</p>
        <p>When cropping, drag the amber focal point on the preview to choose what stays in frame.</p>
      </div>
    </details>
    <details class="ps-accordion"><summary>About &amp; credits</summary>
      <div class="ps-accordion-body ps-faq">
        <p id="mobileAbout"></p>
        <p><a href="./CREDITS.md">Credits &amp; open-source licenses →</a></p>
      </div>
    </details>`);
  document.querySelector(".ps-main .wrap").appendChild(info);
  $("mobileAbout").textContent = document.querySelector(".ps-sub").textContent;

  // Share one privacy explanation between the callout and the FAQ, on desktop and mobile.
  const faqPrivacy = $("faqPrivacy");
  for (const child of $("privacyDetails").children) {
    faqPrivacy.appendChild(child.cloneNode(true));
  }
  faqPrivacy.querySelector("p").prepend("No. ");
  const faq = $("mobileFaq");
  const desktopFaq = make("div", { class: "ps-desktop-faq", id: "desktopFaq", hidden: "" });
  document.querySelector(".ps-main .wrap").appendChild(desktopFaq);

  let active = null;
  let returnFocus = null;
  let inertEls = [];
  let lockY = 0;
  let previousBodyStyle = "";

  const focusable = (el) => Array.from(el.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]'))
    .filter(x => !x.disabled && x.tabIndex >= 0 && x.getClientRects().length && getComputedStyle(x).visibility !== "hidden")
    .filter(x => {
      if (x.type !== "radio" || !x.name) return true;
      const group = Array.from(el.querySelectorAll('input[type="radio"]')).filter(r => r.name === x.name && !r.disabled);
      const checked = group.find(r => r.checked);
      return x === (checked || group[0]);
    });

  for (const d of defs) {
    d.el.classList.add("ps-sheet");
    d.sheetId = "sheet-" + d.key;
    // The original elements keep their IDs; use aria-controls references below.
    const head = make("div", { class: "ps-m ps-sheet-head" }, `
      <div class="ps-sheet-grip" aria-hidden="true"><span></span></div>
      <div class="ps-sheet-titlebar">
        <h2 id="sheet-${d.key}-title">${d.title}</h2>
        <button type="button" class="ps-sheet-close" aria-label="Close ${d.title}">Close <span aria-hidden="true">✕</span></button>
      </div>`);
    d.head = head;
    const body = make("div", { class: "ps-sheet-body" });
    while (d.el.firstChild) body.appendChild(d.el.firstChild);
    d.el.append(head, body);
    d.body = body;
    const done = make("button", { type: "button", class: "ps-m ps-btn ps-btn-primary ps-sheet-done" }, d.done);
    body.appendChild(done);
    const opener = bar.querySelector(`[data-open-sheet="${d.key}"]`);
    d.opener = opener;
    opener.addEventListener("click", () => openSheet(d.key, opener));
    if (!d.el.id) d.el.id = d.sheetId;
    opener.setAttribute("aria-controls", d.el.id);
    if (d.key === "report") gps.setAttribute("aria-controls", d.el.id);
    d.close = head.querySelector("button");
    d.close.addEventListener("click", () => closeSheet());
    done.addEventListener("click", () => {
      if (d.key === "redact") {
        $("modeRedact").click();
        closeSheet();
        $("previewCanvas").focus({ preventScroll: true });
        return;
      }
      closeSheet();
    });

    // Swipe gestures belong only to this sheet's header, never to the preview canvas.
    let drag = null;
    head.addEventListener("pointerdown", (e) => {
      if (active !== d || !e.isPrimary || e.button !== 0 || e.target.closest("button")) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dy: 0, time: performance.now() };
      head.setPointerCapture(e.pointerId);
      d.el.classList.add("ps-sheet-dragging");
    });
    head.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag.dy = Math.max(0, e.clientY - drag.y);
      d.el.style.transform = "translateY(" + drag.dy + "px)";
    });
    const endDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { dy, time } = drag;
      drag = null;
      d.el.classList.remove("ps-sheet-dragging");
      d.el.style.transform = "";
      const fast = dy > 30 && dy / Math.max(1, performance.now() - time) > 0.6;
      if (e.type !== "pointercancel" && (dy > 80 || fast)) closeSheet();
    };
    head.addEventListener("pointerup", endDrag);
    head.addEventListener("pointercancel", endDrag);

    // Pull down from the top of the content as well, leaving form controls alone.
    let touch = null;
    body.addEventListener("touchstart", (e) => {
      touch = null;
      if (active !== d || e.touches.length !== 1 || body.scrollTop > 0) return;
      if (e.target.closest("input, select, textarea, canvas, .ps-color-row")) return;
      touch = { x: e.touches[0].clientX, y: e.touches[0].clientY, dy: 0 };
    }, { passive: true });
    body.addEventListener("touchmove", (e) => {
      if (!touch) return;
      if (e.touches.length !== 1) { touch = null; reset(); return; }
      const dy = e.touches[0].clientY - touch.y;
      const dx = Math.abs(e.touches[0].clientX - touch.x);
      if (body.scrollTop > 0 || dy < 0 || (dx > 12 && dx > dy)) {
        touch = null; reset(); return;
      }
      if (dy > 8) {
        touch.dy = dy;
        d.el.classList.add("ps-sheet-dragging");
        d.el.style.transform = "translateY(" + dy + "px)";
        if (e.cancelable) e.preventDefault();
      }
    }, { passive: false });
    function reset() {
      d.el.classList.remove("ps-sheet-dragging");
      d.el.style.transform = "";
    }
    body.addEventListener("touchend", () => {
      const dismiss = touch && touch.dy > 90;
      touch = null;
      reset();
      if (dismiss) closeSheet();
    }, { passive: true });
    body.addEventListener("touchcancel", () => { touch = null; reset(); }, { passive: true });
  }

  function setInert(d) {
    let node = d.el;
    while (node && node !== document.body) {
      const parent = node.parentElement;
      if (!parent) break;
      for (const sib of parent.children) {
        if (sib === node || sib === backdrop || sib.tagName === "SCRIPT") continue;
        if (!sib.inert) { sib.inert = true; inertEls.push(sib); }
      }
      node = parent;
    }
  }

  function openSheet(key, opener) {
    if (!mq.matches || !getState().items.length) return;
    const d = defs.find(x => x.key === key);
    if (!d) return;
    if (active) closeSheet(false);
    active = d;
    returnFocus = opener || document.activeElement;
    d.el.classList.add("ps-sheet-open");
    d.el.setAttribute("role", "dialog");
    d.el.setAttribute("aria-modal", "true");
    d.el.setAttribute("aria-labelledby", "sheet-" + key + "-title");
    d.el.tabIndex = -1;
    backdrop.hidden = false;
    d.opener.setAttribute("aria-expanded", "true");

    lockY = window.scrollY;
    previousBodyStyle = document.body.getAttribute("style") || "";
    root.classList.add("ps-sheet-lock");
    document.body.classList.add("ps-sheet-lock");
    document.body.style.position = "fixed";
    document.body.style.top = -lockY + "px";
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
    setInert(d);
    d.body.scrollTop = 0;
    update();
    d.close.focus({ preventScroll: true });
  }

  function closeSheet(restoreFocus = true) {
    if (!active) return;
    const d = active;
    active = null;
    d.el.classList.remove("ps-sheet-open", "ps-sheet-dragging");
    d.el.style.transform = "";
    d.el.removeAttribute("role");
    d.el.removeAttribute("aria-modal");
    d.el.removeAttribute("tabindex");
    if (d.originalLabel) d.el.setAttribute("aria-labelledby", d.originalLabel);
    else d.el.removeAttribute("aria-labelledby");
    d.opener.setAttribute("aria-expanded", "false");
    backdrop.hidden = true;
    for (const el of inertEls) el.inert = false;
    inertEls = [];
    root.classList.remove("ps-sheet-lock");
    document.body.classList.remove("ps-sheet-lock");
    if (previousBodyStyle) document.body.setAttribute("style", previousBodyStyle);
    else document.body.removeAttribute("style");
    window.scrollTo({ top: lockY, left: 0, behavior: "instant" });
    if (restoreFocus) {
      const target = returnFocus && returnFocus.isConnected && returnFocus.getClientRects().length ? returnFocus :
        (getState().items.length ? d.opener : $("pickBtn"));
      if (target) target.focus({ preventScroll: true });
    }
    returnFocus = null;
  }

  for (const d of defs) d.originalLabel = d.el.getAttribute("aria-labelledby");

  let backdropDown = false;
  backdrop.addEventListener("pointerdown", () => { backdropDown = true; });
  backdrop.addEventListener("click", () => {
    if (backdropDown) closeSheet();
    backdropDown = false;
  });

  document.addEventListener("keydown", (e) => {
    if (!active) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      closeSheet();
      return;
    }
    if (e.key === "Tab") {
      const list = focusable(active.el);
      if (!list.length) { e.preventDefault(); active.el.focus(); return; }
      const first = list[0], last = list[list.length - 1];
      if (!active.el.contains(document.activeElement)) {
        e.preventDefault(); first.focus();
      } else if (e.shiftKey && (document.activeElement === first || document.activeElement === active.el)) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    }
  });
  document.addEventListener("focusin", (e) => {
    if (active && !active.el.contains(e.target)) active.close.focus({ preventScroll: true });
  });
  // Prevent touch scrolling of the page behind an open sheet.
  backdrop.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });

  let exporting = false;
  async function download(id) {
    if (exporting || !getState().items.length) return;
    exporting = true;
    $("mobileDownloadOne").disabled = true;
    $("mobileDownloadAll").disabled = true;
    try {
      await getState().download(id);
    } finally {
      exporting = false;
      $("mobileDownloadOne").disabled = false;
      $("mobileDownloadAll").disabled = false;
      update();
    }
  }
  $("mobileDownloadOne").addEventListener("click", () => download("one"));
  $("mobileDownloadAll").addEventListener("click", () => download("all"));
  $("mobileExportStatus").addEventListener("click", (e) => openSheet("output", e.currentTarget));
  new MutationObserver(() => updateExport()).observe($("exportStatus"), { childList: true, characterData: true, subtree: true });

  let lastExportText = "";
  let exportTimer = null;
  let toastExpired = false;
  function updateExport() {
    const text = $("exportStatus").textContent.trim();
    const el = $("mobileExportStatus");
    if (text !== lastExportText) {
      lastExportText = text;
      toastExpired = false;
      clearTimeout(exportTimer);
      if (text.startsWith("Saved")) exportTimer = setTimeout(() => { toastExpired = true; updateExport(); }, 6000);
    }
    el.hidden = !text || (toastExpired && !$("resultsList").querySelectorAll("li.warn").length);
    if (!text) { el.textContent = ""; return; }
    const warnings = $("resultsList").querySelectorAll("li.warn").length;
    const saved = text.startsWith("Saved");
    el.textContent = saved ? (warnings ? "⚠ " + text + " Check details" : "✓ " + text + " 0 metadata · Details") :
      text;
    el.classList.toggle("warn", !!warnings || text.startsWith("Sorry"));
  }

  function update() {
    const { items, it, settings } = getState();
    const mobile = mq.matches;
    root.classList.toggle("ps-mobile", mobile);
    root.classList.toggle("ps-has-photos", items.length > 0);
    bar.hidden = !mobile || !items.length;
    presetSelect.value = settings.preset;
    $("mobileDownloadAll").textContent = items.length > 1 ? "↓ Download all (" + items.length + ") ZIP" : "↓ Download ZIP";
    if (!items.length && active) closeSheet(false);
    if (it) {
      const others = items.filter(x => x !== it && x.meta.gps).length;
      if (it.meta.gps) {
        gps.hidden = false;
        gps.innerHTML = '<span aria-hidden="true">⚠</span><span>GPS location found' + (others ? " (+" + others + " other photo" + (others === 1 ? "" : "s") + ")" : "") + '</span><span class="ps-mobile-gps-link">View report ›</span>';
      } else if (others) {
        gps.hidden = false;
        gps.innerHTML = '<span aria-hidden="true">⚠</span><span>GPS in ' + others + " other photo" + (others === 1 ? "" : "s") + '</span><span class="ps-mobile-gps-link">View report ›</span>';
      } else {
        gps.hidden = true;
      }
    } else gps.hidden = true;
    updateExport();
  }

  let initialized = false;
  function applyLayout() {
    const mobile = mq.matches;
    if (active && !mobile) closeSheet(false);
    if (!initialized || mobile !== root.classList.contains("ps-mobile")) {
      if (mobile) {
        $("stage").appendChild(dims);
        $("mobileHow").appendChild(note);
        info.querySelector(".ps-accordion").after(faq);
        desktopFaq.hidden = true;
        info.querySelectorAll("details").forEach(x => { x.open = false; });
      } else {
        dimsMark.after(dims);
        noteMark.after(note);
        desktopFaq.appendChild(faq);
        desktopFaq.hidden = false;
      }
    }
    initialized = true;
    update();
    renderStage();
  }
  mq.addEventListener("change", applyLayout);
  applyLayout();
  return { update };
}
