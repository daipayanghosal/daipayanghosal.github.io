/* ==========================================================================
   PORTFOLIO INTERACTIVITY — SNEHA PHYSICS, GRAB TICKER, REACTIONS & MODAL
   ========================================================================== */

(function () {
  "use strict";

  const EMAIL = "daipayanghosal@outlook.com";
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
     2. Multi-Backdrop Switcher
     ------------------------------------------------------------------------ */
  const backdropButtons = Array.prototype.slice.call(
    document.querySelectorAll(".backdrop-btn[data-backdrop]")
  );
  const backdropImgs = Array.prototype.slice.call(
    document.querySelectorAll(".hero-backdrop-img[data-backdrop]")
  );
  const backdropIds = backdropButtons.map(function (b) {
    return b.getAttribute("data-backdrop");
  });

  function setBackdrop(id, announce) {
    if (backdropIds.indexOf(id) === -1) return;
    backdropImgs.forEach(function (img) {
      img.classList.toggle("is-active", img.getAttribute("data-backdrop") === id);
    });
    backdropButtons.forEach(function (btn) {
      const active = btn.getAttribute("data-backdrop") === id;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    try {
      localStorage.setItem("dg_backdrop", id);
    } catch (e) {}
    if (announce) {
      showToast("Backdrop switched to " + id);
    }
  }

  try {
    const savedBackdrop = localStorage.getItem("dg_backdrop");
    if (savedBackdrop && backdropIds.indexOf(savedBackdrop) !== -1) {
      setBackdrop(savedBackdrop, false);
    }
  } catch (e) {}

  backdropButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setBackdrop(btn.getAttribute("data-backdrop"), true);
    });
  });

  /* ------------------------------------------------------------------------
     3. Draggable Split Resizer
     ------------------------------------------------------------------------ */
  const resizer = document.getElementById("split-resizer");
  const splitGrid = document.getElementById("hero-split-grid");

  if (resizer && splitGrid) {
    let dragging = false;

    function updateSplit(clientX) {
      const rect = splitGrid.getBoundingClientRect();
      const rawPx = clientX - rect.left;
      const clampedPx = Math.max(300, Math.min(540, rawPx));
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

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      resizer.classList.remove("is-dragging");
    }

    resizer.addEventListener("pointerup", endDrag);
    resizer.addEventListener("pointercancel", endDrag);
    resizer.addEventListener("dblclick", function () {
      document.documentElement.style.setProperty("--chat-col-width", "37%");
      showToast("Split ratio reset");
    });

    resizer.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const chatPanel = document.getElementById("chat-panel");
      if (!chatPanel) return;
      const current = chatPanel.getBoundingClientRect().width;
      const next = Math.max(300, Math.min(540, current + (e.key === "ArrowRight" ? 24 : -24)));
      document.documentElement.style.setProperty("--chat-col-width", next + "px");
    });
  }

  /* ------------------------------------------------------------------------
     4. Inline Sticker Bounce Press (matches @keyframes sticker-press)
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
     5. WhatsApp Chat Stream, Emoji Reaction Picker, Copy Email & Composer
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

  function nowTime() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return hh + ":" + mm;
  }

  function scrollChatBottom() {
    if (chatStream) {
      chatStream.scrollTop = chatStream.scrollHeight;
    }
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
    meta.textContent = nowTime();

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
      if (typingRow.parentNode) {
        typingRow.parentNode.removeChild(typingRow);
      }
      replies.forEach(function (msg, idx) {
        window.setTimeout(function () {
          appendChatBubble("in", msg);
        }, idx * 240);
      });
    }, 420);
  }

  const promptResponses = {
    about: [
      "ghatal -> midnapore (BCA 81.75%, Midnapore College) -> kolkata (Wipro since Jun 2022).",
      "started with broken PCs, Linux & POGO, ended up wiring Saviynt EIC, Okta JML & LLM guardrails."
    ],
    timeline: [
      "2003–2019 Ghatal: broken PCs, AoE II (Wololo), POGO M.A.D & street football -> 2019–2022 Midnapore College BCA (81.75%) + Springer papers -> Jun 2022–Present Kolkata (Wipro AppSec -> IAM/IGA Architect & @kahonstory)."
    ],
    joke: [
      "i play guitar because apparently arguing with people wasn't enough noise.",
      "also: my life is encrypted. even i don't know what's going on."
    ],
    kahon: [
      "@kahonstory is my side-quest storytelling sanctuary — synced 280+ Bengali audio stories, 39 playlists, and 540+ audio hours.",
      "check it below under 'all work' or at kahonstory.com."
    ],
    cert: [
      "Saviynt IGA L200 Architect + L100, Qualys VMDR, EC-Council CEH v12, Azure SC-200 in progress.",
      "plus 4 peer-reviewed Springer & conference papers in vision & clustering."
    ]
  };

  let aboutIndex = 0;

  promptChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      const key = chip.getAttribute("data-prompt");
      const label = chip.textContent.trim();
      appendChatBubble("out", label);

      if (key === "backdrop") {
        const activeBtn = backdropButtons.find(function (b) {
          return b.classList.contains("is-active");
        });
        const curIdx = activeBtn ? backdropIds.indexOf(activeBtn.getAttribute("data-backdrop")) : 0;
        const nextId = backdropIds[(curIdx + 1) % backdropIds.length];
        setBackdrop(nextId, true);
        appendTypingThenReply([
          "swapped hero backdrop to '" + nextId + "'. keep clicking or pick from the top bar!"
        ]);
        return;
      }

      if (key === "memes") {
        setMode("play");
        appendTypingThenReply([
          "flipped the switch to 'some play' — scrolling straight to the 40 verified memes!"
        ]);
        window.setTimeout(function () {
          const vault = document.getElementById("play-meme-vault");
          if (vault) vault.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 280);
        return;
      }

      if (key === "about") {
        const replyList = promptResponses.about;
        const picked = replyList[aboutIndex % replyList.length];
        aboutIndex += 1;
        appendTypingThenReply([picked]);
        return;
      }

      const replies = promptResponses[key] || ["scroll down to toggle between all work and some play!"];
      appendTypingThenReply(replies);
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
      const subject = encodeURIComponent("Hey Daipayan — saw your portfolio");
      const body = encodeURIComponent(text);
      window.location.href = "mailto:" + EMAIL + "?subject=" + subject + "&body=" + body;
    });
  }

  /* ------------------------------------------------------------------------
     6. Physics Corner Football Engine (Grab, Toss, Gravity, Bounce & Shadow)
     ------------------------------------------------------------------------ */
  const ballField = document.getElementById("ball-field");
  const ballEl = document.getElementById("prop-football");
  const shadowEl = document.getElementById("ball-shadow");

  if (ballField && ballEl && shadowEl) {
    const quips = [
      "ghatal maidan mid-field energy.",
      "top-bins free kick incoming.",
      "i have a bright future. behind a paywall.",
      "grab and throw the ball across the card!"
    ];
    let quipIdx = 0;

    let bw = ballEl.offsetWidth || 92;
    let fw = ballField.clientWidth || 720;
    let fh = ballField.clientHeight || 540;
    let bx = Math.max(20, fw - bw - 26);
    let by = Math.max(0, fh - bw);
    let vx = 0;
    let vy = 0;
    let rot = 0;
    let held = false;
    let movedDist = 0;
    let lastPx = 0;
    let lastPy = 0;
    let lastTime = performance.now();
    let dragVx = 0;
    let dragVy = 0;

    function measureField() {
      fw = ballField.clientWidth || 720;
      fh = ballField.clientHeight || 540;
      bw = ballEl.offsetWidth || 92;
      const floorY = fh - bw;
      bx = Math.min(Math.max(0, bx), Math.max(0, fw - bw));
      by = Math.min(by, floorY);
    }

    function renderBall() {
      const floorY = Math.max(1, fh - bw);
      const heightAbove = Math.max(0, floorY - by);
      const scaleX = Math.max(0.45, 1 - heightAbove / 360);
      const opacity = Math.max(0.15, 0.9 - heightAbove / 260);
      ballEl.style.transform =
        "translate3d(" + bx.toFixed(1) + "px, " + by.toFixed(1) + "px, 0) rotate(" + rot.toFixed(1) + "deg)";
      shadowEl.style.transform =
        "translate3d(" + bx.toFixed(1) + "px, 0, 0) scale(" + scaleX.toFixed(3) + ", " + scaleX.toFixed(3) + ")";
      shadowEl.style.opacity = opacity.toFixed(2);
    }

    measureField();
    renderBall();
    window.addEventListener("resize", function () {
      measureField();
      renderBall();
    });

    ballEl.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      held = true;
      movedDist = 0;
      vx = 0;
      vy = 0;
      dragVx = 0;
      dragVy = 0;
      lastPx = e.clientX;
      lastPy = e.clientY;
      lastTime = performance.now();
      ballEl.classList.add("is-held");
      if (ballEl.setPointerCapture) ballEl.setPointerCapture(e.pointerId);
    });

    ballEl.addEventListener("pointermove", function (e) {
      if (!held) return;
      const now = performance.now();
      const dt = Math.max(0.008, (now - lastTime) / 1000);
      const dx = e.clientX - lastPx;
      const dy = e.clientY - lastPy;
      movedDist += Math.hypot(dx, dy);
      bx = Math.min(Math.max(0, bx + dx), Math.max(0, fw - bw));
      by = Math.min(Math.max(0, by + dy), Math.max(0, fh - bw));
      dragVx = dx / dt;
      dragVy = dy / dt;
      rot += dx * 0.6;
      lastPx = e.clientX;
      lastPy = e.clientY;
      lastTime = now;
      renderBall();
    });

    function releaseBall() {
      if (!held) return;
      held = false;
      ballEl.classList.remove("is-held");
      if (movedDist < 6) {
        // Kick upward with playful arc on click/tap
        vy = -580;
        vx = (Math.random() - 0.5) * 320;
        showToast(quips[quipIdx % quips.length]);
        quipIdx += 1;
      } else {
        vx = Math.max(-1400, Math.min(1400, dragVx));
        vy = Math.max(-1400, Math.min(1400, dragVy));
      }
    }

    ballEl.addEventListener("pointerup", releaseBall);
    ballEl.addEventListener("pointercancel", releaseBall);

    let prevTs = performance.now();
    function tickPhysics(now) {
      const dt = Math.min(0.032, Math.max(0.004, (now - prevTs) / 1000));
      prevTs = now;

      if (!held && !REDUCED_MOTION) {
        const floorY = Math.max(0, fh - bw);
        const maxX = Math.max(0, fw - bw);
        if (by < floorY - 0.5 || Math.abs(vy) > 4 || Math.abs(vx) > 2) {
          vy += 1700 * dt;
          bx += vx * dt;
          by += vy * dt;

          if (bx < 0) {
            bx = 0;
            vx = Math.abs(vx) * 0.72;
          } else if (bx > maxX) {
            bx = maxX;
            vx = -Math.abs(vx) * 0.72;
          }

          if (by >= floorY) {
            by = floorY;
            if (Math.abs(vy) > 85) {
              vy = -vy * 0.64;
            } else {
              vy = 0;
            }
            vx *= 0.94;
            if (Math.abs(vx) < 4) vx = 0;
          }

          rot += vx * dt * 1.1;
          renderBall();
        }
      }
      window.requestAnimationFrame(tickPhysics);
    }

    window.requestAnimationFrame(tickPhysics);
  }

  /* ------------------------------------------------------------------------
     7. Grabbable / Momentum Yellow Marquee Ticker (matching snehaha.fyi)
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
      if (marqueeTrack.scrollWidth > 0) {
        loopW = marqueeTrack.scrollWidth / 2;
      }
    }

    if (window.ResizeObserver) {
      new ResizeObserver(measureLoop).observe(marqueeTrack);
    }
    window.addEventListener("load", measureLoop);

    marqueeViewport.addEventListener("pointerdown", function (e) {
      grabbing = true;
      lastMx = e.clientX;
      lastMt = performance.now();
      if (marqueeViewport.setPointerCapture) {
        marqueeViewport.setPointerCapture(e.pointerId);
      }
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
          // Damp pointer momentum smoothly back toward gentle -46px/s cruise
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
     8. All Work <-> Some Play Arcade Lever Switcher
     ------------------------------------------------------------------------ */
  const btnWork = document.getElementById("btn-tab-work");
  const btnPlay = document.getElementById("btn-tab-play");
  const arcadeSwitch = document.getElementById("arcade-toggle");
  const panelWork = document.getElementById("panel-work");
  const panelPlay = document.getElementById("panel-play");
  const metaHint = document.getElementById("mode-meta-hint");

  function setMode(mode) {
    const isPlay = mode === "play";
    if (btnWork) btnWork.classList.toggle("is-active", !isPlay);
    if (btnPlay) btnPlay.classList.toggle("is-active", isPlay);
    if (arcadeSwitch) arcadeSwitch.setAttribute("aria-pressed", isPlay ? "true" : "false");
    if (panelWork) panelWork.hidden = isPlay;
    if (panelPlay) panelPlay.hidden = !isPlay;
    if (metaHint) {
      metaHint.textContent = isPlay
        ? "life timeline, 10 stories & 40 verified memes"
        : "9 shipped systems & career timeline";
    }
  }

  if (btnWork) {
    btnWork.addEventListener("click", function () {
      setMode("work");
    });
  }
  if (btnPlay) {
    btnPlay.addEventListener("click", function () {
      setMode("play");
    });
  }
  if (arcadeSwitch) {
    arcadeSwitch.addEventListener("click", function () {
      const nextIsPlay = arcadeSwitch.getAttribute("aria-pressed") !== "true";
      setMode(nextIsPlay ? "play" : "work");
    });
  }

  /* ------------------------------------------------------------------------
     9. Some Play Interactive Jokes
     ------------------------------------------------------------------------ */
  const promoBtn = document.getElementById("btn-paywall-promo");
  if (promoBtn) {
    const promoStates = [
      "declined: spent it all on biriyani and coffee",
      "error: promo code CHAI_PLZ expired in 2012",
      "free trial expired before i learned to play wonderwall",
      "please insert two plates of fuchka to unlock"
    ];
    let pIdx = 0;
    promoBtn.addEventListener("click", function () {
      pIdx = (pIdx + 1) % promoStates.length;
      promoBtn.textContent = promoStates[pIdx];
    });
  }

  const bruteBtn = document.getElementById("btn-bruteforce-life");
  const bruteOut = document.getElementById("encrypted-terminal-out");
  if (bruteBtn && bruteOut) {
    const attempts = [
      "step 1: make chai. step 2: drop guitar pick inside the acoustic hole.",
      "status: still nocturnal, surviving solely on vibes and deadlines.",
      "spoiler: nobody actually knows what they are doing past Tuesday.",
      "agenda updated: sunday football + arguing about hogwarts houses."
    ];
    let bIdx = 0;
    bruteBtn.addEventListener("click", function () {
      bruteOut.textContent = attempts[bIdx % attempts.length];
      bIdx += 1;
    });
  }

  /* ------------------------------------------------------------------------
     9B. Play Life Timeline Viewfinder & Off-Duty Fandom Console
     ------------------------------------------------------------------------ */
  const timelineChapters = [
    {
      id: "ghatal",
      era: "2003 – 2019",
      title: "broken PCs, 4 PM POGO & ghatal maidan",
      copy: "grew up taking apart desktop cases without permission, losing to Age of Empires II priests chanting wololo, watching M.A.D and Power Rangers S.P.D., and staying out playing football until streetlights flickered on.",
      tags: ["ghatal town", "age of empires II", "pogo m.a.d & oswald", "street football"],
      loc: "22.67°n 87.72°e · ghatal",
      photo: "assets/play-childhood.webp",
      alt: "Childhood flat-lay souvenirs including origami, guitar pick, screwdriver, circuit board, and football scarf",
      osd: "starter pack: origami, football & bent screwdrivers",
      idxLabel: "01"
    },
    {
      id: "midnapore",
      era: "2019 – 2022",
      title: "hostel chai, BCA algorithms & 0-3-5 noodling",
      copy: "graduated in Computer Applications at Midnapore College (81.75%), picked up acoustic guitar as loud therapy between exams, and started publishing peer-reviewed computer-vision segmentation research.",
      tags: ["midnapore college bca", "81.75%", "springer papers", "acoustic guitar"],
      loc: "22.43°n 87.32°e · midnapore",
      photo: "assets/play-guitar.webp",
      alt: "Risograph acoustic guitar collage surrounded by paper stars and cables",
      osd: "notes: 95% noodling, 5% dropping the pick inside the body",
      idxLabel: "02"
    },
    {
      id: "kolkata1",
      era: "2022 – 2025",
      title: "Sector V sprints, Durga Pujo & hills resets",
      copy: "moved to Kolkata for Wipro AppSec & DevSecOps (Checkmarx SAST, CEH v12, Qualys VMDR), built the Bengali storytelling sanctuary @kahonstory (280+ stories), and escaped to mountain tea gardens whenever spreadsheets got loud.",
      tags: ["wipro appsec", "20k pujo steps", "@kahonstory", "north bengal hills"],
      loc: "22.57°n 88.36°e · kolkata",
      photo: "assets/ig-puja.webp",
      alt: "Daipayan smiling inside a softly illuminated Kolkata Durga Puja pandal",
      osd: "oct 2024 · Sector V sprints -> pandal hopping",
      idxLabel: "03"
    },
    {
      id: "now",
      era: "2025 – Now",
      title: "IAM architect by day, encrypted chaos by night",
      copy: "wiring Workday-to-Okta lifecycles and Saviynt EIC governance at Wipro, shipping VulnInvestigator & LLM Threat Lab at midnight, cheering Mercedes-AMG F1 and Barça on weekends, and dodging guitar trade-in questions.",
      tags: ["saviynt L200", "scorpio · entj-a", "mercedes-amg f1", "fc barcelona"],
      loc: "kolkata · encrypted",
      photo: "assets/ig-slytherin.webp",
      alt: "Daipayan in a Slytherin robe casting green sparkler light at night",
      osd: "status: tea in one hand, plot twist in the other",
      idxLabel: "04"
    }
  ];

  const tlTabs = Array.prototype.slice.call(document.querySelectorAll(".ptl-tab[data-tl]"));
  const tlTitle = document.getElementById("ptl-title");
  const tlCopy = document.getElementById("ptl-copy");
  const tlTags = document.getElementById("ptl-tags");
  const tlLocHint = document.getElementById("ptl-loc-hint");
  const tlPhoto = document.getElementById("ptl-photo");
  const tlOsdLabel = document.getElementById("ptl-osd-label");
  const tlOsdEra = document.getElementById("ptl-osd-era");
  const tlOsdCaption = document.getElementById("ptl-osd-caption");
  const tlOsdFrac = document.getElementById("ptl-osd-frac");
  const tlCounterBadge = document.getElementById("ptl-counter-badge");
  const tlPrev = document.getElementById("ptl-prev");
  const tlNext = document.getElementById("ptl-next");
  let activeTlIdx = 0;

  function renderTimelineChapter(idx) {
    activeTlIdx = (idx + timelineChapters.length) % timelineChapters.length;
    const ch = timelineChapters[activeTlIdx];
    tlTabs.forEach(function (t, i) {
      const active = i === activeTlIdx;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
    });
    if (tlTitle) tlTitle.textContent = ch.title;
    if (tlCopy) tlCopy.textContent = ch.copy;
    if (tlLocHint) tlLocHint.textContent = ch.loc;
    if (tlPhoto) {
      tlPhoto.src = ch.photo;
      tlPhoto.alt = ch.alt;
    }
    if (tlOsdLabel) tlOsdLabel.textContent = "REC · CHAPTER " + ch.idxLabel;
    if (tlOsdEra) tlOsdEra.textContent = ch.era;
    if (tlOsdCaption) tlOsdCaption.textContent = ch.osd;
    if (tlOsdFrac) tlOsdFrac.textContent = ch.idxLabel + "/04";
    if (tlCounterBadge) tlCounterBadge.textContent = "chapter " + ch.idxLabel + " / 04";
    if (tlTags) {
      tlTags.innerHTML = "";
      ch.tags.forEach(function (tg) {
        const sp = document.createElement("span");
        sp.className = "ptl-tag";
        sp.textContent = tg;
        tlTags.appendChild(sp);
      });
    }
  }

  tlTabs.forEach(function (btn, idx) {
    btn.addEventListener("click", function () {
      renderTimelineChapter(idx);
    });
  });
  if (tlPrev) tlPrev.addEventListener("click", function () { renderTimelineChapter(activeTlIdx - 1); });
  if (tlNext) tlNext.addEventListener("click", function () { renderTimelineChapter(activeTlIdx + 1); });

  const fandomChannels = {
    barca: {
      badge: "fc barcelona",
      btnLabel: "thread a pass to Lamine Yamal",
      stat: "tiki-taka chain: 72% possession · Pedri ready",
      copy: "still defending midfield possession cleanly while everyone panics in the 88th minute.",
      actions: [
        "pass completed: Pedri -> Gavi -> Lamine Yamal (75% possession!)",
        "el clásico counter broken cleanly before halfway line.",
        "scoreline mood: Visca el Barça from Salt Lake Sector V."
      ]
    },
    f1: {
      badge: "mercedes-amg f1",
      btnLabel: "activate DRS down Kemmel Straight",
      stat: "STRAT 2 · DRS armed · +0.28s in sector 2",
      copy: "sunday race telemetry overrides work brain instantly — box box for softs before lap 42.",
      actions: [
        "DRS wide open at 328 km/h — clean slipstream overtake complete!",
        "Toto Wolff headset intact. purple micro-sector locked.",
        "pit stop check: 2.1s stationary, fresh mediums fitted."
      ]
    },
    slytherin: {
      badge: "house slytherin",
      btnLabel: "cast harmless dungeon mischief",
      stat: "ambition: 100% · sarcasm: 94% · mischief armed",
      copy: "sorted into Slytherin mainly for resourcefulness and plotting weekend naps.",
      actions: [
        "Rictusempra! rival group chat reduced to laughing tears.",
        "sneaked past Mrs. Norris to steal the last plate of biryani.",
        "still checking the window for late Hogwarts owls."
      ]
    },
    spd: {
      badge: "power rangers s.p.d.",
      btnLabel: "trigger S.P.D. Emergency morph",
      stat: "DELTA RUNNER ONLINE · SHADOW SABER READY",
      copy: "Doggie Cruger remains objectively the coolest mentor of 2000s Jetix/POGO television.",
      actions: [
        "S.P.D. Emergency! Judgement scanner confirms: zero bedtime compliance.",
        "Delta Squad Megazord online against Monday morning syncs.",
        "Shadow Saber 100-strike cleared the entire bug backlog."
      ]
    },
    bong: {
      badge: "proud bong",
      btnLabel: "run kolkata biryani aloo audit",
      stat: "bhar cha consumed: 2 · potato verdict: non-negotiable",
      copy: "two hard laws of Bengal: aloo belongs in biryani, and hidden elaichi is an act of betrayal.",
      actions: [
        "audit passed: generous golden aloo spotted, zero rogue elaichi.",
        "emergency bhar-er cha poured during the 4 PM adda interval.",
        "robibar dupure mangsho bhaat protocol scheduled for Sunday."
      ]
    }
  };

  const fandomTabs = Array.prototype.slice.call(document.querySelectorAll(".fandom-tab-btn[data-fandom]"));
  const fandomBadge = document.getElementById("fandom-mode-badge");
  const fandomStat = document.getElementById("fandom-stat-line");
  const fandomCopy = document.getElementById("fandom-copy-line");
  const fandomBtn = document.getElementById("btn-fandom-action");
  let activeFandom = "barca";
  let fandomStep = 0;

  function setFandomChannel(key) {
    const ch = fandomChannels[key];
    if (!ch) return;
    activeFandom = key;
    fandomStep = 0;
    fandomTabs.forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-fandom") === key);
    });
    if (fandomBadge) fandomBadge.textContent = ch.badge;
    if (fandomStat) fandomStat.textContent = ch.stat;
    if (fandomCopy) fandomCopy.textContent = ch.copy;
    if (fandomBtn) fandomBtn.textContent = ch.btnLabel;
  }

  fandomTabs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setFandomChannel(btn.getAttribute("data-fandom"));
    });
  });

  if (fandomBtn) {
    fandomBtn.addEventListener("click", function () {
      const ch = fandomChannels[activeFandom];
      if (!ch || !fandomStat) return;
      fandomStat.textContent = ch.actions[fandomStep % ch.actions.length];
      fandomStep += 1;
    });
  }

  /* ------------------------------------------------------------------------
     9C. Play-Only Verified Meme Vault (Filter, Shuffle & Lightbox)
     ------------------------------------------------------------------------ */
  const memeGrid = document.getElementById("meme-vault-grid");
  const memeCountHint = document.getElementById("meme-count-hint");
  const memeFilterPills = Array.prototype.slice.call(
    document.querySelectorAll(".meme-filter-pill[data-meme-cat]")
  );
  const shuffleMemeBtn = document.getElementById("btn-shuffle-meme");
  const allMemes = Array.isArray(window.PORTFOLIO_MEMES) ? window.PORTFOLIO_MEMES : [];
  let activeMemeFilter = "all";

  function getFilteredMemes(catKey) {
    if (catKey === "all") return allMemes;
    if (catKey === "top10") {
      return allMemes.filter(function (m) { return m.is_top10; });
    }
    if (catKey === "marriage_and_gaming") {
      return allMemes.filter(function (m) {
        return m.category === "married_life_and_everyday_chaos" || m.category === "gaming_and_fandom";
      });
    }
    return allMemes.filter(function (m) { return m.category === catKey; });
  }

  function renderMemeVault(catKey) {
    activeMemeFilter = catKey || "all";
    if (!memeGrid) return;
    const list = getFilteredMemes(activeMemeFilter);
    memeFilterPills.forEach(function (p) {
      p.classList.toggle("is-active", p.getAttribute("data-meme-cat") === activeMemeFilter);
    });
    if (memeCountHint) {
      memeCountHint.textContent = "showing " + list.length + " / " + allMemes.length;
    }

    memeGrid.innerHTML = "";
    list.forEach(function (m) {
      const card = document.createElement("article");
      card.className = "meme-card";
      card.tabIndex = 0;

      const top = document.createElement("div");
      top.className = "meme-card-top";
      const catBadge = document.createElement("span");
      catBadge.className = "meme-cat-pill";
      catBadge.textContent = m.category_label + (m.kind === "template" ? " · template" : "");
      const scoreBadge = document.createElement("span");
      scoreBadge.className = "meme-score-pill";
      scoreBadge.textContent = m.score + "/100";
      top.appendChild(catBadge);
      top.appendChild(scoreBadge);

      const frame = document.createElement("div");
      frame.className = "meme-media-frame";
      const img = document.createElement("img");
      img.src = m.local_src;
      img.alt = m.title;
      img.loading = "lazy";
      frame.appendChild(img);

      const textWrap = document.createElement("div");
      const h3 = document.createElement("h3");
      h3.className = "meme-card-title";
      h3.textContent = m.title;
      const whyP = document.createElement("p");
      whyP.className = "meme-card-why";
      whyP.textContent = m.why;
      textWrap.appendChild(h3);
      textWrap.appendChild(whyP);

      const foot = document.createElement("div");
      foot.className = "meme-card-foot";
      const platSpan = document.createElement("span");
      platSpan.textContent = m.platform + (m.creator ? " · @" + m.creator : "");
      const srcLink = document.createElement("a");
      srcLink.href = m.source_url;
      srcLink.target = "_blank";
      srcLink.rel = "noopener";
      srcLink.className = "meme-source-link";
      srcLink.textContent = "source ↗";
      srcLink.addEventListener("click", function (e) {
        e.stopPropagation();
      });
      foot.appendChild(platSpan);
      foot.appendChild(srcLink);

      card.appendChild(top);
      card.appendChild(frame);
      card.appendChild(textWrap);
      card.appendChild(foot);

      card.addEventListener("click", function () {
        openMemeModal(m, card);
      });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openMemeModal(m, card);
        }
      });

      memeGrid.appendChild(card);
    });
  }

  memeFilterPills.forEach(function (pill) {
    pill.addEventListener("click", function () {
      renderMemeVault(pill.getAttribute("data-meme-cat"));
    });
  });

  if (shuffleMemeBtn) {
    shuffleMemeBtn.addEventListener("click", function () {
      const list = getFilteredMemes(activeMemeFilter);
      if (!list.length) return;
      const pick = list[Math.floor(Math.random() * list.length)];
      openMemeModal(pick, shuffleMemeBtn);
    });
  }

  /* ------------------------------------------------------------------------
     10. Work Dossier & Meme Lightbox Modal
     ------------------------------------------------------------------------ */
  const modalData = {
    timeline: {
      tag: "2019 – Present · Midnapore -> Kolkata",
      title: "Full Career, Research & Academic Timeline",
      summary:
        "From Midnapore College undergraduate computer science research to four years of production cybersecurity at Wipro Limited spanning AppSec, DevSecOps, and enterprise IAM architecture.",
      points: [
        "Oct 2025 – Present · Cyber Security Analyst (IAM), Wipro Limited (Kolkata): Designing Saviynt EIC RBAC & SoD policies, Workday-to-Okta JML lifecycle automation, and ServiceNow ITGC audit workflows.",
        "Jun 2022 – Oct 2025 · Cyber Security Analyst (AppSec & DevSecOps), Wipro Limited (Kolkata): Led Checkmarx SAST reviews, application risk assessments, CI/CD security gating, EC-Council CEH v12 (2023) & Qualys VMDR (2024).",
        "2021 – 2023 · Published AI & Vision Researcher: Co-authored 4 peer-reviewed Springer Nature & conference publications in chaotic optimization and biomedical/agricultural clustering.",
        "2019 – 2022 · Bachelor of Computer Applications (BCA), Midnapore College (Autonomous), Vidyasagar University — 81.75%."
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
        "Contextual vulnerability prioritization platform correlating NVD API v2, CISA KEV active exploitation feeds, and MITRE ATT&CK STIX telemetry with evidence-grounded Google Gemini dossiers.",
      points: [
        "Composite risk scoring weight: 35% CVSS base, 30% CISA KEV active exploit signal, 20% asset criticality tier, 15% network exposure.",
        "Ranking correlation validated at Kendall's tau = 0.57 and nDCG@10 = 0.58 across benchmark triage queues.",
        "Citation-checked Gemini threat brief generator summarizing patch urgency and ATT&CK mapping (e.g., T1190 Public-Facing).",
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
        "Adversarial threat modeling workbench evaluating DeepSeek-R1 against OWASP LLM Top 10 vectors (LLM01–LLM10), protected by a dual-filter guardrail, reversible PII tokenizer, and FastAPI bridge.",
      points: [
        "Tested across 40 structured adversarial probes covering direct/indirect prompt injection, chain-of-thought extraction, and data leakage.",
        "Pre-inference & post-inference dual guardrail with TF-IDF logistic regression gate achieving 0% simulated ASR at 0.15ms overhead.",
        "Reversible DLP tokenizer masks emails, keys, and tokens into indexed placeholders prior to model execution.",
        "Mapped directly to OWASP LLM Top 10, NIST AI RMF, and EU AI Act readiness requirements."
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
        "Leading enterprise Identity Governance & Administration operations across Saviynt EIC, Okta Workforce Identity, Workday HR lifecycle sources, and ServiceNow ITGC audit trails.",
      points: [
        "Oversee enterprise governance with Saviynt IGA, building RBAC role models, preventative SoD rules, and periodic access certifications.",
        "Architect and maintain access control frameworks aligned with ITGC principles, embedding least privilege across business units.",
        "Engineer automated Joiner-Mover-Leaver (JML) workflows integrating Workday HR onboarding/transfers/terminations with Okta IAM.",
        "Connect ServiceNow workflows for auditable provisioning trails; partner with HR, IT Ops, and Risk Governance on control gaps."
      ],
      links: [
        { label: "Download Resume PDF", url: "assets/Daipayan_Ghosal_Resume.pdf", download: true }
      ]
    },
    "wipro-appsec": {
      tag: "Wipro Limited · Jun 2022 – Oct 2025 · Kolkata",
      title: "Cyber Security Analyst (AppSec & DevSecOps)",
      summary:
        "Led application security risk assessments, Checkmarx SAST vulnerability reviews, and automated CI/CD security gating across enterprise engineering delivery.",
      points: [
        "Conducted application risk assessments during service onboarding and secure SDLC integration to surface design flaws early.",
        "Evaluated and hardened automated security checks inside CI/CD delivery pipelines.",
        "Executed Static Application Security Testing (SAST) with Checkmarx and guided developers through pragmatic remediation.",
        "Compiled risk metrics and refined AppSec SOPs for regulatory and internal audit readiness."
      ],
      links: [
        { label: "Download Resume PDF", url: "assets/Daipayan_Ghosal_Resume.pdf", download: true }
      ]
    },
    kahon: {
      tag: "Side Project · @kahonstory · Live",
      title: "Kahon Audio Sanctuary",
      summary:
        "Spotify-inspired web audio story player crafted for storytelling channel @kahonstory, syncing catalog metadata, adaptive cover-art palettes, listening progress, and toggleable video playback.",
      points: [
        "Syncs 280+ curated Bengali audio stories across 39 playlists and 540+ audio hours.",
        "Built with TypeScript, React 18, Vite 6, dynamic cover-art color extraction, and Python metadata automation.",
        "Toggle effortlessly between distraction-free audio mode and embedded YouTube playback."
      ],
      links: [
        { label: "Open kahonstory.com", url: "https://kahonstory.com" },
        { label: "YouTube @kahonstory", url: "https://www.youtube.com/@kahonstory" }
      ]
    },
    nirvanair: {
      tag: "Google GenAI Challenge · Live app",
      title: "NirvanAir",
      summary:
        "Hyperlocal air quality and sustainable living advisor blending CPCB NAQI and Open-Meteo atmospheric telemetry with Google Gemini 2.5 Flash recommendations.",
      points: [
        "Models diurnal PM2.5 inversion peaks (06:30 local warnings) alongside WHO air quality threshold guidance.",
        "Interactive spatial views via Leaflet and Recharts backed by a 46-test Vitest + Pytest suite.",
        "Stack: React 19, TypeScript, FastAPI, Gemini 2.5 Flash."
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
        "Bilingual note-taking and technical writing studio combining Tiptap v3 rich text, Avro phonetic transliteration, voice dictation, and syntax highlighting across 35+ languages.",
      points: [
        "Seamlessly mixes English markdown, inline Avro phonetic script, and syntax-highlighted code snippets.",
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
        "Four peer-reviewed Springer Nature & conference publications in computational intelligence alongside enterprise IAM & defensive security credentials.",
      points: [
        "2023 · Springer Neural Comput. Appl. 35(21): Chaotic fitness-dependent quasi-reflected Aquila optimizer for superpixel WBC segmentation (DOI: 10.1007/s00521-023-08486-0).",
        "2022 · Springer CCIS Int. Symp. on AI: Concrete Crack Segmentation Using Histogram Based Fast Clustering and Morphological Operators (DOI: 10.1007/978-3-031-22485-0_28).",
        "2022 · Pleiades / Springer Pattern Recognition 32: Comparative study among clustering techniques for leaf segmentation in rosette plants (DOI: 10.1134/S1054661821040118).",
        "2021 · Univ. of Maribor Press 7th Student CS Conf.: Leaf Segmentation of Rosette Plants using Rough K-Means in CIELab Color Space.",
        "Certs & Education: Saviynt IGA Level 200 Architect (2026), Saviynt IGA Level 100 (2026), Qualys VMDR Specialist (2024), EC-Council CEH v12 (2023), Microsoft SC-200 (In progress), BCA 81.75% Midnapore College (Autonomous)."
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
  const modalList = document.getElementById("modal-list");
  const modalActions = document.getElementById("modal-actions");
  const modalCloseBtn = document.getElementById("modal-close");
  let lastTriggerEl = null;

  function openMemeModal(m, triggerEl) {
    if (!m || !modalBackdrop) return;
    lastTriggerEl = triggerEl || null;
    if (modalTag) modalTag.textContent = m.category_label + " · " + m.score + "/100 match";
    if (modalTitle) modalTitle.textContent = m.title;
    if (modalMediaBox && modalMediaImg) {
      modalMediaImg.src = m.local_src;
      modalMediaImg.alt = m.title;
      modalMediaBox.hidden = false;
    }
    if (modalSummary) modalSummary.textContent = m.why;
    if (modalList) {
      modalList.innerHTML = "";
      [
        "Sarcasm style: " + m.sarcasm_type,
        "Format: " + (m.kind === "template" ? "Canonical meme format / template" : "Verified existing meme post"),
        "Origin: " + m.platform + (m.creator ? " (@" + m.creator + ")" : "") + " · " + m.era,
        "Shareability: " + m.shareability + " · Workplace note: " + m.workplace_safety
      ].forEach(function (line) {
        const li = document.createElement("li");
        li.textContent = line;
        modalList.appendChild(li);
      });
    }
    if (modalActions) {
      modalActions.innerHTML = "";
      const srcBtn = document.createElement("a");
      srcBtn.href = m.source_url;
      srcBtn.target = "_blank";
      srcBtn.rel = "noopener";
      srcBtn.className = "pill-resume-btn";
      srcBtn.textContent = "Open source post ↗";
      modalActions.appendChild(srcBtn);
      if (m.template_url && m.template_url !== m.source_url) {
        const tmplBtn = document.createElement("a");
        tmplBtn.href = m.template_url;
        tmplBtn.target = "_blank";
        tmplBtn.rel = "noopener";
        tmplBtn.className = "mini-link-btn";
        tmplBtn.textContent = "Open template ↗";
        modalActions.appendChild(tmplBtn);
      }
    }
    modalBackdrop.classList.add("is-open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function openModal(id, triggerEl) {
    const item = modalData[id];
    if (!item || !modalBackdrop) return;
    lastTriggerEl = triggerEl || null;

    if (modalMediaBox && modalMediaImg) {
      modalMediaBox.hidden = true;
      modalMediaImg.src = "";
    }
    if (modalTag) modalTag.textContent = item.tag;
    if (modalTitle) modalTitle.textContent = item.title;
    if (modalSummary) modalSummary.textContent = item.summary;

    if (modalList) {
      modalList.innerHTML = "";
      item.points.forEach(function (pt) {
        const li = document.createElement("li");
        li.textContent = pt;
        modalList.appendChild(li);
      });
    }

    if (modalActions) {
      modalActions.innerHTML = "";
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
    .call(document.querySelectorAll(".work-card[data-modal]"))
    .forEach(function (card) {
      card.addEventListener("click", function (e) {
        if (e.target.closest("a")) return;
        openModal(card.getAttribute("data-modal"), card);
      });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openModal(card.getAttribute("data-modal"), card);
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
    if (e.key === "Escape") closeModal();
  });

  renderTimelineChapter(0);
  setFandomChannel("barca");
  renderMemeVault("all");

  /* ------------------------------------------------------------------------
     11. Sticky Bottom Pill "say hi"
     ------------------------------------------------------------------------ */
  const pillSayHi = document.getElementById("pill-say-hi");
  if (pillSayHi) {
    pillSayHi.addEventListener("click", function () {
      const chatPanel = document.getElementById("chat-panel");
      if (chatPanel) chatPanel.scrollIntoView({ behavior: "smooth", block: "center" });
      if (composerInput) {
        window.setTimeout(function () {
          composerInput.focus();
        }, 280);
      }
      copyEmail(null);
    });
  }
})();
