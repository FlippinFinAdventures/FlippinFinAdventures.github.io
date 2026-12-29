// Compact mobile layout for the Safe-Zone Previewer. Reuses the desktop controls and state.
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

export function initMobile(api) {
  const mq = window.matchMedia("(max-width: 760px)");
  const root = document.documentElement;

  const defs = [
    { key: "guides", label: "Guides", title: "Guides & overlays", el: $("guidesPanel"), done: "View preview" },
    { key: "text", label: "Text check", title: "Text-box check", el: $("textPanel"), done: "View preview" },
    { key: "export", label: "Export", title: "Export", el: $("exportPanel"), done: "Done" },
  ];

  const backdrop = make("div", { class: "ps-m ps-backdrop", id: "mobileBackdrop", hidden: "" });
  const bar = make("nav", { class: "ps-m ps-mobile-bar", id: "mobileBar", "aria-label": "Preview tools" },
    '<button type="button" class="ps-mobile-status" id="mobileCheckStatus" hidden></button>' +
    '<div class="ps-mobile-tabs">' +
      defs.map(d => '<button type="button" class="ps-mobile-tab" data-open-sheet="' + d.key + '" aria-haspopup="dialog" aria-expanded="false">' + d.label + '</button>').join("") +
    '</div>' +
    '<div class="ps-mobile-downloads">' +
      '<button type="button" class="ps-btn ps-btn-accent" id="mobileSnapshot">↓ Snapshot PNG</button>' +
      '<button type="button" class="ps-btn ps-btn-primary" id="mobileGuide">↓ Guide PNG</button>' +
    '</div>');
  document.body.append(backdrop, bar);
  $("mobileSnapshot").addEventListener("click", api.snapshot);
  $("mobileGuide").addEventListener("click", api.guide);
  $("mobileCheckStatus").addEventListener("click", () => openSheet("text", $("mobileCheckStatus")));

  const note = document.querySelector(".ps-note");
  const noteMark = placeholderBefore(note);
  const info = make("div", { class: "ps-m ps-mobile-info", id: "mobileInfo" },
    '<details class="ps-accordion"><summary>How the safe zones work</summary><div class="ps-accordion-body" id="mobileHow"></div></details>' +
    '<details class="ps-accordion" id="mobileFaq"><summary>Frequently asked questions</summary>' +
      '<div class="ps-accordion-body ps-faq">' +
        '<h3>Do my videos or images get uploaded?</h3>' +
        '<div class="ps-faq-privacy" id="faqPrivacy"></div>' +
        '<h3>Which files can I use?</h3>' +
        '<p>Vertical videos (MP4, MOV, or WebM that your browser can play) and images (JPG, PNG, or WebP). For thumbnails, use a 16:9 image.</p>' +
        '<h3>Are the safe zones official?</h3>' +
        '<p>No. This is an unofficial guide built from published platform guidance and widely cited measurements on a 1080 × 1920 frame. Platform layouts vary by device and change over time, so check your post in the app before publishing.</p>' +
        '<h3>What is the universal safe zone?</h3>' +
        '<p>The area that stays clear on YouTube Shorts, TikTok, Instagram Reels, and Stories, so one edit can be posted everywhere.</p>' +
        '<h3>How do I use the transparent guide?</h3>' +
        '<p>Download the guide PNG and place it on the top track of your editor, such as CapCut. Hide or delete it before you export.</p>' +
      '</div>' +
    '</details>' +
    '<details class="ps-accordion"><summary>Tips for safe text placement</summary>' +
      '<div class="ps-accordion-body ps-faq">' +
        '<p>Keep titles, captions, faces, and logos inside the dashed safe area.</p>' +
        '<p>Burned-in captions usually sit too low. Move them up above the bottom caption area.</p>' +
        '<p>Draw a text box over each piece of text and fix any box outlined in red.</p>' +
      '</div>' +
    '</details>' +
    '<details class="ps-accordion"><summary>About &amp; credits</summary>' +
      '<div class="ps-accordion-body ps-faq">' +
        '<p id="mobileAbout"></p>' +
        '<p><a href="./CREDITS.md">Credits &amp; sources →</a></p>' +
      '</div>' +
    '</details>');
  document.querySelector(".ps-main .wrap").appendChild(info);
  $("mobileAbout").textContent = document.querySelector(".ps-sub").textContent;

  const faqPrivacy = $("faqPrivacy");
  for (const child of $("privacyDetails").children) faqPrivacy.appendChild(child.cloneNode(true));
  faqPrivacy.querySelector("p").prepend("No. ");
  const clearClone = faqPrivacy.querySelector(".ps-trust-clear");
  if (clearClone) clearClone.remove();
  const faq = $("mobileFaq");
  const desktopFaq = make("div", { class: "ps-desktop-faq", id: "desktopFaq" });
  desktopFaq.appendChild(faq);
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
    const head = make("div", { class: "ps-m ps-sheet-head" },
      '<div class="ps-sheet-grip" aria-hidden="true"><span></span></div>' +
      '<div class="ps-sheet-titlebar">' +
        '<h2 id="sheet-' + d.key + '-title">' + d.title + '</h2>' +
        '<button type="button" class="ps-sheet-close" aria-label="Close ' + d.title + '">Close <span aria-hidden="true">✕</span></button>' +
      '</div>');
    const body = make("div", { class: "ps-sheet-body" });
    while (d.el.firstChild) body.appendChild(d.el.firstChild);
    d.el.append(head, body);
    d.body = body;
    const done = make("button", { type: "button", class: "ps-m ps-btn ps-btn-primary ps-sheet-done" }, d.done);
    body.appendChild(done);
    const opener = bar.querySelector('[data-open-sheet="' + d.key + '"]');
    d.opener = opener;
    d.el.id = "sheet-" + d.key;
    opener.setAttribute("aria-controls", d.el.id);
    opener.addEventListener("click", () => openSheet(d.key, opener));
    d.close = head.querySelector("button");
    d.close.addEventListener("click", () => closeSheet());
    done.addEventListener("click", () => closeSheet());

    let drag = null;
    head.addEventListener("pointerdown", (e) => {
      if (active !== d || !e.isPrimary || e.button !== 0 || e.target.closest("button")) return;
      drag = { id: e.pointerId, y: e.clientY, dy: 0, time: performance.now() };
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

    let touch = null;
    body.addEventListener("touchstart", (e) => {
      touch = null;
      if (active !== d || e.touches.length !== 1 || body.scrollTop > 0) return;
      if (e.target.closest("input, select, textarea, canvas")) return;
      touch = { x: e.touches[0].clientX, y: e.touches[0].clientY, dy: 0 };
    }, { passive: true });
    body.addEventListener("touchmove", (e) => {
      if (!touch) return;
      if (e.touches.length !== 1) { touch = null; reset(); return; }
      const dy = e.touches[0].clientY - touch.y;
      const dx = Math.abs(e.touches[0].clientX - touch.x);
      if (body.scrollTop > 0 || dy < 0 || (dx > 12 && dx > dy)) { touch = null; reset(); return; }
      if (dy > 8) {
        touch.dy = dy;
        d.el.classList.add("ps-sheet-dragging");
        d.el.style.transform = "translateY(" + dy + "px)";
        if (e.cancelable) e.preventDefault();
      }
    }, { passive: false });
    function reset() { d.el.classList.remove("ps-sheet-dragging"); d.el.style.transform = ""; }
    body.addEventListener("touchend", () => { const dismiss = touch && touch.dy > 90; touch = null; reset(); if (dismiss) closeSheet(); }, { passive: true });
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
    if (!mq.matches) return;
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
    d.el.removeAttribute("aria-labelledby");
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
      const target = returnFocus && returnFocus.isConnected && returnFocus.getClientRects().length ? returnFocus : d.opener;
      if (target) target.focus({ preventScroll: true });
    }
    returnFocus = null;
    api.updateAll();
  }

  let backdropDown = false;
  backdrop.addEventListener("pointerdown", () => { backdropDown = true; });
  backdrop.addEventListener("click", () => { if (backdropDown) closeSheet(); backdropDown = false; });
  backdrop.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });

  document.addEventListener("keydown", (e) => {
    if (!active) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeSheet(); return; }
    if (e.key === "Tab") {
      const list = focusable(active.el);
      if (!list.length) { e.preventDefault(); active.el.focus(); return; }
      const first = list[0], last = list[list.length - 1];
      if (!active.el.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && (document.activeElement === first || document.activeElement === active.el)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  document.addEventListener("focusin", (e) => {
    if (active && !active.el.contains(e.target)) active.close.focus({ preventScroll: true });
  });

  function update() {
    const mobile = mq.matches;
    root.classList.toggle("ps-mobile", mobile);
    const boxes = api.state.boxes;
    const st = $("mobileCheckStatus");
    if (mobile && boxes.length) {
      const bad = boxes.filter(b => window.__safezone && window.__safezone.boxHits(b).length).length;
      st.hidden = false;
      st.classList.toggle("warn", bad > 0);
      st.textContent = bad ? "⚠ " + bad + " text box" + (bad === 1 ? "" : "es") + " covered · tap for details" : "✓ Text boxes clear of overlays · details";
    } else st.hidden = true;
  }

  let initialized = false;
  function applyLayout() {
    const mobile = mq.matches;
    if (active && !mobile) closeSheet(false);
    if (!initialized || mobile !== root.classList.contains("ps-mobile")) {
      if (mobile) {
        $("mobileHow").appendChild(note);
        info.querySelector(".ps-accordion").after(faq);
        desktopFaq.hidden = true;
        info.querySelectorAll("details").forEach(x => { x.open = false; });
      } else {
        noteMark.after(note);
        desktopFaq.appendChild(faq);
        desktopFaq.hidden = false;
      }
    }
    initialized = true;
    root.classList.toggle("ps-mobile", mobile);
    api.updateAll();
  }
  mq.addEventListener("change", applyLayout);
  applyLayout();
  return { update, openSheet, closeSheet };
}
