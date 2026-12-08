/* ==========================================================================
   PORTFOLIO INTERACTIVITY — MORPH DECK, SHARVARI SHELF & RITAM CASE STUDIES
   ========================================================================== */

(function () {
  "use strict";

  const EMAIL = "daipayanghosal@outlook.com";
  const STAGE_ORDER = ["hero", "shelf", "work"];
  const REDUCED_MOTION =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Toast Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("status-toast");
  let toastTimer = null;

  function showToast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     2. Intelligent PowerPoint-Style Morph Stage Navigation
     ------------------------------------------------------------------------ */
  const stageEls = {};
  STAGE_ORDER.forEach(function (name) {
    stageEls[name] = document.getElementById("stage-" + name);
  });

  const stageNavBtns = Array.prototype.slice.call(
    document.querySelectorAll("[data-goto-stage]")
  );
  let activeStage = "hero";
  let isMorphing = false;
  let lastWheelMorphAt = 0;

  function updateStageNavStates(name) {
    stageNavBtns.forEach(function (btn) {
      if (btn.classList.contains("dock-stage-btn") || btn.classList.contains("stage-pill-btn")) {
        btn.classList.toggle("is-active", btn.getAttribute("data-goto-stage") === name);
      }
    });
  }

  function applyStageDom(targetName) {
    STAGE_ORDER.forEach(function (name) {
      const el = stageEls[name];
      if (!el) return;
      const isTarget = name === targetName;
      el.hidden = !isTarget;
      el.classList.remove("is-morph-entering");
      if (isTarget) {
        void el.offsetWidth;
        el.classList.add("is-morph-entering");
      }
    });
    activeStage = targetName;
    updateStageNavStates(targetName);
    window.scrollTo({ top: 0, behavior: "instant" });
    if (targetName === "shelf") {
      updateShelfScale();
    }
  }

  function transitionToStage(targetName) {
    if (!stageEls[targetName] || targetName === activeStage || isMorphing) return;

    const fromIdx = STAGE_ORDER.indexOf(activeStage);
    const toIdx = STAGE_ORDER.indexOf(targetName);
    document.documentElement.setAttribute(
      "data-morph-dir",
      toIdx >= fromIdx ? "forward" : "backward"
    );

    if (document.startViewTransition && !REDUCED_MOTION) {
      isMorphing = true;
      const vt = document.startViewTransition(function () {
        applyStageDom(targetName);
      });
      vt.finished.finally(function () {
        isMorphing = false;
      });
      return;
    }

    applyStageDom(targetName);
  }

  stageNavBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      transitionToStage(btn.getAttribute("data-goto-stage"));
    });
  });

  /* ------------------------------------------------------------------------
     3. Draggable Split Resizer (Hero Stage)
     ------------------------------------------------------------------------ */
  const resizer = document.getElementById("split-resizer");
  const splitGrid = document.getElementById("hero-split-grid");

  if (resizer && splitGrid) {
    let dragging = false;

    function updateSplit(clientX) {
      const rect = splitGrid.getBoundingClientRect();
      const rawPx = clientX - rect.left;
      const clampedPx = Math.max(290, Math.min(500, rawPx));
      document.documentElement.style.setProperty("--chat-col-width", clampedPx + "px");
    }

    resizer.addEventListener("pointerdown", function (e) {
      dragging = true;
      resizer.classList.add("is-dragging");
      if (resizer.setPointerCapture) resizer.setPointerCapture(e.pointerId);
    });

    resizer.addEventListener("pointermove", function (e) {
      if (dragging) updateSplit(e.clientX);
    });

    function endSplitDrag() {
      if (!dragging) return;
      dragging = false;
      resizer.classList.remove("is-dragging");
    }

    resizer.addEventListener("pointerup", endSplitDrag);
    resizer.addEventListener("pointercancel", endSplitDrag);
    resizer.addEventListener("dblclick", function () {
      document.documentElement.style.setProperty("--chat-col-width", "38%");
      showToast("Split ratio reset");
    });

    resizer.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const chatPanel = document.getElementById("chat-panel");
      if (!chatPanel) return;
      const current = chatPanel.getBoundingClientRect().width;
      const next = Math.max(290, Math.min(500, current + (e.key === "ArrowRight" ? 24 : -24)));
      document.documentElement.style.setProperty("--chat-col-width", next + "px");
    });
  }

  /* ------------------------------------------------------------------------
     4. Inline Sticker Bounce Press
     ------------------------------------------------------------------------ */
  Array.prototype.slice
    .call(document.querySelectorAll(".inline-logo-sticker"))
    .forEach(function (sticker) {
      sticker.addEventListener("click", function () {
        sticker.classList.remove("is-pressed");
        void sticker.offsetWidth;
        sticker.classList.add("is-pressed");
      });
    });

  /* ------------------------------------------------------------------------
     5. WhatsApp Chat Stream, Emoji Reactions, Copy Email & Prompt Morphs
     ------------------------------------------------------------------------ */
  const chatStream = document.getElementById("chat-stream");
  const copyEmailBtn = document.getElementById("btn-chat-copy-email");
  const reactBtn = document.getElementById("btn-chat-react");
  const chatPicker = document.getElementById("chat-picker");
  const firstOutBubble = document.getElementById("first-out-bubble");
  const composerForm = document.getElementById("chat-composer");
  const composerInput = document.getElementById("chat-input");
  const promptChips = Array.prototype.slice.call(
    document.querySelectorAll(".chat-prompt-chip[data-prompt]")
  );

  function copyEmail(triggerEl) {
    function markCopied() {
      showToast("Copied " + EMAIL);
      if (triggerEl) {
        triggerEl.classList.add("is-copied");
        const label = triggerEl.querySelector("[data-copy-label]");
        if (label) {
          label.textContent = "Copied email";
          window.setTimeout(function () {
            triggerEl.classList.remove("is-copied");
            label.textContent = "Copy email";
          }, 2200);
        }
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(EMAIL).then(markCopied).catch(function () {
        showToast("Email: " + EMAIL);
      });
    } else {
      showToast("Email: " + EMAIL);
    }
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", function () {
      copyEmail(copyEmailBtn);
    });
  }

  if (reactBtn && chatPicker && firstOutBubble) {
    reactBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      chatPicker.classList.toggle("is-open");
    });

    chatPicker.querySelectorAll(".picker-emoji-btn").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        const emoji = btn.textContent.trim();
        let badge = firstOutBubble.querySelector(".bubble-reaction-badge");
        if (!badge) {
          badge = document.createElement("button");
          badge.type = "button";
          badge.className = "bubble-reaction-badge";
          badge.title = "Remove reaction";
          badge.addEventListener("click", function () {
            if (badge.parentNode) badge.parentNode.removeChild(badge);
          });
          firstOutBubble.appendChild(badge);
        }
        badge.textContent = emoji;
        chatPicker.classList.remove("is-open");
      });
    });

    document.addEventListener("click", function () {
      chatPicker.classList.remove("is-open");
    });
  }

  function nowHHMM() {
    const d = new Date();
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }

  function scrollChatBottom() {
    if (chatStream) chatStream.scrollTop = chatStream.scrollHeight;
  }

  function appendChatBubble(side, text) {
    if (!chatStream) return null;
    const row = document.createElement("div");
    row.className = "chat-row " + (side === "out" ? "is-out" : "is-in");
    const bubble = document.createElement("div");
    bubble.className = "chat-bubble";
    const span = document.createElement("span");
    span.textContent = text;
    bubble.appendChild(span);

    const meta = document.createElement("span");
    meta.className = "chat-bubble-meta";
    meta.textContent = nowHHMM();
    if (side === "out") {
      const tick = document.createElement("span");
      tick.className = "chat-ticks";
      tick.setAttribute("aria-hidden", "true");
      tick.innerHTML =
        '<svg width="14" height="10" viewBox="0 0 16 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 5.5 4.5 9 10.5 2"></polyline><polyline points="6 5.5 9.5 9 15 2"></polyline></svg>';
      meta.appendChild(tick);
    }

    bubble.appendChild(meta);
    row.appendChild(bubble);
    chatStream.appendChild(row);
    scrollChatBottom();
    return row;
  }

  function appendTypingThenReply(replies) {
    if (!chatStream) return;
    const typingRow = document.createElement("div");
    typingRow.className = "chat-row is-in";
    typingRow.innerHTML =
      '<div class="chat-bubble bubble--typing" aria-label="typing"><span></span><span></span><span></span></div>';
    chatStream.appendChild(typingRow);
    scrollChatBottom();

    window.setTimeout(function () {
      if (typingRow.parentNode) typingRow.parentNode.removeChild(typingRow);
      replies.forEach(function (msg, idx) {
        window.setTimeout(function () {
          appendChatBubble("in", msg);
        }, idx * 240);
      });
    }, 400);
  }

  const promptResponses = {
    about: [
      "ghatal -> midnapore (BCA 81.75%, Midnapore College) -> kolkata (Wipro since Jun 2022).",
      "started with broken PCs, Linux & POGO, ended up wiring Saviynt EIC, Okta JML & LLM guardrails."
    ],
    timeline: [
      "2003–2019 Ghatal -> 2019–2022 Midnapore (BCA + 4 Springer papers) -> Jun 2022–Present Kolkata (Wipro AppSec -> IAM Architect)."
    ],
    joke: [
      "i play guitar because apparently arguing with people wasn't enough noise.",
      "also: my life is encrypted. even i don't know what's going on."
    ],
    kahon: [
      "@kahonstory is my storytelling sanctuary — 280+ Bengali audio stories, 39 playlists, and 540+ archive hours at kahonstory.com."
    ],
    cert: [
      "Saviynt IGA L200 Architect + L100, Qualys VMDR, EC-Council CEH v12, Azure SC-200 in progress + 4 Springer/conference papers."
    ]
  };

  let aboutIndex = 0;

  promptChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      const key = chip.getAttribute("data-prompt");
      appendChatBubble("out", chip.textContent.trim());

      if (key === "memes") {
        appendTypingThenReply(["morphing onto the photos & meme poster shelf!"]);
        window.setTimeout(function () {
          transitionToStage("shelf");
        }, 280);
        return;
      }

      if (key === "work") {
        appendTypingThenReply(["morphing into featured projects & systems!"]);
        window.setTimeout(function () {
          transitionToStage("work");
        }, 280);
        return;
      }

      if (key === "about") {
        const picked = promptResponses.about[aboutIndex % promptResponses.about.length];
        aboutIndex += 1;
        appendTypingThenReply([picked]);
        return;
      }

      appendTypingThenReply(promptResponses[key] || ["use the dock below to morph between stages!"]);
    });
  });

  if (composerForm && composerInput) {
    composerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const text = composerInput.value.trim();
      if (!text) {
        composerInput.focus();
        showToast("Type a quick message, or click Copy email above");
        return;
      }
      appendChatBubble("out", text);
      composerInput.value = "";
      appendTypingThenReply([
        "opening your email client addressed to " + EMAIL + " with that message!"
      ]);
      window.location.href =
        "mailto:" +
        EMAIL +
        "?subject=" +
        encodeURIComponent("Hey Daipayan — saw your portfolio") +
        "&body=" +
        encodeURIComponent(text);
    });
  }

  /* ------------------------------------------------------------------------
     6. Grabbable / Momentum Yellow Marquee Ticker
     ------------------------------------------------------------------------ */
  const marqueeViewport = document.getElementById("marquee-viewport");
  const marqueeTrack = document.getElementById("marquee-track");

  if (marqueeViewport && marqueeTrack) {
    let tx = 0;
    let tvx = -46;
    let loopW = marqueeTrack.scrollWidth / 2 || 800;
    let grabbing = false;
    let lastMx = 0;
    let lastMt = performance.now();

    function measureLoop() {
      if (marqueeTrack.scrollWidth > 0) loopW = marqueeTrack.scrollWidth / 2;
    }

    if (window.ResizeObserver) new ResizeObserver(measureLoop).observe(marqueeTrack);
    window.addEventListener("load", measureLoop);

    marqueeViewport.addEventListener("pointerdown", function (e) {
      grabbing = true;
      lastMx = e.clientX;
      lastMt = performance.now();
      if (marqueeViewport.setPointerCapture) marqueeViewport.setPointerCapture(e.pointerId);
    });

    marqueeViewport.addEventListener("pointermove", function (e) {
      if (!grabbing) return;
      const now = performance.now();
      const dt = Math.max(0.008, (now - lastMt) / 1000);
      const dx = e.clientX - lastMx;
      tx += dx;
      tvx = Math.max(-900, Math.min(900, dx / dt));
      lastMx = e.clientX;
      lastMt = now;
    });

    function endMarqueeGrab() {
      grabbing = false;
    }
    marqueeViewport.addEventListener("pointerup", endMarqueeGrab);
    marqueeViewport.addEventListener("pointercancel", endMarqueeGrab);

    let lastFrame = performance.now();
    function tickTicker(now) {
      const dt = Math.min(0.05, Math.max(0.004, (now - lastFrame) / 1000));
      lastFrame = now;
      if (!REDUCED_MOTION) {
        if (!grabbing) {
          tx += tvx * dt;
          tvx += (-46 - tvx) * Math.min(1, dt * 3.2);
        }
        if (loopW > 0) {
          while (tx <= -loopW) tx += loopW;
          while (tx > 0) tx -= loopW;
        }
        marqueeTrack.style.transform = "translate3d(" + tx.toFixed(1) + "px, 0, 0)";
      }
      window.requestAnimationFrame(tickTicker);
    }
    window.requestAnimationFrame(tickTicker);
  }

  /* ------------------------------------------------------------------------
     7. Stage 1: Sharvari-Style Photos & Memes Poster Shelf Engine
     ------------------------------------------------------------------------ */
  const PERSONAL_PHOTOS = [
    {
      id: "photo-slytherin",
      kind: "photo",
      category: "photos",
      category_label: "ig · slytherin",
      title: "slytherin sparkler night · tuesday spell",
      why: "did anyone order a green spell on a random tuesday night? still waiting for my owls from hogwarts.",
      local_src: "assets/ig-slytherin.webp",
      platform: "@awjana.uronto.bostu",
      creator: "daipayan",
      era: "night skyline",
      source_url: "https://www.instagram.com/awjana.uronto.bostu/"
    },
    {
      id: "photo-puja",
      kind: "photo",
      category: "photos",
      category_label: "ig · kolkata pujo",
      title: "ghatal -> midnapore -> kolkata pujo",
      why: "twenty thousand steps powered purely by pandal hopping, fuchka, and camera flashes.",
      local_src: "assets/ig-puja.webp",
      platform: "@awjana.uronto.bostu",
      creator: "daipayan",
      era: "october",
      source_url: "https://www.instagram.com/awjana.uronto.bostu/"
    },
    {
      id: "photo-monochrome",
      kind: "photo",
      category: "photos",
      category_label: "ig · monochrome",
      title: "slow sundays & traditional panjabi",
      why: "uttarpara · captured in monochrome between old bengali playlists and zero alarm clocks.",
      local_src: "assets/ig-monochrome.webp",
      platform: "@awjana.uronto.bostu",
      creator: "daipayan",
      era: "sunday archive",
      source_url: "https://www.instagram.com/awjana.uronto.bostu/"
    },
    {
      id: "photo-feast",
      kind: "photo",
      category: "photos",
      category_label: "ig · ghatal crew",
      title: "flower garlands & full ghatal tables",
      why: "zero diet plans survived this reunion dinner in ghatal. nobody left hungry.",
      local_src: "assets/ig-feast.webp",
      platform: "@awjana.uronto.bostu",
      creator: "daipayan",
      era: "ghatal",
      source_url: "https://www.instagram.com/awjana.uronto.bostu/"
    },
    {
      id: "photo-hills",
      kind: "photo",
      category: "photos",
      category_label: "north bengal hills",
      title: "altitude therapy · north bengal tea slopes",
      why: "temporarily escaped spreadsheets, SLAs & 90-day notice period lore above the clouds.",
      local_src: "assets/play-hills.webp",
      platform: "personal camera",
      creator: "daipayan",
      era: "may 2025",
      source_url: "https://www.instagram.com/awjana.uronto.bostu/"
    },
    {
      id: "photo-childhood",
      kind: "photo",
      category: "photos",
      category_label: "childhood lore",
      title: "pogo m.a.d, oswald, S.P.D. & evening football",
      why: "2009 starter pack: cartoons till noon, broken desktop cases, origami, and football till streetlights came on.",
      local_src: "assets/play-childhood.webp",
      platform: "memory archive",
      creator: "daipayan",
      era: "2003–2019",
      source_url: "https://www.instagram.com/awjana.uronto.bostu/"
    },
    {
      id: "photo-guitar",
      kind: "photo",
      category: "photos",
      category_label: "six strings",
      title: "i play guitar because arguing wasn't enough noise",
      why: "95% acoustic noodling, 5% trying to shake a dropped guitar pick back out of the sound hole.",
      local_src: "assets/play-guitar.webp",
      platform: "off-duty",
      creator: "daipayan",
      era: "midnapore -> kolkata",
      source_url: "https://www.instagram.com/awjana.uronto.bostu/"
    }
  ];

  const GRAPHIC_POSTERS = [
    {
      id: "poster-paywall",
      kind: "typographic-paywall",
      category: "posters",
      category_label: "poster · 402 future",
      headline: "i have a bright future.\nunfortunately, it's behind a paywall.",
      title: "Future Behind a Paywall (Admit One)",
      why: "Tried promo code CHAI_PLZ, still asking for two plates of fuchka to unlock.",
      local_src: "assets/play-guitar.webp",
      platform: "zine print",
      era: "2026"
    },
    {
      id: "poster-encrypted",
      kind: "typographic-encrypted",
      category: "posters",
      category_label: "poster · 02:14 am",
      headline: "my life is encrypted.\neven i don't know what's going on.",
      title: "My Life Is Encrypted (Note to Self)",
      why: "Step 1: make chai. Step 2: survive purely on vibes, plot twists, and midnight music.",
      local_src: "assets/ig-slytherin.webp",
      platform: "zine print",
      era: "nocturnal"
    },
    {
      id: "poster-creator",
      kind: "creator-trigger",
      category: "posters",
      category_label: "about & timeline",
      title: "Ghatal -> Midnapore -> Kolkata (Life Timeline & Fandom)",
      why: "Tap to inspect the 4-chapter life timeline plus Barça, Mercedes F1, Slytherin, S.P.D. & Proud Bong rituals.",
      local_src: "assets/profile-card.webp",
      platform: "creator zine",
      era: "2003–Present"
    }
  ];

  const VERIFIED_MEMES = Array.isArray(window.PORTFOLIO_MEMES) ? window.PORTFOLIO_MEMES : [];
  const ALL_SHELF_ITEMS = PERSONAL_PHOTOS.concat(GRAPHIC_POSTERS, VERIFIED_MEMES);

  const FRAME_CLASSES = [
    "frame-taped",
    "frame-pin",
    "frame-macwin",
    "frame-bleed",
    "frame-wavy"
  ];

  /* Exact collision-free bay slots matching Sharvari's multi-height staggered shelf aesthetic */
  const BAY_SLOTS_STANDARD = [
    { left: 26, top: 14, width: 244, z: 7, maxJit: 8 },
    { left: 320, top: 24, width: 256, z: 9, maxJit: 8 },
    { left: 626, top: 12, width: 248, z: 6, maxJit: 8 },
    { left: 86, top: 278, width: 236, z: 3, maxJit: 6 },
    { left: 422, top: 286, width: 246, z: 2, maxJit: 6 },
    { left: 742, top: 274, width: 236, z: 4, maxJit: 6 }
  ];

  /* Bay 0 reserves right side x:772..1085 for the tall About & Timeline Creator card */
  const BAY_SLOTS_INTRO = [
    { left: 18, top: 14, width: 230, z: 7, maxJit: 8 },
    { left: 278, top: 24, width: 240, z: 8, maxJit: 8 },
    { left: 544, top: 12, width: 204, z: 6, maxJit: 8 },
    { left: 270, top: 282, width: 232, z: 3, maxJit: 6 },
    { left: 522, top: 288, width: 220, z: 2, maxJit: 6 }
  ];

  /* Last Bay keeps right corner clear at x >= 880 for the Striped Desk Lamp dark-mode toggle */
  const BAY_SLOTS_LAMP = [
    { left: 24, top: 14, width: 242, z: 7, maxJit: 8 },
    { left: 312, top: 24, width: 254, z: 8, maxJit: 8 },
    { left: 604, top: 12, width: 240, z: 6, maxJit: 8 },
    { left: 48, top: 280, width: 236, z: 3, maxJit: 6 },
    { left: 332, top: 286, width: 244, z: 2, maxJit: 6 },
    { left: 602, top: 278, width: 224, z: 4, maxJit: 6 }
  ];

  const shelfStageEl = document.getElementById("stage-shelf");
  const shelfDatetimeEl = document.getElementById("shelf-datetime");
  const shelfFilterPills = Array.prototype.slice.call(
    document.querySelectorAll(".shelf-filter-pill[data-shelf-cat]")
  );
  const shelfViewport = document.getElementById("shelf-viewport");
  const shelfBaysRow = document.getElementById("shelf-bays-row");
  const shelfCountHint = document.getElementById("shelf-count-hint");
  const btnShuffleShelf = document.getElementById("btn-shuffle-shelf");
  const btnToggleLamp = document.getElementById("btn-toggle-lamp");
  const btnOpenCreatorZine = document.getElementById("btn-open-creator-zine");
  const btnPanLeft = document.getElementById("btn-pan-left");
  const btnPanRight = document.getElementById("btn-pan-right");

  let activeShelfFilter = "all";
  let currentShelfList = ALL_SHELF_ITEMS.slice();
  let randomSeedList = ALL_SHELF_ITEMS.slice();
  let shelfVisibleItems = ALL_SHELF_ITEMS.slice();

  function updateClock() {
    if (!shelfDatetimeEl) return;
    const now = new Date();
    const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
    const dateStr = now.getDate() + " " + months[now.getMonth()];
    const timeStr =
      String(now.getHours()).padStart(2, "0") +
      ":" +
      String(now.getMinutes()).padStart(2, "0") +
      ":" +
      String(now.getSeconds()).padStart(2, "0");
    shelfDatetimeEl.innerHTML = "<span>" + dateStr + "</span><br /><span>" + timeStr + "</span>";
  }
  updateClock();
  window.setInterval(updateClock, 1000);

  function updateShelfScale() {
    if (!shelfBaysRow || window.innerWidth <= 768) {
      if (shelfBaysRow) shelfBaysRow.style.transform = "";
      return;
    }
    const availH = Math.max(360, window.innerHeight - 245);
    const scale = Math.min(1, Math.max(0.56, availH / 605));
    shelfBaysRow.style.transform = "scale(" + scale.toFixed(3) + ")";
  }
  window.addEventListener("resize", updateShelfScale);

  function toggleLampMode() {
    if (!shelfStageEl) return;
    const next = !shelfStageEl.classList.contains("is-lamp-active");
    shelfStageEl.classList.toggle("is-lamp-active", next);
    if (btnToggleLamp) btnToggleLamp.textContent = next ? "lamp off" : "lamp mode";
    showToast(next ? "Desk lamp switched to dark studio mode" : "Bright gallery wall restored");
  }

  if (btnToggleLamp) btnToggleLamp.addEventListener("click", toggleLampMode);

  function getFilteredShelfItems(catKey, baseArr) {
    const src = baseArr || randomSeedList;
    if (catKey === "all") return src;
    if (catKey === "photos") return src.filter(function (x) { return x.kind === "photo"; });
    if (catKey === "posters") {
      return src.filter(function (x) {
        return x.kind === "typographic-paywall" || x.kind === "typographic-encrypted" || x.kind === "creator-trigger";
      });
    }
    if (catKey === "top10") return src.filter(function (x) { return x.is_top10; });
    if (catKey === "marriage_and_gaming") {
      return src.filter(function (x) {
        return x.category === "married_life_and_everyday_chaos" || x.category === "gaming_and_fandom";
      });
    }
    return src.filter(function (x) { return x.category === catKey; });
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function createPosterNode(item, slot, idxInShelf, bayIdx) {
    if (item.kind === "typographic-paywall" || item.kind === "typographic-encrypted") {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "shelf-poster frame-bleed";
      card.style.left = slot.left + "px";
      card.style.top = slot.top + "px";
      card.style.width = slot.width + "px";
      card.style.zIndex = String(slot.z);
      card.style.setProperty("--poster-rot", (((idxInShelf % 5) - 2) * 0.9).toFixed(1) + "deg");

      const inner = document.createElement("div");
      inner.className =
        "poster-surface shelf-typographic-poster " +
        (item.kind === "typographic-paywall" ? "is-paywall" : "is-encrypted");

      const tag = document.createElement("span");
      tag.className = "poster-cap-badge";
      tag.textContent = item.category_label;

      const h3 = document.createElement("p");
      h3.className = "shelf-typographic-headline";
      h3.textContent = item.headline;

      const tap = document.createElement("span");
      tap.style.fontFamily = "var(--font-mono)";
      tap.style.fontSize = "10px";
      tap.style.opacity = "0.78";
      tap.textContent = "tap to read";

      inner.appendChild(tag);
      inner.appendChild(h3);
      inner.appendChild(tap);
      card.appendChild(inner);
      card.addEventListener("click", function () {
        openPosterModal(item, card, idxInShelf);
      });
      return card;
    }

    const frameCls = FRAME_CLASSES[(idxInShelf + bayIdx) % FRAME_CLASSES.length];
    const card = document.createElement("button");
    card.type = "button";
    card.className = "shelf-poster " + frameCls;

    const maxJit = slot.maxJit || 6;
    const jitterY = ((idxInShelf * 17 + bayIdx * 11) % (maxJit * 2 + 1)) - maxJit;
    const jitterRot = (((idxInShelf * 7) % 9) - 4) * 0.5;
    card.style.left = slot.left + "px";
    card.style.top = Math.max(4, slot.top + jitterY) + "px";
    card.style.width = slot.width + "px";
    card.style.zIndex = String(slot.z);
    card.style.setProperty("--poster-rot", jitterRot.toFixed(2) + "deg");

    const surface = document.createElement("div");
    surface.className = "poster-surface";

    const img = document.createElement("img");
    img.src = item.local_src;
    img.alt = item.title;
    img.loading = bayIdx <= 1 ? "eager" : "lazy";
    surface.appendChild(img);

    const capBar = document.createElement("div");
    capBar.className = "poster-cap-bar";
    const tSpan = document.createElement("span");
    tSpan.className = "poster-cap-title";
    tSpan.textContent = item.title;
    const bSpan = document.createElement("span");
    bSpan.className = "poster-cap-badge";
    bSpan.textContent = item.score ? item.score + "/100" : item.category_label;
    capBar.appendChild(tSpan);
    capBar.appendChild(bSpan);

    surface.appendChild(capBar);
    card.appendChild(surface);

    card.addEventListener("click", function () {
      if (item.kind === "creator-trigger") {
        openCreatorZineModal(card);
        return;
      }
      openPosterModal(item, card, idxInShelf);
    });
    return card;
  }

  function appendProp(bay, src, cls, styleObj, altText, onClick) {
    const wrap = document.createElement(onClick ? "button" : "div");
    if (onClick) wrap.type = "button";
    wrap.className = "shelf-prop " + cls;
    Object.keys(styleObj).forEach(function (k) {
      wrap.style[k] = styleObj[k];
    });
    const img = document.createElement("img");
    img.src = src;
    img.alt = altText || "";
    wrap.appendChild(img);
    if (onClick) {
      const hint = document.createElement("span");
      hint.className = "shelf-prop-hint";
      hint.textContent = "click lamp";
      wrap.appendChild(hint);
      wrap.addEventListener("click", onClick);
    }
    bay.appendChild(wrap);
  }

  function createAboutShelfCard() {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "shelf-about-card";

    const img = document.createElement("img");
    img.src = "assets/profile-card.webp";
    img.alt = "Portrait of Daipayan Ghosal";
    img.className = "shelf-about-photo morph-portrait-anchor";

    const eyebrow = document.createElement("div");
    eyebrow.className = "shelf-about-eyebrow";
    eyebrow.textContent = "about the creator · scorpio · entj-a";

    const h3 = document.createElement("h3");
    h3.className = "shelf-about-title";
    h3.textContent = "ghatal -> midnapore -> kolkata";

    const p = document.createElement("p");
    p.className = "shelf-about-copy";
    p.textContent =
      "tap this card to open the 4-chapter life timeline, 2000s nostalgia, and off-duty fandom console.";

    const cta = document.createElement("span");
    cta.className = "shelf-about-cta";
    cta.textContent = "open timeline & fandom ->";

    card.appendChild(img);
    card.appendChild(eyebrow);
    card.appendChild(h3);
    card.appendChild(p);
    card.appendChild(cta);
    card.addEventListener("click", function () {
      openCreatorZineModal(card);
    });
    return card;
  }

  function renderShelfWall(catKey) {
    if (!shelfBaysRow) return;
    activeShelfFilter = catKey;
    shelfVisibleItems = getFilteredShelfItems(catKey);
    currentShelfList = shelfVisibleItems;

    shelfFilterPills.forEach(function (p) {
      p.classList.toggle("is-active", p.getAttribute("data-shelf-cat") === catKey);
    });
    if (shelfCountHint) {
      shelfCountHint.textContent = shelfVisibleItems.length + " / " + ALL_SHELF_ITEMS.length + " prints";
    }

    shelfBaysRow.innerHTML = "";
    const list = shelfVisibleItems;

    /* Chunk into collision-free bays matching Sharvari's rhythm */
    let cursor = 0;
    let bayIdx = 0;

    if (list.length === 0) return;

    while (cursor < list.length) {
      const remaining = list.length - cursor;
      const isFirst = bayIdx === 0;
      const isLast = isFirst
        ? remaining <= BAY_SLOTS_INTRO.length
        : remaining <= BAY_SLOTS_STANDARD.length;

      let slots = BAY_SLOTS_STANDARD;
      if (isFirst && isLast) slots = BAY_SLOTS_INTRO;
      else if (isFirst) slots = BAY_SLOTS_INTRO;
      else if (isLast) slots = BAY_SLOTS_LAMP;

      const bay = document.createElement("div");
      bay.className = "shelf-bay";

      const take = Math.min(slots.length, remaining);
      for (let i = 0; i < take; i += 1) {
        const globalIdx = cursor + i;
        bay.appendChild(createPosterNode(list[globalIdx], slots[i], globalIdx, bayIdx));
      }
      cursor += take;

      /* Tall About Card behind Bay 0 shelf */
      if (isFirst) {
        bay.appendChild(createAboutShelfCard());
      }

      /* Wooden plank at z = 50 (in front of leaning posters, behind props!) */
      const plankWrap = document.createElement("div");
      plankWrap.className = "shelf-plank-layer";
      const plankImg = document.createElement("img");
      plankImg.src = "assets/shelf/shelf-plank.svg";
      plankImg.alt = "";
      plankWrap.appendChild(plankImg);
      bay.appendChild(plankWrap);

      /* Foreground ink-outlined props */
      if (isFirst) {
        appendProp(bay, "assets/shelf/shelf-books.svg", "", { left: "16px", top: "366px", width: "126px" });
        appendProp(bay, "assets/shelf/shelf-plant.svg", "", { left: "152px", top: "242px", width: "112px" });
      } else if (bayIdx % 2 === 1) {
        appendProp(bay, "assets/shelf/shelf-guitar.svg", "", { left: "340px", top: "306px", width: "108px" });
        appendProp(bay, "assets/shelf/shelf-chai.svg", "", { left: "706px", top: "436px", width: "88px" });
      } else {
        appendProp(bay, "assets/shelf/shelf-plant.svg", "", { left: "14px", top: "252px", width: "102px" });
        appendProp(bay, "assets/shelf/shelf-chai.svg", "", { left: "706px", top: "436px", width: "88px" });
      }

      /* Always place the Striped Desk Lamp toggle cleanly on the last bay */
      if (isLast || cursor >= list.length) {
        appendProp(
          bay,
          "assets/shelf/shelf-lamp.svg",
          "is-lamp",
          { left: isFirst ? "940px" : "888px", top: "252px", width: "164px" },
          "Toggle dark studio lamp light",
          toggleLampMode
        );
      }

      shelfBaysRow.appendChild(bay);
      bayIdx += 1;
    }

    if (shelfViewport) shelfViewport.scrollLeft = 0;
    updateShelfScale();
  }

  shelfFilterPills.forEach(function (pill) {
    pill.addEventListener("click", function () {
      renderShelfWall(pill.getAttribute("data-shelf-cat"));
    });
  });

  if (btnShuffleShelf) {
    btnShuffleShelf.addEventListener("click", function () {
      randomSeedList = shuffleArray(ALL_SHELF_ITEMS);
      renderShelfWall(activeShelfFilter);
      showToast("Reshuffled poster exhibition layout");
    });
  }

  /* Horizontal Shelf Drag Pan + Pan Buttons */
  if (shelfViewport) {
    let panning = false;
    let panStartX = 0;
    let panStartLeft = 0;

    shelfViewport.addEventListener("pointerdown", function (e) {
      if (e.target.closest("button")) return;
      panning = true;
      panStartX = e.clientX;
      panStartLeft = shelfViewport.scrollLeft;
      shelfViewport.classList.add("is-grabbing");
    });

    window.addEventListener("pointermove", function (e) {
      if (!panning) return;
      shelfViewport.scrollLeft = panStartLeft - (e.clientX - panStartX);
    });

    window.addEventListener("pointerup", function () {
      panning = false;
      shelfViewport.classList.remove("is-grabbing");
    });

    if (btnPanLeft) {
      btnPanLeft.addEventListener("click", function () {
        shelfViewport.scrollBy({ left: -560, behavior: "smooth" });
      });
    }
    if (btnPanRight) {
      btnPanRight.addEventListener("click", function () {
        shelfViewport.scrollBy({ left: 560, behavior: "smooth" });
      });
    }
  }

  /* ------------------------------------------------------------------------
     8. Intelligent Boundary Wheel & Keyboard Stage Morphing
     ------------------------------------------------------------------------ */
  window.addEventListener(
    "wheel",
    function (e) {
      const modalOpen = document.getElementById("work-modal").classList.contains("is-open");
      if (modalOpen || isMorphing) return;

      const now = performance.now();
      if (now - lastWheelMorphAt < 1050) return;

      if (activeStage === "hero") {
        if (e.target.closest("#chat-stream")) return;
        const atBottom =
          window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
        if (atBottom && e.deltaY > 42) {
          lastWheelMorphAt = now;
          transitionToStage("shelf");
        }
        return;
      }

      if (activeStage === "shelf" && shelfViewport && window.innerWidth > 768) {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          const maxLeft = shelfViewport.scrollWidth - shelfViewport.clientWidth;
          const atLeftEdge = shelfViewport.scrollLeft <= 2;
          const atRightEdge = shelfViewport.scrollLeft >= maxLeft - 3;

          if (atLeftEdge && e.deltaY < -52) {
            lastWheelMorphAt = now;
            transitionToStage("hero");
            return;
          }
          if (atRightEdge && e.deltaY > 52) {
            lastWheelMorphAt = now;
            transitionToStage("work");
            return;
          }

          e.preventDefault();
          shelfViewport.scrollLeft += e.deltaY * 1.15;
        }
        return;
      }

      if (activeStage === "work") {
        if (window.scrollY <= 1 && e.deltaY < -56) {
          lastWheelMorphAt = now;
          transitionToStage("shelf");
        }
      }
    },
    { passive: false }
  );

  /* ------------------------------------------------------------------------
     9. Unified Lightbox, Creator Life Timeline & Ritam Project Dossiers
     ------------------------------------------------------------------------ */
  const timelineChapters = [
    {
      title: "broken PCs, 4 PM POGO & ghatal maidan",
      copy: "2003–2019 · Ghatal: taking apart desktop cases without permission, Age of Empires II (Wololo), POGO M.A.D & Power Rangers S.P.D., and street football.",
      photo: "assets/play-childhood.webp"
    },
    {
      title: "hostel chai, BCA algorithms & 0-3-5 noodling",
      copy: "2019–2022 · Midnapore College BCA (81.75%): algorithms, acoustic guitar therapy between exams, and 4 peer-reviewed Springer/IEEE vision papers.",
      photo: "assets/play-guitar.webp"
    },
    {
      title: "Sector V sprints, Durga Pujo & hills resets",
      copy: "2022–2025 · Kolkata: Wipro AppSec & DevSecOps (Checkmarx SAST, CEH v12, Qualys VMDR), built @kahonstory (280+ stories), and escaped to mountain slopes.",
      photo: "assets/ig-puja.webp"
    },
    {
      title: "IAM architect by day, encrypted chaos by night",
      copy: "2025–Now · Kolkata: Workday-to-Okta lifecycles & Saviynt EIC at Wipro, shipping VulnInvestigator & LLM Threat Lab, plus Mercedes F1 & Barça weekends.",
      photo: "assets/ig-slytherin.webp"
    }
  ];

  const fandomChannels = {
    barca: {
      stat: "tiki-taka chain: 72% possession · Pedri ready",
      copy: "still defending midfield possession cleanly while everyone panics in the 88th minute."
    },
    f1: {
      stat: "STRAT 2 · DRS armed · +0.28s in sector 2",
      copy: "sunday race telemetry overrides work brain instantly — box box for softs before lap 42."
    },
    slytherin: {
      stat: "ambition: 100% · sarcasm: 94% · mischief armed",
      copy: "sorted into Slytherin mainly for resourcefulness and plotting weekend naps."
    },
    spd: {
      stat: "DELTA RUNNER ONLINE · SHADOW SABER READY",
      copy: "Doggie Cruger remains objectively the coolest mentor of 2000s Jetix/POGO television."
    },
    bong: {
      stat: "bhar cha consumed: 2 · potato verdict: non-negotiable",
      copy: "two hard laws of Bengal: aloo belongs in biryani, and hidden elaichi is an act of betrayal."
    }
  };

  const workModalData = {
    timeline: {
      tag: "2019 – Present · Midnapore -> Kolkata",
      title: "Full Career, Research & Academic Timeline",
      summary:
        "From Midnapore College undergraduate computer science research to production cybersecurity at Wipro Limited spanning AppSec, DevSecOps, and enterprise IAM architecture.",
      points: [
        "Oct 2025 – Present · Cyber Security Analyst (IAM), Wipro Limited: Saviynt EIC RBAC & SoD policies, Workday-Okta JML provisioning, ServiceNow ITGC.",
        "Jun 2022 – Oct 2025 · Cyber Security Analyst (AppSec & DevSecOps), Wipro Limited: Checkmarx SAST reviews, CI/CD security gating, CEH v12 (2023) & Qualys VMDR (2024).",
        "2023 – 2027 · Master of Technology (M.Tech · WILP), Birla Institute of Technology & Science (BITS Pilani) — Ongoing.",
        "2021 – 2023 · Published AI & Vision Researcher: 4 peer-reviewed Springer Nature & conference publications.",
        "2019 – 2022 · Bachelor of Computer Applications (BCA), Midnapore College (Autonomous) — 81.75%."
      ],
      links: [
        { label: "Download Resume PDF", url: "assets/Daipayan_Ghosal_Resume.pdf", download: true },
        { label: "Google Scholar Profile", url: "https://scholar.google.com/citations?user=eT3-swYAAAAJ" }
      ]
    },
    vulninvestigator: {
      tag: "Threat intelligence · Live web app",
      title: "VulnInvestigator",
      summary:
        "Contextual vulnerability prioritization correlating NVD API v2, CISA KEV active exploitation feeds, and MITRE ATT&CK STIX telemetry with evidence-grounded Google Gemini dossiers.",
      points: [
        "Composite risk weights: 35% CVSS, 30% CISA KEV active exploit signal, 20% asset criticality, 15% network exposure.",
        "Benchmark validation: Kendall's tau = 0.57 and nDCG@10 = 0.58 across triage queues.",
        "Citation-checked Gemini threat brief generator mapped to MITRE ATT&CK T1190 and CWE taxonomy.",
        "Stack: React 19, TypeScript, Vite 8, Python / SQLite cache, Google Gemini API."
      ],
      links: [
        { label: "Open live app", url: "https://daipayanghosal.github.io/VulnInvestigator/" },
        { label: "GitHub repo", url: "https://github.com/daipayanghosal/VulnInvestigator" }
      ]
    },
    "threat-lab": {
      tag: "AI Red & Blue Team · Open source",
      title: "LLM Adversarial Threat Lab",
      summary:
        "Adversarial threat modeling workbench evaluating DeepSeek-R1 against OWASP LLM Top 10 vectors (LLM01–LLM10), protected by a dual-filter guardrail and reversible PII tokenizer.",
      points: [
        "Tested across 40 structured probes covering prompt injection, CoT extraction, and data exfiltration.",
        "Pre-inference & post-inference dual guardrail with TF-IDF logistic gate achieving 0% simulated ASR at 0.15ms overhead.",
        "Reversible DLP tokenizer masks emails, API keys, and tokens prior to model execution."
      ],
      links: [
        { label: "GitHub repo", url: "https://github.com/daipayanghosal/llm-adversarial-threat-lab" },
        {
          label: "Colab notebook",
          url: "https://colab.research.google.com/github/daipayanghosal/llm-adversarial-threat-lab/blob/main/notebooks/01_colab_ollama_setup.ipynb"
        }
      ]
    },
    "wipro-iam": {
      tag: "Wipro Limited · Oct 2025 – Present · Kolkata",
      title: "Cyber Security Analyst (IAM & IGA)",
      summary:
        "Leading enterprise Identity Governance & Administration operations across Saviynt EIC, Okta Workforce Identity, Workday HR sources, and ServiceNow ITGC audit trails.",
      points: [
        "Build RBAC role models, preventative Segregation of Duties (SoD) rules, and periodic access reviews in Saviynt IGA.",
        "Engineer automated Joiner-Mover-Leaver workflows linking Workday HR events with Okta IAM.",
        "Connect ServiceNow workflows for auditable ITGC provisioning trails."
      ],
      links: [{ label: "Download Resume PDF", url: "assets/Daipayan_Ghosal_Resume.pdf", download: true }]
    },
    "wipro-appsec": {
      tag: "Wipro Limited · Jun 2022 – Oct 2025 · Kolkata",
      title: "Cyber Security Analyst (AppSec & DevSecOps)",
      summary:
        "Led application security risk assessments, Checkmarx SAST vulnerability reviews, and automated CI/CD security gating across enterprise engineering delivery.",
      points: [
        "Conducted onboarding application risk assessments and SDLC threat mitigation reviews.",
        "Executed Checkmarx SAST scans and guided engineering teams on practical vulnerability fixes.",
        "Hardened CI/CD security quality gates and standardized AppSec SOP documentation."
      ],
      links: [{ label: "Download Resume PDF", url: "assets/Daipayan_Ghosal_Resume.pdf", download: true }]
    },
    nirvanair: {
      tag: "Google GenAI Challenge · Live app",
      title: "NirvanAir",
      summary:
        "Hyperlocal air quality and sustainable living advisor blending CPCB NAQI and Open-Meteo telemetry with Google Gemini 2.5 Flash recommendations.",
      points: [
        "Models diurnal PM2.5 inversion peaks (06:30 local warnings) alongside WHO clean-air threshold guidance.",
        "Backed by Leaflet spatial views, Recharts curves, and a 46-test Vitest + Pytest suite."
      ],
      links: [
        { label: "Open live app", url: "https://daipayanghosal.github.io/NirvanAir/" },
        { label: "GitHub repo", url: "https://github.com/daipayanghosal/NirvanAir" }
      ]
    },
    chronocanvas: {
      tag: "Multilingual Workspace · Vercel",
      title: "ChronoCanvas",
      summary:
        "Bilingual note-taking and technical writing studio combining Tiptap v3 rich text, Avro phonetic transliteration, voice dictation, and 35+ highlighted code languages.",
      points: [
        "Seamlessly mixes English markdown, inline Avro Bengali phonetics, and highlighted syntax blocks.",
        "Built with Next.js, TypeScript, Tiptap v3, highlight.js, and Tailwind CSS."
      ],
      links: [
        { label: "Open ChronoCanvas", url: "https://studio-beta-nine-42.vercel.app" },
        { label: "GitHub repo", url: "https://github.com/daipayanghosal/studio" }
      ]
    },
    research: {
      tag: "Springer & IEEE · 2019 – 2026 Credentials",
      title: "Peer-Reviewed Research & Verified Credentials",
      summary:
        "Four peer-reviewed Springer Nature & conference publications in computational intelligence alongside Saviynt L200/L100, Qualys VMDR, CEH v12 & SC-200 credentials.",
      points: [
        "2023 · Springer Neural Comput. Appl. 35(21): Chaotic fitness-dependent quasi-reflected Aquila optimizer for superpixel WBC segmentation (DOI: 10.1007/s00521-023-08486-0).",
        "2022 · Springer CCIS Int. Symp. on AI: Concrete Crack Segmentation Using Histogram Based Fast Clustering and Morphological Operators (DOI: 10.1007/978-3-031-22485-0_28).",
        "2022 · Pleiades / Springer Pattern Recognition 32: Comparative study among clustering techniques for leaf segmentation in rosette plants (DOI: 10.1134/S1054661821040118).",
        "2021 · Univ. of Maribor Press 7th Student CS Conf.: Leaf Segmentation of Rosette Plants using Rough K-Means in CIELab Color Space (DOI: 10.18690/978-961-286-516-0.5)."
      ],
      links: [
        { label: "Google Scholar profile", url: "https://scholar.google.com/citations?user=eT3-swYAAAAJ" },
        { label: "Springer Aquila Paper", url: "https://doi.org/10.1007/s00521-023-08486-0" },
        { label: "Download Full CV PDF", url: "assets/Daipayan_Ghosal_Resume.pdf", download: true }
      ]
    }
  };

  const modalBackdrop = document.getElementById("work-modal");
  const modalTag = document.getElementById("modal-tag");
  const modalTitle = document.getElementById("modal-title");
  const modalMediaBox = document.getElementById("modal-media-box");
  const modalMediaImg = document.getElementById("modal-media-img");
  const modalSummary = document.getElementById("modal-summary");
  const modalCreatorPanel = document.getElementById("modal-creator-panel");
  const modalList = document.getElementById("modal-list");
  const modalActions = document.getElementById("modal-actions");
  const modalCloseBtn = document.getElementById("modal-close");

  const ptlTabs = Array.prototype.slice.call(document.querySelectorAll(".ptl-tab[data-tl]"));
  const ptlDetailImg = document.getElementById("ptl-detail-img");
  const ptlDetailTitle = document.getElementById("ptl-detail-title");
  const ptlDetailCopy = document.getElementById("ptl-detail-copy");
  const fandomTabs = Array.prototype.slice.call(document.querySelectorAll(".fandom-tab-btn[data-fandom]"));
  const fandomStatLine = document.getElementById("fandom-stat-line");
  const fandomCopyLine = document.getElementById("fandom-copy-line");

  let lastTriggerEl = null;

  function selectCreatorChapter(idx) {
    const ch = timelineChapters[idx] || timelineChapters[0];
    ptlTabs.forEach(function (t, i) {
      t.classList.toggle("is-active", i === idx);
    });
    if (ptlDetailImg) {
      ptlDetailImg.src = ch.photo;
      ptlDetailImg.alt = ch.title;
    }
    if (ptlDetailTitle) ptlDetailTitle.textContent = ch.title;
    if (ptlDetailCopy) ptlDetailCopy.textContent = ch.copy;
  }

  function selectFandom(key) {
    const ch = fandomChannels[key] || fandomChannels.barca;
    fandomTabs.forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-fandom") === key);
    });
    if (fandomStatLine) fandomStatLine.textContent = ch.stat;
    if (fandomCopyLine) fandomCopyLine.textContent = ch.copy;
  }

  ptlTabs.forEach(function (btn, idx) {
    btn.addEventListener("click", function () {
      selectCreatorChapter(idx);
    });
  });

  fandomTabs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectFandom(btn.getAttribute("data-fandom"));
    });
  });

  function resetModalPanels() {
    if (modalCreatorPanel) modalCreatorPanel.hidden = true;
    if (modalMediaBox && modalMediaImg) {
      modalMediaBox.hidden = true;
      modalMediaImg.src = "";
    }
    if (modalList) modalList.innerHTML = "";
    if (modalActions) modalActions.innerHTML = "";
  }

  function openCreatorZineModal(triggerEl) {
    if (!modalBackdrop) return;
    lastTriggerEl = triggerEl || null;
    resetModalPanels();
    selectCreatorChapter(0);
    selectFandom("barca");
    if (modalTag) modalTag.textContent = "creator zine · timeline & off-duty console";
    if (modalTitle) modalTitle.textContent = "Daipayan · Ghatal -> Midnapore -> Kolkata";
    if (modalSummary) {
      modalSummary.textContent =
        "Flip between the four chapters behind the bio or test the weekend fandom presets below.";
    }
    if (modalCreatorPanel) modalCreatorPanel.hidden = false;
    if (modalActions) {
      const pdfLink = document.createElement("a");
      pdfLink.href = "assets/Daipayan_Ghosal_Resume.pdf";
      pdfLink.setAttribute("download", "Daipayan_Ghosal_Resume.pdf");
      pdfLink.className = "pill-resume-btn";
      pdfLink.textContent = "Download Resume PDF";
      modalActions.appendChild(pdfLink);
    }
    modalBackdrop.classList.add("is-open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  if (btnOpenCreatorZine) {
    btnOpenCreatorZine.addEventListener("click", function () {
      openCreatorZineModal(btnOpenCreatorZine);
    });
  }

  function openPosterModal(m, triggerEl, listIdx) {
    if (!m || !modalBackdrop) return;
    lastTriggerEl = triggerEl || null;
    resetModalPanels();

    if (modalTag) {
      modalTag.textContent = m.score ? m.category_label + " · " + m.score + "/100 match" : m.category_label;
    }
    if (modalTitle) modalTitle.textContent = m.title;
    if (modalMediaBox && modalMediaImg && m.local_src) {
      modalMediaImg.src = m.local_src;
      modalMediaImg.alt = m.title;
      modalMediaBox.hidden = false;
    }
    if (modalSummary) modalSummary.textContent = m.why || "";

    if (modalList) {
      const notes = [];
      if (m.sarcasm_type) notes.push("Sarcasm style: " + m.sarcasm_type);
      if (m.platform) notes.push("Origin: " + m.platform + (m.creator ? " (@" + m.creator + ")" : "") + (m.era ? " · " + m.era : ""));
      if (m.shareability) notes.push("Shareability: " + m.shareability + " · Workplace note: " + m.workplace_safety);
      notes.forEach(function (line) {
        const li = document.createElement("li");
        li.textContent = line;
        modalList.appendChild(li);
      });
    }

    if (modalActions) {
      if (currentShelfList.length > 1) {
        const prevBtn = document.createElement("button");
        prevBtn.type = "button";
        prevBtn.className = "mini-link-btn";
        prevBtn.textContent = "<- Prev frame";
        prevBtn.addEventListener("click", function () {
          const prevIdx = (listIdx - 1 + currentShelfList.length) % currentShelfList.length;
          openPosterModal(currentShelfList[prevIdx], triggerEl, prevIdx);
        });
        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "mini-link-btn";
        nextBtn.textContent = "Next frame ->";
        nextBtn.addEventListener("click", function () {
          const nextIdx = (listIdx + 1) % currentShelfList.length;
          openPosterModal(currentShelfList[nextIdx], triggerEl, nextIdx);
        });
        modalActions.appendChild(prevBtn);
        modalActions.appendChild(nextBtn);
      }
      if (m.source_url) {
        const srcBtn = document.createElement("a");
        srcBtn.href = m.source_url;
        srcBtn.target = "_blank";
        srcBtn.rel = "noopener";
        srcBtn.className = "pill-resume-btn";
        srcBtn.textContent = "Open source ->";
        modalActions.appendChild(srcBtn);
      }
      if (m.template_url && m.template_url !== m.source_url) {
        const tmplBtn = document.createElement("a");
        tmplBtn.href = m.template_url;
        tmplBtn.target = "_blank";
        tmplBtn.rel = "noopener";
        tmplBtn.className = "mini-link-btn";
        tmplBtn.textContent = "Template ->";
        modalActions.appendChild(tmplBtn);
      }
    }

    modalBackdrop.classList.add("is-open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function openWorkModal(id, triggerEl) {
    const item = workModalData[id];
    if (!item || !modalBackdrop) return;
    lastTriggerEl = triggerEl || null;
    resetModalPanels();

    if (modalTag) modalTag.textContent = item.tag;
    if (modalTitle) modalTitle.textContent = item.title;
    if (modalSummary) modalSummary.textContent = item.summary;

    if (modalList) {
      item.points.forEach(function (pt) {
        const li = document.createElement("li");
        li.textContent = pt;
        modalList.appendChild(li);
      });
    }

    if (modalActions) {
      item.links.forEach(function (lnk, idx) {
        const a = document.createElement("a");
        a.href = lnk.url;
        if (lnk.download) {
          a.setAttribute("download", "Daipayan_Ghosal_Resume.pdf");
        } else {
          a.target = "_blank";
          a.rel = "noopener";
        }
        a.className = idx === 0 ? "pill-resume-btn" : "mini-link-btn";
        a.textContent = lnk.label;
        modalActions.appendChild(a);
      });
    }

    modalBackdrop.classList.add("is-open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeModal() {
    if (!modalBackdrop || !modalBackdrop.classList.contains("is-open")) return;
    modalBackdrop.classList.remove("is-open");
    modalBackdrop.setAttribute("aria-hidden", "true");
    if (lastTriggerEl && lastTriggerEl.focus) lastTriggerEl.focus();
  }

  Array.prototype.slice
    .call(document.querySelectorAll("[data-modal]"))
    .forEach(function (card) {
      card.addEventListener("click", function (e) {
        if (e.target.closest("a")) return;
        openWorkModal(card.getAttribute("data-modal"), card);
      });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openWorkModal(card.getAttribute("data-modal"), card);
        }
      });
    });

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", function (e) {
      if (e.target === modalBackdrop) closeModal();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeModal();
      return;
    }
    const modalOpen = modalBackdrop && modalBackdrop.classList.contains("is-open");
    const activeTag = document.activeElement ? document.activeElement.tagName : "";
    if (modalOpen || activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "DIV") {
      return;
    }
    if (e.key === "ArrowRight") {
      const idx = STAGE_ORDER.indexOf(activeStage);
      if (idx >= 0 && idx < STAGE_ORDER.length - 1) {
        transitionToStage(STAGE_ORDER[idx + 1]);
      }
    } else if (e.key === "ArrowLeft") {
      const idx = STAGE_ORDER.indexOf(activeStage);
      if (idx > 0) {
        transitionToStage(STAGE_ORDER[idx - 1]);
      }
    }
  });

  /* Sticky Pill "say hi" */
  const pillSayHi = document.getElementById("pill-say-hi");
  if (pillSayHi) {
    pillSayHi.addEventListener("click", function () {
      if (activeStage !== "hero") transitionToStage("hero");
      window.setTimeout(function () {
        if (composerInput) composerInput.focus();
      }, 320);
      copyEmail(null);
    });
  }

  /* Initial Random Arrangement on Poster Shelf */
  randomSeedList = shuffleArray(ALL_SHELF_ITEMS);
  renderShelfWall("all");
  updateStageNavStates("hero");
})();
