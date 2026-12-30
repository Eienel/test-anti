/* ==========================================================================
   XPLO // Interactive Matching Engine, Depth Visualizer & Motion System
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Curated Solana Institutional Market Makers & Active Protocol Mandates
     ------------------------------------------------------------------------ */

  const MARKET_MAKERS = [
    {
      id: "MM-01",
      name: "Kestrel Quantitative",
      summary: "Sub-20ms Jito-colocated desk focused on high-throughput Solana spot books and token launches.",
      categories: ["spot", "lst"],
      venues: ["Jupiter", "Raydium", "Phoenix", "Meteora"],
      tiers: ["mid", "inst"],
      structures: ["retainer", "option"],
      depth2Pct: "$2.4M",
      uptime: "99.96%",
      latency: "16ms Shreds",
      avgSpread: "0.06%",
      minTerm: "6 Months",
      hq: "Zurich / Singapore"
    },
    {
      id: "MM-02",
      name: "Aurelia Liquidity Desk",
      summary: "Institutional perpetuals and cross-margin liquidity provider specializing in Drift and Phoenix orderbooks.",
      categories: ["perps", "spot"],
      venues: ["Drift", "Phoenix", "Jupiter"],
      tiers: ["inst", "mid"],
      structures: ["retainer", "feeshare"],
      depth2Pct: "$4.8M",
      uptime: "99.98%",
      latency: "14ms Colocated",
      avgSpread: "0.05%",
      minTerm: "12 Months",
      hq: "London / Chicago"
    },
    {
      id: "MM-03",
      name: "Boreal Flow",
      summary: "Peg-defense and tight-range concentrated liquidity specialist for Solana stablecoins, RWA treasuries, and LSTs.",
      categories: ["stable", "lst"],
      venues: ["Orca", "Raydium", "Meteora", "Jupiter"],
      tiers: ["mid", "inst", "seed"],
      structures: ["retainer", "feeshare"],
      depth2Pct: "$3.1M",
      uptime: "99.95%",
      latency: "21ms RPC Mesh",
      avgSpread: "0.03%",
      minTerm: "6 Months",
      hq: "Toronto / Zug"
    },
    {
      id: "MM-04",
      name: "Vektor Labs",
      summary: "Emerging protocol partner offering transparent option-aligned inventory support for TGE and early SPL markets.",
      categories: ["spot", "perps"],
      venues: ["Raydium", "Meteora", "Jupiter", "Orca"],
      tiers: ["seed", "mid"],
      structures: ["option", "retainer"],
      depth2Pct: "$920K",
      uptime: "99.91%",
      latency: "24ms Dedicated",
      avgSpread: "0.11%",
      minTerm: "3 Months",
      hq: "New York / Amsterdam"
    },
    {
      id: "MM-05",
      name: "Meridian Trading",
      summary: "Multi-venue automated arbitrage and inventory balancing desk with deep USDC reserves on Solana Mainnet.",
      categories: ["spot", "stable", "perps"],
      venues: ["Jupiter", "Phoenix", "Orca", "Drift", "Raydium"],
      tiers: ["inst", "mid"],
      structures: ["retainer", "option", "feeshare"],
      depth2Pct: "$5.2M",
      uptime: "99.97%",
      latency: "15ms Jito Direct",
      avgSpread: "0.05%",
      minTerm: "9 Months",
      hq: "Singapore / Tokyo"
    },
    {
      id: "MM-06",
      name: "Solstice Capital Markets",
      summary: "Boutique quant desk dedicated exclusively to Solana DeFi primitives, LST pegs, and structured yield pairs.",
      categories: ["lst", "spot", "stable"],
      venues: ["Meteora", "Orca", "Jupiter", "Raydium"],
      tiers: ["seed", "mid"],
      structures: ["feeshare", "option"],
      depth2Pct: "$1.15M",
      uptime: "99.93%",
      latency: "19ms Staked RPC",
      avgSpread: "0.09%",
      minTerm: "6 Months",
      hq: "Berlin / Dubai"
    }
  ];

  const PROTOCOL_MANDATES = [
    {
      id: "PR-104",
      name: "Kora Perpetuals",
      summary: "Seeking two institutional desks to seed SOL-PERP and ETH-PERP orderbooks ahead of mainnet v2 migration.",
      categories: ["perps"],
      venues: ["Drift", "Phoenix", "Jupiter"],
      tiers: ["inst", "mid"],
      structures: ["feeshare", "retainer"],
      depth2Pct: "$3.0M Target",
      uptime: "99.90% SLA",
      latency: "< 25ms Req",
      avgSpread: "0.08% Max",
      minTerm: "12 Months",
      hq: "Audit: OtterSec"
    },
    {
      id: "PR-108",
      name: "Helios USD (hUSD)",
      summary: "Treasury-backed Solana stablecoin requiring tight 3bps peg liquidity across Orca Whirlpools and Meteora pools.",
      categories: ["stable"],
      venues: ["Orca", "Meteora", "Jupiter"],
      tiers: ["inst", "mid"],
      structures: ["retainer"],
      depth2Pct: "$5.0M Target",
      uptime: "99.95% SLA",
      latency: "< 30ms Req",
      avgSpread: "0.03% Max",
      minTerm: "12 Months",
      hq: "Audit: Neodyme"
    },
    {
      id: "PR-112",
      name: "Strata Staked SOL",
      summary: "Liquid staking protocol onboarding a primary desk for secondary market peg stability and instant unstake routing.",
      categories: ["lst", "spot"],
      venues: ["Jupiter", "Raydium", "Orca"],
      tiers: ["mid"],
      structures: ["retainer", "feeshare"],
      depth2Pct: "$1.8M Target",
      uptime: "99.92% SLA",
      latency: "< 25ms Req",
      avgSpread: "0.06% Max",
      minTerm: "6 Months",
      hq: "Audit: Trail of Bits"
    },
    {
      id: "PR-119",
      name: "Talisman Compute",
      summary: "DePIN GPU network launching SPL governance token. Looking for clean token-loan liquidity across Raydium and Phoenix.",
      categories: ["spot"],
      venues: ["Raydium", "Phoenix", "Jupiter"],
      tiers: ["seed", "mid"],
      structures: ["option", "retainer"],
      depth2Pct: "$850K Target",
      uptime: "99.85% SLA",
      latency: "< 40ms Req",
      avgSpread: "0.15% Max",
      minTerm: "6 Months",
      hq: "Audit: Sec3"
    }
  ];

  /* ------------------------------------------------------------------------
     2. Application State
     ------------------------------------------------------------------------ */

  const state = {
    mode: "protocol", // "protocol" = find MMs, "mm" = browse protocol mandates
    category: "all",
    venues: new Set(["Jupiter", "Raydium"]),
    tier: "mid",
    structure: "all",
    bookMode: "post" // "pre" or "post"
  };

  /* ------------------------------------------------------------------------
     3. DOM References
     ------------------------------------------------------------------------ */

  const siteHeader = document.getElementById("siteHeader");
  const slotCounter = document.getElementById("slotCounter");
  const roleToggle = document.getElementById("roleToggle");
  const modeProtocolBtn = document.getElementById("modeProtocolBtn");
  const modeMmBtn = document.getElementById("modeMmBtn");
  const categorySelect = document.getElementById("categorySelect");
  const structureSelect = document.getElementById("structureSelect");
  const venueChips = document.querySelectorAll("#venueChips .chip");
  const tierChips = document.querySelectorAll("#tierChips .chip");
  const resultsList = document.getElementById("resultsList");
  const resultCountLabel = document.getElementById("resultCountLabel");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");

  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalEyebrow = document.getElementById("modalEyebrow");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalCloseBtn = document.getElementById("modalCloseBtn");

  /* ------------------------------------------------------------------------
     4. Live Solana Slot Ticker (400ms cadence)
     ------------------------------------------------------------------------ */

  let currentSlot = 312849104;
  setInterval(() => {
    currentSlot += 1;
    if (slotCounter) {
      slotCounter.textContent = currentSlot.toLocaleString("en-US");
    }
  }, 400);

  /* ------------------------------------------------------------------------
     5. Adaptive Header Theme on Scroll + Subtle Hero Parallax
     ------------------------------------------------------------------------ */

  const themedSections = Array.from(document.querySelectorAll("section[data-theme]"));
  const heroImage = document.getElementById("heroImage");

  function updateScrollEffects() {
    const scrollY = window.scrollY;
    const headerOffset = 68;

    // Detect which section sits behind the fixed header
    let activeTheme = "dark";
    for (const sec of themedSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= headerOffset && rect.bottom > headerOffset) {
        activeTheme = sec.dataset.theme;
        break;
      }
    }
    siteHeader.classList.toggle("is-light", activeTheme === "light");

    // Subtle Apple-style hardware parallax on hero studio photo
    if (heroImage && scrollY < 900) {
      const shift = Math.min(scrollY * 0.045, 36);
      const scale = 1.01 + Math.min(scrollY * 0.00008, 0.05);
      heroImage.style.transform = `translate3d(0, ${shift}px, 0) scale(${scale})`;
    }
  }

  window.addEventListener("scroll", updateScrollEffects, { passive: true });
  updateScrollEffects();

  /* ------------------------------------------------------------------------
     6. Scroll Reveal Observer & Metric Count-Up Motion
     ------------------------------------------------------------------------ */

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          const counterEl = entry.target.querySelector("[data-count-target]");
          if (counterEl && !counterEl.dataset.counted) {
            counterEl.dataset.counted = "true";
            animateCount(counterEl);
          }
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
  );

  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  function animateCount(el) {
    const target = parseFloat(el.dataset.countTarget);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const decimals = String(target).includes(".") ? String(target).split(".")[1].length : 0;
    const duration = 900;
    const start = performance.now();

    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      const val = (target * eased).toFixed(decimals);
      el.textContent = `${prefix}${val}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(frame);
      }
    }
    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------------
     7. Matching Engine Scoring & Rendering
     ------------------------------------------------------------------------ */

  function computeMatchScore(item) {
    let score = 68;

    if (state.category === "all" || item.categories.includes(state.category)) {
      score += 12;
    } else {
      score -= 14;
    }

    if (state.venues.size > 0) {
      let overlap = 0;
      state.venues.forEach((v) => {
        if (item.venues.includes(v)) overlap += 1;
      });
      score += Math.round((overlap / state.venues.size) * 14);
    } else {
      score += 10;
    }

    if (state.tier === "all" || item.tiers.includes(state.tier)) {
      score += 4;
    } else {
      score -= 8;
    }

    if (state.structure === "all" || item.structures.includes(state.structure)) {
      score += 2;
    } else {
      score -= 6;
    }

    return Math.max(54, Math.min(99, score));
  }

  function renderMatches() {
    const source = state.mode === "protocol" ? MARKET_MAKERS : PROTOCOL_MANDATES;

    const scored = source
      .map((item) => ({ ...item, score: computeMatchScore(item) }))
      .sort((a, b) => b.score - a.score);

    const entityLabel = state.mode === "protocol" ? "VETTED SOLANA DESKS" : "ACTIVE PROTOCOL MANDATES";
    resultCountLabel.textContent = `SHOWING ${scored.length} ${entityLabel}`;

    resultsList.innerHTML = scored
      .map((item, idx) => {
        const venueText = item.venues.slice(0, 4).join(" / ");
        const ctaText = state.mode === "protocol" ? "Inspect Dossier" : "View Mandate";
        const badgeText = state.mode === "protocol" ? "ON-CHAIN VERIFIED" : "TREASURY VERIFIED";

        return `
          <article class="match-card" style="animation-delay: ${idx * 45}ms">
            <div>
              <div class="card-meta-row">
                <span class="serial-tag">${item.id} // ${item.hq}</span>
                <span class="verified-mark">${badgeText}</span>
              </div>
              <h3 class="card-title">${item.name}</h3>
              <p class="card-desc">${item.summary}</p>
              <div class="card-specs">
                <div class="spec-item">
                  <span class="spec-key">Depth (+/-2%)</span>
                  <span class="spec-val">${item.depth2Pct}</span>
                </div>
                <div class="spec-item">
                  <span class="spec-key">Uptime</span>
                  <span class="spec-val">${item.uptime}</span>
                </div>
                <div class="spec-item">
                  <span class="spec-key">Spread</span>
                  <span class="spec-val">${item.avgSpread}</span>
                </div>
                <div class="spec-item">
                  <span class="spec-key">Venues</span>
                  <span class="spec-val">${venueText}</span>
                </div>
              </div>
            </div>
            <div class="card-right">
              <div class="match-score-box">
                <div class="score-number">${item.score}%</div>
                <div class="score-caption">FIT INDEX</div>
              </div>
              <button
                type="button"
                class="btn btn-dark btn-sm inspect-btn"
                data-item-id="${item.id}"
              >
                ${ctaText}
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    // Bind dossier buttons
    resultsList.querySelectorAll(".inspect-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.itemId;
        const found = source.find((x) => x.id === id);
        if (found) openDossierModal(found);
      });
    });
  }

  /* Matching Filter Event Listeners */
  modeProtocolBtn.addEventListener("click", () => {
    state.mode = "protocol";
    roleToggle.dataset.mode = "protocol";
    modeProtocolBtn.classList.add("is-active");
    modeProtocolBtn.setAttribute("aria-selected", "true");
    modeMmBtn.classList.remove("is-active");
    modeMmBtn.setAttribute("aria-selected", "false");
    renderMatches();
  });

  modeMmBtn.addEventListener("click", () => {
    state.mode = "mm";
    roleToggle.dataset.mode = "mm";
    modeMmBtn.classList.add("is-active");
    modeMmBtn.setAttribute("aria-selected", "true");
    modeProtocolBtn.classList.remove("is-active");
    modeProtocolBtn.setAttribute("aria-selected", "false");
    renderMatches();
  });

  categorySelect.addEventListener("change", (e) => {
    state.category = e.target.value;
    renderMatches();
  });

  structureSelect.addEventListener("change", (e) => {
    state.structure = e.target.value;
    renderMatches();
  });

  venueChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const venue = chip.dataset.venue;
      if (state.venues.has(venue)) {
        state.venues.delete(venue);
        chip.classList.remove("is-selected");
      } else {
        state.venues.add(venue);
        chip.classList.add("is-selected");
      }
      renderMatches();
    });
  });

  tierChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      tierChips.forEach((c) => c.classList.remove("is-selected"));
      chip.classList.add("is-selected");
      state.tier = chip.dataset.tier;
      renderMatches();
    });
  });

  resetFiltersBtn.addEventListener("click", () => {
    state.category = "all";
    state.structure = "all";
    state.tier = "all";
    state.venues = new Set(["Jupiter", "Raydium"]);

    categorySelect.value = "all";
    structureSelect.value = "all";
    tierChips.forEach((c) => c.classList.toggle("is-selected", c.dataset.tier === "all"));
    venueChips.forEach((c) => c.classList.toggle("is-selected", state.venues.has(c.dataset.venue)));
    renderMatches();
  });

  renderMatches();

  /* ------------------------------------------------------------------------
     8. Monochrome Orderbook Depth Curve Visualizer (Canvas Animation)
     ------------------------------------------------------------------------ */

  const depthCanvas = document.getElementById("depthCanvas");
  const bookPreBtn = document.getElementById("bookPreBtn");
  const bookPostBtn = document.getElementById("bookPostBtn");
  const depthTickStatus = document.getElementById("depthTickStatus");
  const statSpread = document.getElementById("statSpread");
  const statDepth = document.getElementById("statDepth");
  const statSlippage = document.getElementById("statSlippage");
  const statCadence = document.getElementById("statCadence");

  let blend = 1; // 1 = Post-Match SLA, 0 = Pre-Match Thin
  let targetBlend = 1;
  let phase = 0;

  function setBookMode(mode) {
    state.bookMode = mode;
    targetBlend = mode === "post" ? 1 : 0;
    bookPostBtn.classList.toggle("is-active", mode === "post");
    bookPreBtn.classList.toggle("is-active", mode === "pre");

    if (mode === "post") {
      depthTickStatus.textContent = "STATE: POST-MATCH SLA";
      statSpread.textContent = "0.07%";
      statDepth.textContent = "$1,420,000";
      statSlippage.textContent = "0.14%";
      statCadence.textContent = "400ms";
    } else {
      depthTickStatus.textContent = "STATE: PRE-MATCH (UNMANAGED)";
      statSpread.textContent = "1.84%";
      statDepth.textContent = "$118,000";
      statSlippage.textContent = "4.60%";
      statCadence.textContent = "Irregular";
    }
  }

  bookPreBtn.addEventListener("click", () => setBookMode("pre"));
  bookPostBtn.addEventListener("click", () => setBookMode("post"));

  function drawDepthCanvas() {
    if (!depthCanvas) return;
    const ctx = depthCanvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = depthCanvas.getBoundingClientRect();

    if (depthCanvas.width !== Math.floor(rect.width * dpr) || depthCanvas.height !== Math.floor(rect.height * dpr)) {
      depthCanvas.width = Math.floor(rect.width * dpr);
      depthCanvas.height = Math.floor(rect.height * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const padBottom = 38;
    const padTop = 28;
    const chartH = h - padBottom - padTop;
    const midX = w / 2;

    // Smoothly interpolate between Pre-Match and Post-Match states
    blend += (targetBlend - blend) * 0.08;
    phase += 0.018;

    ctx.clearRect(0, 0, w, h);

    // Subtle horizontal measurement ticks (retro oscilloscope precision)
    ctx.strokeStyle = "rgba(17, 17, 19, 0.07)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padTop + (chartH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Spread gap shrinks dramatically when blend -> 1
    const halfSpread = (1 - blend) * (w * 0.095) + blend * (w * 0.012);
    const steps = 42;

    // Draw Bid Curve (Left of Midpoint)
    ctx.beginPath();
    ctx.moveTo(midX - halfSpread, h - padBottom);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = midX - halfSpread - t * (midX - halfSpread - 16);
      const preCurve = Math.pow(t, 1.8) * 0.32 + Math.sin(t * 9 + phase) * 0.018;
      const postCurve = Math.pow(t, 0.72) * 0.86 + Math.sin(t * 6 + phase) * 0.01;
      const normY = preCurve * (1 - blend) + postCurve * blend;
      const y = h - padBottom - Math.max(0, normY) * chartH;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(16, h - padBottom);
    ctx.closePath();

    ctx.fillStyle = "rgba(17, 17, 19, 0.1)";
    ctx.fill();
    ctx.strokeStyle = "#111113";
    ctx.lineWidth = 1.75;
    ctx.stroke();

    // Draw Ask Curve (Right of Midpoint)
    ctx.beginPath();
    ctx.moveTo(midX + halfSpread, h - padBottom);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = midX + halfSpread + t * (midX - halfSpread - 16);
      const preCurve = Math.pow(t, 1.95) * 0.28 + Math.cos(t * 8 + phase) * 0.016;
      const postCurve = Math.pow(t, 0.75) * 0.84 + Math.cos(t * 6 + phase) * 0.01;
      const normY = preCurve * (1 - blend) + postCurve * blend;
      const y = h - padBottom - Math.max(0, normY) * chartH;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w - 16, h - padBottom);
    ctx.closePath();

    ctx.fillStyle = "rgba(17, 17, 19, 0.05)";
    ctx.fill();
    ctx.strokeStyle = "#55555c";
    ctx.lineWidth = 1.75;
    ctx.stroke();

    // Crisp Mid-Price Hairline with subtle Solana mineral accent
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "#169c77";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(midX, padTop - 8);
    ctx.lineTo(midX, h - padBottom);
    ctx.stroke();
    ctx.restore();

    // Monospace Axis Labels
    ctx.fillStyle = "#6e6e73";
    ctx.font = '11px "IBM Plex Mono", monospace';
    ctx.textAlign = "left";
    ctx.fillText("BIDS (-2.0%)", 18, h - 14);
    ctx.textAlign = "center";
    ctx.fillStyle = "#111113";
    ctx.fillText("MID $148.20", midX, h - 14);
    ctx.textAlign = "right";
    ctx.fillStyle = "#6e6e73";
    ctx.fillText("ASKS (+2.0%)", w - 18, h - 14);

    ctx.restore();
    requestAnimationFrame(drawDepthCanvas);
  }

  requestAnimationFrame(drawDepthCanvas);

  /* ------------------------------------------------------------------------
     9. Modal System (Dossier View & Confidential Mandate Submission)
     ------------------------------------------------------------------------ */

  function openModal() {
    modalBackdrop.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modalBackdrop.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  function openDossierModal(item) {
    const isDesk = state.mode === "protocol";
    modalEyebrow.textContent = `${item.id} // ${isDesk ? "DESK DOSSIER" : "PROTOCOL MANDATE"}`;
    modalTitle.textContent = item.name;

    modalBody.innerHTML = `
      <p style="font-size: 0.94rem; color: var(--ink-dark-muted); line-height: 1.6;">
        ${item.summary}
      </p>
      <div class="dossier-grid">
        <div class="dossier-cell">
          <span class="spec-key">Depth (+/-2%)</span>
          <div class="spec-val" style="margin-top: 4px;">${item.depth2Pct}</div>
        </div>
        <div class="dossier-cell">
          <span class="spec-key">Uptime SLA</span>
          <div class="spec-val" style="margin-top: 4px;">${item.uptime}</div>
        </div>
        <div class="dossier-cell">
          <span class="spec-key">Infrastructure</span>
          <div class="spec-val" style="margin-top: 4px;">${item.latency}</div>
        </div>
        <div class="dossier-cell">
          <span class="spec-key">Minimum Term</span>
          <div class="spec-val" style="margin-top: 4px;">${item.minTerm}</div>
        </div>
      </div>
      <div style="margin-bottom: 22px;">
        <span class="spec-key" style="display:block; margin-bottom:8px;">Supported Solana Venues</span>
        <div class="chip-group">
          ${item.venues.map((v) => `<span class="chip is-selected" style="cursor:default;">${v}</span>`).join("")}
        </div>
      </div>
      <div style="display:flex; justify-content:flex-end; gap:10px;">
        <button type="button" class="btn btn-outline-dark btn-sm" id="dossierCancelBtn">Close</button>
        <button type="button" class="btn btn-dark btn-sm" id="dossierConnectBtn">
          Initiate Direct Intro
        </button>
      </div>
    `;

    openModal();

    document.getElementById("dossierCancelBtn").addEventListener("click", closeModal);
    document.getElementById("dossierConnectBtn").addEventListener("click", () => {
      openRequestFormModal(isDesk ? "protocol" : "desk", item.name);
    });
  }

  function openRequestFormModal(defaultRole = "protocol", targetEntity = "") {
    const isDeskRole = defaultRole === "desk";
    modalEyebrow.textContent = isDeskRole ? "DESK ACCREDITATION" : "CONFIDENTIAL MANDATE BRIEF";
    modalTitle.textContent = targetEntity
      ? `Connect with ${targetEntity}`
      : isDeskRole
        ? "Apply as a Liquidity Desk"
        : "Request a Liquidity Match";

    modalBody.innerHTML = `
      <form class="form-grid" id="mandateForm">
        <div>
          <label class="field-label" for="orgNameInput">${isDeskRole ? "Trading Desk Name" : "Protocol or Token Name"}</label>
          <input id="orgNameInput" class="field-input" type="text" required placeholder="${isDeskRole ? "e.g. Northstar Quantitative" : "e.g. Solis Protocol (SLS)"}" />
        </div>
        <div>
          <label class="field-label" for="contactInput">Work Email or Telegram Handle</label>
          <input id="contactInput" class="field-input" type="text" required placeholder="founder@protocol.xyz or @handle" />
        </div>
        <div>
          <label class="field-label" for="venueInput">Primary Solana Venues</label>
          <input id="venueInput" class="field-input" type="text" value="Jupiter, Raydium, Phoenix" required />
        </div>
        <div>
          <label class="field-label" for="notesInput">Liquidity Target &amp; Notes</label>
          <textarea id="notesInput" class="field-input" rows="3" placeholder="Target +/-2% depth, launch timeline, and preferred structure.">${targetEntity ? `Requesting introduction to ${targetEntity}.` : ""}</textarea>
        </div>
        <div style="display:flex; justify-content:flex-end; gap:10px; margin-top: 6px;">
          <button type="button" class="btn btn-outline-dark btn-sm" id="formCancelBtn">Cancel</button>
          <button type="submit" class="btn btn-dark btn-sm">Transmit Brief</button>
        </div>
      </form>
    `;

    openModal();

    document.getElementById("formCancelBtn").addEventListener("click", closeModal);
    document.getElementById("mandateForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const org = document.getElementById("orgNameInput").value.trim();
      const refNum = Math.floor(1000 + Math.random() * 9000);
      modalEyebrow.textContent = "TRANSMISSION CONFIRMED";
      modalTitle.textContent = "Mandate Logged";
      modalBody.innerHTML = `
        <div class="confirmation-box">
          <p class="serial-tag">REFERENCE IDENTIFIER</p>
          <p class="confirmation-code">XP-2026-${refNum}</p>
          <p style="font-size: 0.9rem; color: var(--ink-dark-muted); line-height: 1.6; margin-bottom: 20px;">
            Your confidential brief for <strong>${org}</strong> has been queued for desk verification. Expect shortlisted SLA terms within 24 hours.
          </p>
          <button type="button" class="btn btn-dark btn-sm" id="confirmDoneBtn">Return to XPLO</button>
        </div>
      `;
      document.getElementById("confirmDoneBtn").addEventListener("click", closeModal);
    });
  }

  modalCloseBtn.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalBackdrop.classList.contains("is-open")) {
      closeModal();
    }
  });

  document.getElementById("openRequestModalNav").addEventListener("click", () => openRequestFormModal("protocol"));
  document.getElementById("heroDeskApplyBtn").addEventListener("click", () => openRequestFormModal("desk"));
  document.getElementById("closingProtocolBtn").addEventListener("click", () => openRequestFormModal("protocol"));
  document.getElementById("closingDeskBtn").addEventListener("click", () => openRequestFormModal("desk"));
})();
