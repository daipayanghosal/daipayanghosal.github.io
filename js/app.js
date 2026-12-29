/* ==========================================================================
   DAIPAYAN GHOSAL — CLEAN ARCHITECTURAL INTERACTIVITY
   ========================================================================== */

(function () {
  "use strict";

  const EMAIL = "daipayanghosal@outlook.com";
  const REDUCED_MOTION =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Toast Notification Helper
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
     2. Copy Email Buttons & Contact Form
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
     3. Active Sticky Navbar Link Tracking + Card Reveal on Scroll
     ------------------------------------------------------------------------ */
  const navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link[href^='#']"));
  const sectionTargets = navLinks
    .map(function (lnk) {
      return document.querySelector(lnk.getAttribute("href"));
    })
    .filter(Boolean);

  if (window.IntersectionObserver && sectionTargets.length) {
    const navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const id = "#" + entry.target.id;
          navLinks.forEach(function (lnk) {
            lnk.classList.toggle("is-active", lnk.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-25% 0px -60% 0px" }
    );
    sectionTargets.forEach(function (sec) {
      navObserver.observe(sec);
    });
  }

  const revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal-card"));
  function revealPassedOrVisible() {
    const cutoff = (window.innerHeight || 900) + 60;
    revealEls.forEach(function (el) {
      if (el.classList.contains("is-revealed")) return;
      if (el.getBoundingClientRect().top <= cutoff) {
        el.classList.add("is-revealed");
      }
    });
  }

  if (REDUCED_MOTION || !window.IntersectionObserver) {
    revealEls.forEach(function (el) {
      el.classList.add("is-revealed");
    });
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px 80px 0px", threshold: 0.01 }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
    window.addEventListener("scroll", revealPassedOrVisible, { passive: true });
    window.addEventListener("hashchange", revealPassedOrVisible);
    window.addEventListener("load", revealPassedOrVisible);
    revealPassedOrVisible();
  }

  /* ------------------------------------------------------------------------
     4. Grabbable / Momentum Canary Yellow Logo Marquee Ticker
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
     5. Case Study, Career & Publication DOI Dossier Modal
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
        a.className = idx === 0 ? "btn-dark" : "btn-secondary";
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

  Array.prototype.slice.call(document.querySelectorAll("[data-modal]")).forEach(function (card) {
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
})();
