# Daipayan Ghosal — Portfolio & Field Ledger

Personal portfolio, interactive archive shelf, and engineering dossier for **Daipayan Ghosal** (Cyber Security Analyst & IGA Architect at Wipro Limited).

Live site: **[https://daipayanghosal.github.io](https://daipayanghosal.github.io)**

## Design System — DAIPAYAN v1.0

- **Surface strategy**: `light-editorial` primary on **Field Paper (`#F2F0E6`)** and **Mist (`#DDE4DA`)** surfaces, anchored by **Night Forest (`#071B10`)**, **Pine (`#123522`)**, and **Graphite (`#202522`)** contrast panels.
- **Signal accent**: **Signal Green** (`#087C32` on light for WCAG AA contrast, `#00A83B` on dark with `#04170B` ink). Semantic accents Oxide (`#D95736` / `#A6381D`) and Cobalt (`#3157D5`) are used sparingly.
- **Typography**: `Manrope` (600–800 display/headings), `IBM Plex Sans` (400–600 body/UI), `IBM Plex Mono` (400–500 metadata, coordinates, indices, and tabular numerals).
- **Signature motif**: Archival field-ledger rails (`1px` vertical/horizontal rules) and specimen index markers (`01 Bio`, `02 Archive`, `03 Work`).

## Stages

1. **01 Bio (`#stage-hero`)**: Himalayan field backdrop scrimmed in Night Forest, interactive WhatsApp-style chat with prompt chips, email copy, mailto composer, resizable split handle, and bio ledger card with downloadable 2-page A4 CV PDF.
2. **02 Archive (`#stage-shelf`)**: 50-item horizontal panning exhibition shelf (7 personal photos, 3 posters, 40 curated memes), 12 category filters, shuffle, live clock, pan controls, and Night Forest lamp mode.
3. **03 Work (`#stage-work`)**: Sticky Night Forest navigation rail, VulnInvestigator flagship dossier (`8,328 CVEs`, `1,768 KEV`, `Kendall's τ = 0.623`, `nDCG@10 = 0.6448`, CRITIC weights `0.26 / 0.37 / 0.19 / 0.19`), LLM Adversarial Threat Lab (`40` OWASP LLM Top 10 2025 probes), Enterprise IAM/IGA, AppSec/DevSecOps, NirvanAir, ChronoCanvas, `@kahonstory`, 4 Springer/conference publications, and experience/education timeline.

## Local Development

Pure static HTML5, CSS3, and ES6 JavaScript with zero build step:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.
