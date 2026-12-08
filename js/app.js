/* ==========================================================================
   PORTFOLIO INTERACTIVITY — CHAT, BACKDROPS, SPLIT VIEW, WORK/PLAY BENTO
   ========================================================================== */

(function () {
  "use strict";

  const EMAIL = "daipayanghosal@outlook.com";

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
      if (resizer.setPointerCapture) {
        resizer.setPointerCapture(e.pointerId);
      }
    });

    resizer.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      updateSplit(e.clientX);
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
     4. WhatsApp Chat Stream, Copy Email, Quick Q&A & Composer
     ------------------------------------------------------------------------ */
  const chatStream = document.getElementById("chat-stream");
  const copyEmailBtn = document.getElementById("btn-chat-copy-email");
  const reactBtn = document.getElementById("btn-chat-react");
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

  if (reactBtn) {
    const icons = ["+", "ok", "<3"];
    let reactIdx = 0;
    reactBtn.addEventListener("click", function () {
      reactIdx = (reactIdx + 1) % icons.length;
      reactBtn.textContent = icons[reactIdx];
      showToast("Reacted to chat");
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
    if (!chatStream) return;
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
      '<div class="chat-bubble"><div class="typing-dots" aria-label="typing"><span></span><span></span><span></span></div></div>';
    chatStream.appendChild(typingRow);
    scrollChatBottom();

    window.setTimeout(function () {
      if (typingRow.parentNode) {
        typingRow.parentNode.removeChild(typingRow);
      }
      replies.forEach(function (msg, idx) {
        window.setTimeout(function () {
          appendChatBubble("in", msg);
        }, idx * 220);
      });
    }, 380);
  }

  const promptResponses = {
    about: [
      "ghatal -> midnapore (BCA 81.75%, Midnapore College) -> kolkata (Wipro since Jun 2022).",
      "started with broken PCs and POGO M.A.D, ended up wiring Saviynt EIC, Okta JML & LLM guardrails."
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
      "plus 4 peer-reviewed Springer & IEEE papers in vision & clustering."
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
     5. Corner Football Prop
     ------------------------------------------------------------------------ */
  const football = document.getElementById("prop-football");
  if (football) {
    const lines = [
      "ghatal maidan mid-field energy.",
      "clean tackles & zero unauthorized logins.",
      "i have a bright future. behind a paywall.",
      "still waiting for POGO M.A.D to sponsor me."
    ];
    let fbIdx = 0;
    football.addEventListener("click", function () {
      football.classList.add("is-kicked");
      showToast(lines[fbIdx % lines.length]);
      fbIdx += 1;
      window.setTimeout(function () {
        football.classList.remove("is-kicked");
      }, 320);
    });
  }

  /* ------------------------------------------------------------------------
     6. All Work <-> Some Play Arcade Switcher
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
        ? "6 unencrypted side quests"
        : "8 shipped systems & credentials";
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
     7. Some Play Interactive Jokes
     ------------------------------------------------------------------------ */
  const promoBtn = document.getElementById("btn-paywall-promo");
  if (promoBtn) {
    const promoStates = [
      "status: 402 payment required",
      "error: promo code CHAI_PLZ expired in 2012",
      "error: wallet currently encrypted too",
      "hint: send offer letter to bypass paywall"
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
      "> trying passphrase 'chai_biscuit'... failed (padding oracle)",
      "> trying passphrase 'ctrl_alt_del'... failed (access denied)",
      "> trying passphrase 'sunday_football'... partial key accepted",
      "> result: still encrypted. vibes intact."
    ];
    let bIdx = 0;
    bruteBtn.addEventListener("click", function () {
      bruteOut.textContent = attempts[bIdx % attempts.length];
      bIdx += 1;
    });
  }

  /* ------------------------------------------------------------------------
     8. Work Dossier Modal
     ------------------------------------------------------------------------ */
  const modalData = {
    vulninvestigator: {
      tag: "Threat intelligence · Live web app",
      title: "VulnInvestigator",
      summary:
        "Contextual vulnerability prioritization platform correlating NVD CVE API v2, CISA KEV active exploitation feeds, and MITRE ATT&CK STIX telemetry with evidence-grounded Google Gemini dossiers.",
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
  const modalSummary = document.getElementById("modal-summary");
  const modalList = document.getElementById("modal-list");
  const modalActions = document.getElementById("modal-actions");
  const modalCloseBtn = document.getElementById("modal-close");
  let lastTriggerEl = null;

  function openModal(id, triggerEl) {
    const item = modalData[id];
    if (!item || !modalBackdrop) return;
    lastTriggerEl = triggerEl || null;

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
    if (lastTriggerEl && lastTriggerEl.focus) {
      lastTriggerEl.focus();
    }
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

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeModal);
  }
  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", function (e) {
      if (e.target === modalBackdrop) closeModal();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal();
  });

  /* ------------------------------------------------------------------------
     9. Sticky Bottom Pill "say hi"
     ------------------------------------------------------------------------ */
  const pillSayHi = document.getElementById("pill-say-hi");
  if (pillSayHi) {
    pillSayHi.addEventListener("click", function () {
      const chatPanel = document.getElementById("chat-panel");
      if (chatPanel) {
        chatPanel.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      if (composerInput) {
        window.setTimeout(function () {
          composerInput.focus();
        }, 280);
      }
      copyEmail(null);
    });
  }
})();
