/* ==========================================================================
   DAIPAYAN GHOSAL — MORPH DECK CONTROLLER & WORKBENCH INTERACTIVITY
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
     2. Copy Email & Contact Form
     ------------------------------------------------------------------------ */
  function copyEmail(triggerEl) {
    function markCopied() {
      showToast("Copied " + EMAIL);
      if (triggerEl) {
        const label = triggerEl.querySelector("[data-copy-label]");
        if (label) {
          label.textContent = "Copied!";
          window.setTimeout(function () {
            label.textContent = "Copy email";
          }, 2200);
        }
      }
    }

    function fallbackExecCopy() {
      const ta = document.createElement("textarea");
      ta.value = EMAIL;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (_err) {
        ok = false;
      }
      document.body.removeChild(ta);
      if (ok) {
        markCopied();
      } else {
        showToast("Email: " + EMAIL);
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(EMAIL).then(markCopied).catch(fallbackExecCopy);
    } else {
      fallbackExecCopy();
    }
  }

  ["btn-hero-copy-email", "btn-footer-copy-email"].forEach(function (id) {
    const btn = document.getElementById(id);
    if (btn) {
      btn.addEventListener("click", function () {
        copyEmail(btn);
      });
    }
  });

  const contactForm = document.getElementById("contact-form");
  const contactMsg = document.getElementById("contact-msg");
  if (contactForm && contactMsg) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const bodyText = contactMsg.value.trim();
      if (!bodyText) {
        contactMsg.focus();
        showToast("Type a quick message or copy " + EMAIL);
        return;
      }
      window.location.href =
        "mailto:" +
        EMAIL +
        "?subject=" +
        encodeURIComponent("Hello Daipayan — saw your portfolio") +
        "&body=" +
        encodeURIComponent(bodyText);
      contactMsg.value = "";
    });
  }

  /* ------------------------------------------------------------------------
     3. View-Transition Morph Engine (Desktop Wheel + Mobile Touch + Keys)
     ------------------------------------------------------------------------ */
  const MORPH_VT_MAP = {
    frame: "morph-stage-frame",
    cta: "morph-cta"
  };

  const slides = Array.prototype.slice.call(document.querySelectorAll(".morph-slide"));
  const navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link[data-go-slide]"));
  const morphDots = Array.prototype.slice.call(document.querySelectorAll(".morph-dot[data-go-slide]"));
  const goButtons = Array.prototype.slice.call(document.querySelectorAll("[data-go-slide]"));
  const prevBtn = document.getElementById("btn-prev-slide");
  const nextBtn = document.getElementById("btn-next-slide");
  const mobileCoordEl = document.getElementById("nav-mobile-coord");
  const viewportEl = document.getElementById("morph-viewport");

  let currentSlideIdx = 0;
  let isMorphing = false;
  let morphCooldownUntil = 0;

  function assignSlideMorphNames(slide) {
    if (!slide) return;
    Object.keys(MORPH_VT_MAP).forEach(function (role) {
      const el = slide.querySelector('[data-morph="' + role + '"]');
      if (el && el.offsetWidth > 0 && el.offsetHeight > 0) {
        el.style.viewTransitionName = MORPH_VT_MAP[role];
      }
    });
  }

  function clearSlideMorphNames(slide) {
    if (!slide) return;
    slide.querySelectorAll("[data-morph]").forEach(function (el) {
      el.style.viewTransitionName = "";
    });
  }

  function syncChromeForSlide(idx) {
    const targetSlide = slides[idx];
    const label = targetSlide ? targetSlide.getAttribute("data-label") || "" : "";
    const numStr = String(idx + 1).padStart(2, "0");
    const totalStr = String(slides.length).padStart(2, "0");

    navLinks.forEach(function (el) {
      el.classList.toggle("is-active", Number(el.getAttribute("data-go-slide")) === idx);
    });
    morphDots.forEach(function (el) {
      el.classList.toggle("is-active", Number(el.getAttribute("data-go-slide")) === idx);
    });
    if (mobileCoordEl) {
      mobileCoordEl.textContent = numStr + " / " + totalStr + " · " + label.toUpperCase();
    }
    if (prevBtn) prevBtn.disabled = idx <= 0;
    if (nextBtn) nextBtn.disabled = idx >= slides.length - 1;

    if (targetSlide && targetSlide.id && window.history && window.history.replaceState) {
      const desiredHash = "#" + targetSlide.id;
      if (window.location.hash !== desiredHash) {
        window.history.replaceState(null, "", desiredHash);
      }
    }
  }

  function goToSlide(targetIdx, options) {
    const opts = options || {};
    const clamped = Math.max(0, Math.min(slides.length - 1, targetIdx));
    if (clamped === currentSlideIdx || isMorphing) return;

    const prevSlide = slides[currentSlideIdx];
    const nextSlide = slides[clamped];
    if (!prevSlide || !nextSlide) return;

    const dir = clamped > currentSlideIdx ? 1 : -1;
    document.documentElement.style.setProperty("--morph-dir", String(dir));
    morphCooldownUntil = performance.now() + 620;

    function applySwitch(useGlideFallback) {
      clearSlideMorphNames(prevSlide);
      prevSlide.classList.remove("is-active", "is-morph-enter");
      prevSlide.hidden = true;

      nextSlide.hidden = false;
      nextSlide.classList.add("is-active");
      const inner = nextSlide.querySelector(".morph-slide-inner");
      if (inner) inner.scrollTop = 0;

      if (useGlideFallback && !REDUCED_MOTION) {
        nextSlide.classList.remove("is-morph-enter");
        void nextSlide.offsetWidth;
        nextSlide.classList.add("is-morph-enter");
      }

      assignSlideMorphNames(nextSlide);
      currentSlideIdx = clamped;
      syncChromeForSlide(clamped);
    }

    if (opts.instant || REDUCED_MOTION || typeof document.startViewTransition !== "function") {
      applySwitch(!opts.instant);
      return;
    }

    // Ensure outgoing elements carry valid view-transition-names before snapshot
    assignSlideMorphNames(prevSlide);
    isMorphing = true;

    const safetyUnlock = window.setTimeout(function () {
      isMorphing = false;
    }, 700);

    try {
      const vt = document.startViewTransition(function () {
        applySwitch(false);
      });
      vt.finished
        .catch(function () {
          /* ignore aborted transitions */
        })
        .finally(function () {
          window.clearTimeout(safetyUnlock);
          isMorphing = false;
        });
    } catch (_err) {
      window.clearTimeout(safetyUnlock);
      isMorphing = false;
      applySwitch(true);
    }
  }

  // Expose helper safely for automated/deep checks without polluting UX
  window.__morphTo = function (idx) {
    goToSlide(idx);
  };

  goButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      goToSlide(Number(btn.getAttribute("data-go-slide")));
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      goToSlide(currentSlideIdx - 1);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      goToSlide(currentSlideIdx + 1);
    });
  }

  function slideCanScrollInternally(deltaY) {
    const activeSlide = slides[currentSlideIdx];
    const inner = activeSlide ? activeSlide.querySelector(".morph-slide-inner") : null;
    if (!inner) return false;
    if (inner.scrollHeight <= inner.clientHeight + 4) return false;
    if (deltaY > 0) {
      return inner.scrollTop + inner.clientHeight < inner.scrollHeight - 4;
    }
    return inner.scrollTop > 4;
  }

  // Desktop Wheel / Trackpad Morph (replaces continuous page scrolling)
  let wheelAccum = 0;
  let wheelResetTimer = null;

  window.addEventListener(
    "wheel",
    function (e) {
      if (modalBackdrop && modalBackdrop.classList.contains("is-open")) return;
      if (e.ctrlKey || e.metaKey) return;
      if (e.target && e.target.closest && e.target.closest("#marquee-viewport") && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        return;
      }

      const primaryDelta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (slideCanScrollInternally(primaryDelta)) return;

      e.preventDefault();
      if (performance.now() < morphCooldownUntil || isMorphing) return;

      wheelAccum += primaryDelta;
      window.clearTimeout(wheelResetTimer);
      wheelResetTimer = window.setTimeout(function () {
        wheelAccum = 0;
      }, 160);

      if (Math.abs(wheelAccum) >= 34) {
        const dir = wheelAccum > 0 ? 1 : -1;
        wheelAccum = 0;
        goToSlide(currentSlideIdx + dir);
      }
    },
    { passive: false }
  );

  // Mobile & Tablet Touch Swipe Morph (both vertical swipe and horizontal swipe)
  let touchStartX = 0;
  let touchStartY = 0;
  let touchInMarquee = false;

  if (viewportEl) {
    viewportEl.addEventListener(
      "touchstart",
      function (e) {
        if (!e.touches || e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchInMarquee = Boolean(e.target && e.target.closest && e.target.closest("#marquee-viewport"));
      },
      { passive: true }
    );

    viewportEl.addEventListener(
      "touchend",
      function (e) {
        if (!e.changedTouches || !e.changedTouches.length) return;
        if (modalBackdrop && modalBackdrop.classList.contains("is-open")) return;
        if (performance.now() < morphCooldownUntil || isMorphing) return;

        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;

        if (!touchInMarquee && Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.15) {
          goToSlide(currentSlideIdx + (dx < 0 ? 1 : -1));
          return;
        }

        if (Math.abs(dy) > 42 && Math.abs(dy) >= Math.abs(dx)) {
          const dir = dy < 0 ? 1 : -1;
          if (!slideCanScrollInternally(dir)) {
            goToSlide(currentSlideIdx + dir);
          }
        }
      },
      { passive: true }
    );
  }

  // Keyboard Navigation
  document.addEventListener("keydown", function (e) {
    if (modalBackdrop && modalBackdrop.classList.contains("is-open")) return;
    const tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === "ArrowRight") {
      e.preventDefault();
      goToSlide(currentSlideIdx + 1);
    } else if (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      goToSlide(currentSlideIdx - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      goToSlide(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goToSlide(slides.length - 1);
    }
  });

  function resolveHashToIndex() {
    const h = window.location.hash;
    if (!h) return 0;
    const idx = slides.findIndex(function (s) {
      return "#" + s.id === h;
    });
    return idx >= 0 ? idx : 0;
  }

  window.addEventListener("hashchange", function () {
    const idx = resolveHashToIndex();
    if (idx !== currentSlideIdx) goToSlide(idx);
  });

  // Initial slide hydration + prevent any document body scroll drift
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  const startIdx = resolveHashToIndex();
  slides.forEach(function (s, i) {
    const active = i === startIdx;
    s.hidden = !active;
    s.classList.toggle("is-active", active);
  });
  currentSlideIdx = startIdx;
  syncChromeForSlide(startIdx);
  window.requestAnimationFrame(function () {
    assignSlideMorphNames(slides[currentSlideIdx]);
  });

  /* ------------------------------------------------------------------------
     4. Selected Systems Master-Detail Morph Workbench (Slide 03)
     ------------------------------------------------------------------------ */
  const sysTabs = Array.prototype.slice.call(document.querySelectorAll(".sys-tab[data-sys-idx]"));
  const sysPanels = Array.prototype.slice.call(document.querySelectorAll(".sys-detail-panel[data-sys-panel]"));
  const inspectActiveBtn = document.getElementById("btn-inspect-active-sys");
  let activeSysIdx = 0;

  function switchSystemPanel(idx) {
    if (idx === activeSysIdx || !sysPanels[idx]) return;

    function updatePanel() {
      sysTabs.forEach(function (tab, i) {
        const sel = i === idx;
        tab.classList.toggle("is-selected", sel);
        tab.setAttribute("aria-selected", sel ? "true" : "false");
      });
      sysPanels.forEach(function (panel, i) {
        const show = i === idx;
        const surface = panel.querySelector(".plate-preview-surface");
        if (surface) {
          surface.style.viewTransitionName = show ? "morph-sys-surface" : "";
        }
        panel.hidden = !show;
        panel.classList.toggle("is-active", show);
      });
      if (inspectActiveBtn && sysTabs[idx]) {
        inspectActiveBtn.setAttribute("data-modal", sysTabs[idx].getAttribute("data-modal-key") || "threat-lab");
      }
      activeSysIdx = idx;
    }

    if (REDUCED_MOTION || typeof document.startViewTransition !== "function") {
      updatePanel();
      return;
    }

    const currSurface = sysPanels[activeSysIdx] && sysPanels[activeSysIdx].querySelector(".plate-preview-surface");
    if (currSurface) currSurface.style.viewTransitionName = "morph-sys-surface";
    try {
      document.startViewTransition(updatePanel);
    } catch (_err) {
      updatePanel();
    }
  }

  sysTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      switchSystemPanel(Number(tab.getAttribute("data-sys-idx")));
    });
  });

  /* ------------------------------------------------------------------------
     5. Grabbable / Momentum Official Stack Marquee Ticker (Slide 01)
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
      if (!REDUCED_MOTION && currentSlideIdx === 0) {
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
     6. Case Study, Career & Publication DOI Dossier Modal
     ------------------------------------------------------------------------ */
  const workModalData = {
    vulninvestigator: {
      tag: "Threat Intelligence · Live Web App",
      title: "VulnInvestigator",
      summary:
        "Contextual vulnerability prioritization correlating NVD API v2, CISA KEV active exploitation feeds, and MITRE ATT&CK STIX 2.1 telemetry with evidence-grounded Google Gemini & Ollama RAG dossiers.",
      points: [
        "Multi-factor ranking model: 35% CVSS base, 30% CISA KEV active exploit signal, 20% asset criticality tier, 15% exposure.",
        "Benchmark validation: Kendall's tau = 0.5701 and nDCG@10 = 0.5765 across triage queues.",
        "Automated heuristic citation validator checking LLM threat hypotheses against live CVEs, hostnames, MITRE ATT&CK techniques, and SIEM telemetry.",
        "Stack: Python 3.12, React 19, TypeScript, Gemini & Ollama RAG."
      ],
      links: [
        { label: "Open live app", url: "https://daipayanghosal.github.io/VulnInvestigator/" },
        { label: "GitHub repo", url: "https://github.com/daipayanghosal/VulnInvestigator" }
      ]
    },
    "threat-lab": {
      tag: "AI Red & Blue Team · Open Source",
      title: "LLM Security & Adversarial Threat Modeling Lab",
      summary:
        "Adversarial threat modeling workbench evaluating DeepSeek R1 across isolated local Ollama runtimes against OWASP LLM Top 10 vectors (LLM01–LLM10), protected by dual-filter guardrails and PII tokenization.",
      points: [
        "Stress-tested prompt boundaries, jailbreak resilience, and agentic prompt-injection vectors (OWASP LLM01) across 40 probes.",
        "Dual-filter semantic classification guardrail with TF-IDF logistic gate achieving 0% simulated ASR at 0.15ms overhead.",
        "Reversible DLP PII tokenizer (LLM06) & compliance mappings for OWASP LLM Top 10, NIST AI RMF, and EU AI Act tiers."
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
      title: "Cyber Security Analyst — Identity & Access Governance (IAM)",
      summary:
        "Leading enterprise Identity Governance & Administration operations across Saviynt IGA (L100 & L200), Okta IAM, Workday HCM sources, and ServiceNow ITSM audit trails.",
      points: [
        "Access Risk Remediation & Least Privilege: Detected and mitigated enterprise access-control gaps, embedding Zero Standing Privileges and ITGC enforcement.",
        "IGA Architecture & Preventative SoD: Architected dynamic RBAC/ABAC models, preventative Segregation of Duties rules, and access certifications.",
        "Automated JML & Verifiable Audit Trails: Engineered Joiner-Mover-Leaver workflows linking Workday HCM, Okta IAM, and ServiceNow ITSM."
      ],
      links: [{ label: "Download Resume PDF", url: "assets/Daipayan_Ghosal_Resume.pdf", download: true }]
    },
    "wipro-appsec": {
      tag: "Wipro Limited · Jun 2022 – Oct 2025 · Kolkata",
      title: "Cyber Security Analyst — Application Security (AppSec & DevSecOps)",
      summary:
        "Led application security risk assessments, Checkmarx SAST reviews, manual source code reviews, and CI/CD security gating across enterprise engineering delivery.",
      points: [
        "Executed Checkmarx SAST and manual source code reviews to identify exploitable bugs and guide developers through remediation.",
        "Spearheaded early-stage application risk assessments and Secure SDLC gates during onboarding.",
        "Compiled vulnerability metrics, SLA tracking, and refined AppSec Standard Operating Procedures (SOPs)."
      ],
      links: [{ label: "Download Resume PDF", url: "assets/Daipayan_Ghosal_Resume.pdf", download: true }]
    },
    nirvanair: {
      tag: "Security-Hardened GenAI Platform · 46 Tests Passing",
      title: "NirvanAir",
      summary:
        "Full-stack GenAI hyperlocal air quality platform enforcing server-side API secret isolation, strict CORS, CWE-209 / CWE-79 protections, and 46 automated tests (28 Vitest + 18 Pytest).",
      points: [
        "Combines CPCB NAQI and Open-Meteo telemetry with Google Gemini 2.5 Flash recommendations.",
        "Zero client bundle API secret leakage with automated test verification across frontend and FastAPI routes."
      ],
      links: [
        { label: "Open live app", url: "https://daipayanghosal.github.io/NirvanAir/" },
        { label: "GitHub repo", url: "https://github.com/daipayanghosal/NirvanAir" }
      ]
    },
    chronocanvas: {
      tag: "Bilingual Creator Workspace · Vercel",
      title: "ChronoCanvas",
      summary:
        "Bilingual note-taking and technical writing studio combining Tiptap v3 rich text, Avro phonetic transliteration, voice dictation, and syntax highlighting across 35+ languages.",
      points: [
        "Mixes English technical documentation, inline Avro Bengali phonetics, and highlighted syntax blocks seamlessly.",
        "Built with Next.js, TypeScript, Tiptap v3, and Tailwind CSS."
      ],
      links: [
        { label: "Open ChronoCanvas", url: "https://studio-beta-nine-42.vercel.app" },
        { label: "GitHub repo", url: "https://github.com/daipayanghosal/studio" }
      ]
    },
    timeline: {
      tag: "2019 – Present · BITS Pilani & Wipro WILP",
      title: "Full Career, Research & Academic Timeline",
      summary:
        "Continuous progression from Midnapore College undergraduate research to Wipro enterprise AppSec & IAM architecture alongside M.Tech studies at BITS Pilani.",
      points: [
        "Oct 2025 – Present · Cyber Security Analyst (IAM), Wipro Limited: Saviynt EIC, Okta JML, Workday HCM, ServiceNow ITGC.",
        "Jun 2022 – Oct 2025 · Cyber Security Analyst (AppSec & DevSecOps), Wipro Limited: Checkmarx SAST, CI/CD security gating, C|EH v12 & Qualys VMDR.",
        "2023 – 2027 · Master of Technology (M.Tech · WILP), Birla Institute of Technology & Science, Pilani (Ongoing).",
        "2021 – 2023 · 4 Peer-Reviewed AI & Computer Vision Publications in Springer Nature & international proceedings.",
        "2019 – 2022 · Bachelor of Computer Applications (BCA), Midnapore College (Autonomous) — 81.75%."
      ],
      links: [
        { label: "Download Resume PDF", url: "assets/Daipayan_Ghosal_Resume.pdf", download: true },
        { label: "Google Scholar Profile", url: "https://scholar.google.com/citations?user=eT3-swYAAAAJ" }
      ]
    },
    research: {
      tag: "4 Peer-Reviewed Publications · Applied ML",
      title: "Published Research & Verified DOIs",
      summary:
        "Co-authored four peer-reviewed journal and international conference publications spanning chaotic metaheuristic optimization and unsupervised computer vision segmentation.",
      points: [
        "[01] Chaotic fitness-dependent quasi-reflected Aquila optimizer for superpixel based white blood cell segmentation. Neural Computing and Applications (Springer), 35(21), 15315–15332 (2023). DOI: 10.1007/s00521-023-08486-0",
        "[02] Concrete Crack Segmentation Using Histogram Based Fast Clustering and Morphological Operators. Int. Symp. on AI (Springer CCIS), pp. 305–313 (2022). DOI: 10.1007/978-3-031-22485-0_28",
        "[03] A comparative study among clustering techniques for leaf segmentation in rosette plants. Pattern Recognition and Image Analysis (Pleiades / Springer), 32(1), 129–141 (2022). DOI: 10.1134/S1054661821040118",
        "[04] Leaf Segmentation of Rosette Plants using Rough K-Means in CIELab Color Space. Proc. 7th Student Computer Science Research Conf. (StuCoSReC), p. 19 (2021). DOI: 10.18690/978-961-286-516-0.5"
      ],
      links: [
        { label: "Google Scholar profile", url: "https://scholar.google.com/citations?user=eT3-swYAAAAJ" },
        { label: "Springer Aquila Paper", url: "https://doi.org/10.1007/s00521-023-08486-0" },
        { label: "Download Resume PDF", url: "assets/Daipayan_Ghosal_Resume.pdf", download: true }
      ]
    }
  };

  const modalBackdrop = document.getElementById("work-modal");
  const modalTag = document.getElementById("modal-tag");
  const modalTitle = document.getElementById("modal-title");
  const modalSummary = document.getElementById("modal-summary");
  const modalList = document.getElementById("modal-points");
  const modalActions = document.getElementById("modal-links");
  const modalCloseBtn = document.getElementById("modal-close");
  let lastTriggerEl = null;

  function openModal(id, triggerEl) {
    const item = workModalData[id];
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
        a.className = idx === 0 ? "btn-signal" : "btn-outline";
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

  Array.prototype.slice.call(document.querySelectorAll("[data-modal]")).forEach(function (trigger) {
    trigger.addEventListener("click", function (e) {
      if (e.target.closest("a")) return;
      openModal(trigger.getAttribute("data-modal"), trigger);
    });
    trigger.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal(trigger.getAttribute("data-modal"), trigger);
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
})();
