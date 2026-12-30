/* ==========================================================================
   XPLO // Adaptive Header, Deal Strip, Cost Calculator, Orderbook & Matrix
   Zero layout thrashing, off-screen canvas pause, butter-smooth scroll.
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Plain-English Deal Structure Strip Data
     ------------------------------------------------------------------------ */

  const SPEC_MODELS = {
    retainer: {
      title: "Monthly Retainer",
      desc: "You keep 100% custody of your tokens on your own exchange accounts via trade-only API keys and pay a predictable monthly desk fee.",
      stats: [
        { k: "Custody", v: "100% Yours" },
        { k: "Dilution", v: "0% Supply" },
        { k: "Typical Fee", v: "$4k - $15k/mo" }
      ]
    },
    loan: {
      title: "Token Loan + Option",
      desc: "No upfront monthly cash fee. You lend a small slice of token supply for 12 to 24 months, and the market maker brings its own stablecoin liquidity.",
      stats: [
        { k: "Loan Size", v: "0.5% - 2.0%" },
        { k: "Term", v: "12 - 24 Mo" },
        { k: "Strikes", v: "1.5x - 3.0x" }
      ]
    },
    hybrid: {
      title: "Hybrid Mandate",
      desc: "Combines a reduced monthly retainer with a smaller token loan and higher strike prices to balance cash runway and upside protection.",
      stats: [
        { k: "Cash Fee", v: "$2.5k - $5k/mo" },
        { k: "Loan Size", v: "0.25% - 0.75%" },
        { k: "Compliance", v: "CEX Ready" }
      ]
    }
  };

  /* ------------------------------------------------------------------------
     2. Representative Multi-Chain Profiles (Honest Pre-Launch Archetypes)
     ------------------------------------------------------------------------ */

  const DESK_PROFILES = [
    {
      id: "DESK-A",
      name: "Tier-1 Multi-Venue Desk",
      sub: "Global spot & derivatives coverage for TGEs and major CEX listings.",
      networks: ["cex", "solana", "evm"],
      models: ["retainer", "loan"],
      venues: ["Binance", "Bybit", "Jupiter", "Uniswap"],
      modelLabel: "Retainer / Loan",
      sla: "99.9% uptime"
    },
    {
      id: "DESK-B",
      name: "Non-Custodial Retainer Specialist",
      sub: "Trade-only API execution across CEXs with zero token dilution.",
      networks: ["cex", "evm"],
      models: ["retainer", "hybrid"],
      venues: ["Binance", "Bybit", "Uniswap"],
      modelLabel: "Monthly Retainer",
      sla: "Full client custody"
    },
    {
      id: "DESK-C",
      name: "Solana & High-Throughput DEX Desk",
      sub: "Concentrated AMM rebalancing and low-latency on-chain quoting.",
      networks: ["solana", "alt"],
      models: ["retainer", "hybrid", "loan"],
      venues: ["Jupiter", "Hyperliquid", "Bybit"],
      modelLabel: "Hybrid / Retainer",
      sla: "On-chain + CEX arb"
    },
    {
      id: "DESK-D",
      name: "Growth & Launch Liquidity Partner",
      sub: "Structured option-aligned liquidity for early mid-cap tokens.",
      networks: ["solana", "evm", "cex"],
      models: ["loan", "hybrid"],
      venues: ["Bybit", "Jupiter", "Uniswap"],
      modelLabel: "Token Loan + Option",
      sla: "Tiered strike terms"
    },
    {
      id: "DESK-E",
      name: "Perpetuals & Orderbook Quoting Desk",
      sub: "Deep two-sided quoting for derivatives, stablecoins, and L1/L2 books.",
      networks: ["alt", "cex", "evm"],
      models: ["retainer", "hybrid"],
      venues: ["Hyperliquid", "Binance", "Bybit", "Uniswap"],
      modelLabel: "Retainer / Hybrid",
      sla: "24/7 tight spreads"
    },
    {
      id: "DESK-F",
      name: "Prediction Markets & Event-Contract Desk",
      sub: "Continuous Yes/No binary quoting, outcome hedging, and automated event liquidity.",
      networks: ["prediction", "evm", "solana"],
      models: ["retainer", "hybrid"],
      venues: ["Event CLOBs", "Uniswap", "Jupiter"],
      modelLabel: "Retainer / Rebate",
      sla: "Binary & multi-outcome"
    }
  ];

  const PRODUCT_BRIEFS = [
    {
      id: "BRIEF-01",
      name: "Multi-Chain DeFi Token (TGE)",
      sub: "Seeking 2 CEX listings plus Solana and Base DEX pool management.",
      networks: ["solana", "evm", "cex"],
      models: ["retainer", "hybrid"],
      venues: ["Bybit", "Jupiter", "Uniswap"],
      modelLabel: "Retainer Preferred",
      sla: "Target: $1M +/-2% depth"
    },
    {
      id: "BRIEF-02",
      name: "Perpetual DEX Protocol",
      sub: "Onboarding active quoting desks for new perpetual markets.",
      networks: ["alt", "cex"],
      models: ["hybrid", "retainer"],
      venues: ["Hyperliquid", "Binance", "Bybit"],
      modelLabel: "Hybrid / Rebate",
      sla: "Target: < 0.08% spread"
    },
    {
      id: "BRIEF-03",
      name: "RWA / Stablecoin Issuer",
      sub: "Peg defense and tight-range liquidity across EVM and Solana.",
      networks: ["evm", "solana"],
      models: ["retainer"],
      venues: ["Uniswap", "Jupiter", "Binance"],
      modelLabel: "Monthly Retainer",
      sla: "Target: 0.03% peg band"
    },
    {
      id: "BRIEF-04",
      name: "On-Chain Prediction Market",
      sub: "Seeking quoting desks to seed binary sports, macro, and crypto event orderbooks.",
      networks: ["prediction", "solana", "evm"],
      models: ["retainer", "hybrid"],
      venues: ["Event CLOBs", "Jupiter"],
      modelLabel: "Retainer + Maker Rebate",
      sla: "Target: 50+ active markets"
    }
  ];

  /* ------------------------------------------------------------------------
     3. Zero-Lag Scroll Progress + Adaptive Black/White Header
     ------------------------------------------------------------------------ */

  const siteHeader = document.getElementById("siteHeader");
  const scrollLine = document.getElementById("scrollLine");
  const bands = Array.from(document.querySelectorAll("section[data-band]"));

  let cachedMaxScroll = 1;
  let bandOffsets = [];
  let scrollTicking = false;

  function cacheLayoutMetrics() {
    cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    bandOffsets = bands.map((sec) => ({
      top: sec.offsetTop,
      bottom: sec.offsetTop + sec.offsetHeight,
      theme: sec.dataset.band
    }));
  }

  function onScrollFrame() {
    const y = window.scrollY;
    if (scrollLine) {
      scrollLine.style.transform = `scaleX(${Math.min(y / cachedMaxScroll, 1)})`;
    }
    const probe = y + 66;
    let isLight = false;
    for (let i = 0; i < bandOffsets.length; i++) {
      const b = bandOffsets[i];
      if (probe >= b.top && probe < b.bottom) {
        isLight = b.theme === "light";
        break;
      }
    }
    siteHeader.classList.toggle("is-light", isLight);
    scrollTicking = false;
  }

  window.addEventListener("load", cacheLayoutMetrics);
  window.addEventListener("resize", cacheLayoutMetrics, { passive: true });
  cacheLayoutMetrics();

  window.addEventListener(
    "scroll",
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(onScrollFrame);
    },
    { passive: true }
  );

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  /* ------------------------------------------------------------------------
     4. Hero Deal Structure Strip Tabs
     ------------------------------------------------------------------------ */

  const specSummaryTitle = document.getElementById("specSummaryTitle");
  const specSummaryDesc = document.getElementById("specSummaryDesc");
  const specStats = document.getElementById("specStats");

  function renderSpecTab(key) {
    const data = SPEC_MODELS[key];
    if (!data) return;
    specSummaryTitle.textContent = data.title;
    specSummaryDesc.textContent = data.desc;
    specStats.innerHTML = data.stats
      .map((s) => `<div class="deal-stat"><span>${s.k}</span><strong>${s.v}</strong></div>`)
      .join("");
  }

  document.querySelectorAll(".deal-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".deal-tab").forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      renderSpecTab(tab.dataset.spec);
    });
  });

  renderSpecTab("retainer");

  /* ------------------------------------------------------------------------
     5. Retainer vs. Token Loan Cost Calculator
     ------------------------------------------------------------------------ */

  const fdvSlider = document.getElementById("fdvSlider");
  const multSlider = document.getElementById("multSlider");
  const fdvReadout = document.getElementById("fdvReadout");
  const multReadout = document.getElementById("multReadout");
  const retainerCostEl = document.getElementById("retainerCost");
  const loanCostEl = document.getElementById("loanCost");
  const loanSubEl = document.getElementById("loanSub");
  const calcTakeaway = document.getElementById("calcTakeaway");

  function fmtUSD(num) {
    return "$" + Math.round(num).toLocaleString("en-US");
  }

  function updateCalculator() {
    const fdvM = parseFloat(fdvSlider.value);
    const mult = parseFloat(multSlider.value);
    const multLabel = `${Number.isInteger(mult) ? mult.toFixed(1) : mult}x`;

    fdvReadout.textContent = `$${fdvM}M`;
    multReadout.textContent = multLabel;

    const retainer12Mo = 96000;
    const loanValueAtLaunch = fdvM * 1_000_000 * 0.015;
    const strikeMult = 1.5;

    const optionUpsideCost = mult > strikeMult ? loanValueAtLaunch * (mult - strikeMult) : 0;

    retainerCostEl.textContent = fmtUSD(retainer12Mo);
    loanCostEl.textContent = fmtUSD(optionUpsideCost);

    if (optionUpsideCost === 0) {
      loanSubEl.textContent = "Tokens returned at expiry";
      calcTakeaway.textContent =
        "Below the 1.5x strike price, the desk returns the loaned tokens and you pay $0 in option upside (though hedging can still add sell pressure).";
    } else if (optionUpsideCost > retainer12Mo) {
      const diff = optionUpsideCost - retainer12Mo;
      loanSubEl.textContent = "Surrendered token upside";
      calcTakeaway.textContent = `At ${multLabel}, the 1.5% call option costs ${fmtUSD(diff)} more in surrendered upside than paying a $96,000 annual retainer.`;
    } else {
      loanSubEl.textContent = "Surrendered token upside";
      calcTakeaway.textContent = `At ${multLabel}, option upside (${fmtUSD(optionUpsideCost)}) stays below the $96,000 annual retainer cost.`;
    }
  }

  fdvSlider.addEventListener("input", updateCalculator);
  multSlider.addEventListener("input", updateCalculator);
  updateCalculator();

  /* ------------------------------------------------------------------------
     6. Monochrome Orderbook Depth Visualizer (Paused Off-Screen, Zero Reflow)
     ------------------------------------------------------------------------ */

  const depthCanvas = document.getElementById("depthCanvas");
  const bookPreBtn = document.getElementById("bookPreBtn");
  const bookPostBtn = document.getElementById("bookPostBtn");
  const statSpread = document.getElementById("statSpread");
  const statDepth = document.getElementById("statDepth");
  const statSlippage = document.getElementById("statSlippage");

  let blend = 1;
  let targetBlend = 1;
  let phase = 0;
  let canvasVisible = false;
  let canvasW = 0;
  let canvasH = 0;
  let canvasDpr = 1;
  let rafId = null;

  function resizeDepthCanvas() {
    if (!depthCanvas) return;
    const rect = depthCanvas.getBoundingClientRect();
    canvasDpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasW = rect.width;
    canvasH = rect.height;
    depthCanvas.width = Math.floor(canvasW * canvasDpr);
    depthCanvas.height = Math.floor(canvasH * canvasDpr);
  }

  window.addEventListener("resize", resizeDepthCanvas, { passive: true });
  resizeDepthCanvas();

  function setBookMode(mode) {
    targetBlend = mode === "post" ? 1 : 0;
    bookPostBtn.classList.toggle("is-active", mode === "post");
    bookPreBtn.classList.toggle("is-active", mode === "pre");
    if (mode === "post") {
      statSpread.textContent = "0.08%";
      statDepth.textContent = "$1.2M";
      statSlippage.textContent = "0.15%";
    } else {
      statSpread.textContent = "1.90%";
      statDepth.textContent = "$95K";
      statSlippage.textContent = "4.80%";
    }
  }

  bookPreBtn.addEventListener("click", () => setBookMode("pre"));
  bookPostBtn.addEventListener("click", () => setBookMode("post"));

  function drawDepth() {
    if (!depthCanvas || !canvasVisible) {
      rafId = null;
      return;
    }
    const ctx = depthCanvas.getContext("2d");

    ctx.save();
    ctx.scale(canvasDpr, canvasDpr);

    const w = canvasW;
    const h = canvasH;
    const padTop = 20;
    const padBottom = 30;
    const chartH = h - padTop - padBottom;
    const midX = w / 2;

    blend += (targetBlend - blend) * 0.09;
    phase += 0.02;

    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(17, 17, 19, 0.07)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 3; i++) {
      const y = padTop + (chartH / 3) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const halfSpread = (1 - blend) * (w * 0.1) + blend * (w * 0.012);
    const steps = 32;

    ctx.beginPath();
    ctx.moveTo(midX - halfSpread, h - padBottom);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = midX - halfSpread - t * (midX - halfSpread - 12);
      const pre = Math.pow(t, 1.9) * 0.28 + Math.sin(t * 8 + phase) * 0.016;
      const post = Math.pow(t, 0.72) * 0.85 + Math.sin(t * 6 + phase) * 0.01;
      const y = h - padBottom - Math.max(0, pre * (1 - blend) + post * blend) * chartH;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(12, h - padBottom);
    ctx.closePath();
    ctx.fillStyle = "rgba(17, 17, 19, 0.1)";
    ctx.fill();
    ctx.strokeStyle = "#111113";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(midX + halfSpread, h - padBottom);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = midX + halfSpread + t * (midX - halfSpread - 12);
      const pre = Math.pow(t, 2.0) * 0.26 + Math.cos(t * 8 + phase) * 0.015;
      const post = Math.pow(t, 0.75) * 0.82 + Math.cos(t * 6 + phase) * 0.01;
      const y = h - padBottom - Math.max(0, pre * (1 - blend) + post * blend) * chartH;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w - 12, h - padBottom);
    ctx.closePath();
    ctx.fillStyle = "rgba(17, 17, 19, 0.045)";
    ctx.fill();
    ctx.strokeStyle = "#6e6e75";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = "#111113";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(midX, padTop);
    ctx.lineTo(midX, h - padBottom);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "#6e6e75";
    ctx.font = '10px "Geist Mono", monospace';
    ctx.textAlign = "left";
    ctx.fillText("BIDS (-2%)", 12, h - 10);
    ctx.textAlign = "center";
    ctx.fillStyle = "#111113";
    ctx.fillText("MID", midX, h - 10);
    ctx.textAlign = "right";
    ctx.fillStyle = "#6e6e75";
    ctx.fillText("ASKS (+2%)", w - 12, h - 10);

    ctx.restore();
    rafId = requestAnimationFrame(drawDepth);
  }

  if (depthCanvas) {
    const canvasObserver = new IntersectionObserver(
      (entries) => {
        canvasVisible = entries[0].isIntersecting;
        if (canvasVisible && !rafId) {
          resizeDepthCanvas();
          rafId = requestAnimationFrame(drawDepth);
        }
      },
      { threshold: 0.05 }
    );
    canvasObserver.observe(depthCanvas);
  }

  /* ------------------------------------------------------------------------
     7. Matching Matrix Filtering & Rendering
     ------------------------------------------------------------------------ */

  const matrixState = {
    mode: "products",
    chain: "all",
    model: "all",
    venues: new Set(["Binance", "Jupiter"])
  };

  const modeProductsBtn = document.getElementById("modeProductsBtn");
  const modeDesksBtn = document.getElementById("modeDesksBtn");
  const chainFilter = document.getElementById("chainFilter");
  const modelFilter = document.getElementById("modelFilter");
  const venueChips = document.querySelectorAll("#venueFilterRow .chip");
  const matrixRows = document.getElementById("matrixRows");
  const matrixCount = document.getElementById("matrixCount");
  const colEntityHead = document.getElementById("colEntityHead");

  function computeFit(item) {
    let score = 70;
    if (matrixState.chain === "all" || item.networks.includes(matrixState.chain)) score += 12;
    else score -= 14;
    if (matrixState.model === "all" || item.models.includes(matrixState.model)) score += 8;
    else score -= 10;
    if (matrixState.venues.size > 0) {
      let overlap = 0;
      matrixState.venues.forEach((v) => {
        if (item.venues.includes(v)) overlap += 1;
      });
      score += Math.round((overlap / matrixState.venues.size) * 9);
    }
    return Math.max(52, Math.min(99, score));
  }

  function renderMatrix() {
    const list = matrixState.mode === "products" ? DESK_PROFILES : PRODUCT_BRIEFS;
    colEntityHead.textContent = matrixState.mode === "products" ? "Desk Profile" : "Incoming Product Brief";

    const scored = list.map((item) => ({ ...item, fit: computeFit(item) })).sort((a, b) => b.fit - a.fit);

    matrixCount.textContent = `Showing ${scored.length} representative ${matrixState.mode === "products" ? "desk profiles" : "product briefs"}`;

    matrixRows.innerHTML = scored
      .map(
        (item) => `
        <div class="matrix-row">
          <div>
            <div class="entity-name">${item.name}</div>
            <div class="entity-sub">${item.sub}</div>
          </div>
          <div>
            <div class="cell-mono">${item.venues.join(", ")}</div>
            <div class="cell-mono-muted">${item.networks.map((n) => n.toUpperCase()).join(" / ")}</div>
          </div>
          <div>
            <div class="cell-mono">${item.modelLabel}</div>
            <div class="cell-mono-muted">${item.sla}</div>
          </div>
          <div class="fit-score">${item.fit}%</div>
          <div>
            <button type="button" class="btn btn-black btn-sm row-action-btn" data-target="${item.name}">
              ${matrixState.mode === "products" ? "Request Intro" : "Express Interest"}
            </button>
          </div>
        </div>
      `
      )
      .join("");

    matrixRows.querySelectorAll(".row-action-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        openIntakeModal(matrixState.mode === "products" ? "product" : "desk", btn.dataset.target);
      });
    });

    cacheLayoutMetrics();
  }

  modeProductsBtn.addEventListener("click", () => {
    matrixState.mode = "products";
    modeProductsBtn.classList.add("is-active");
    modeProductsBtn.setAttribute("aria-selected", "true");
    modeDesksBtn.classList.remove("is-active");
    modeDesksBtn.setAttribute("aria-selected", "false");
    renderMatrix();
  });

  modeDesksBtn.addEventListener("click", () => {
    matrixState.mode = "desks";
    modeDesksBtn.classList.add("is-active");
    modeDesksBtn.setAttribute("aria-selected", "true");
    modeProductsBtn.classList.remove("is-active");
    modeProductsBtn.setAttribute("aria-selected", "false");
    renderMatrix();
  });

  chainFilter.addEventListener("change", (e) => {
    matrixState.chain = e.target.value;
    renderMatrix();
  });

  modelFilter.addEventListener("change", (e) => {
    matrixState.model = e.target.value;
    renderMatrix();
  });

  venueChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const v = chip.dataset.venue;
      if (matrixState.venues.has(v)) {
        matrixState.venues.delete(v);
        chip.classList.remove("is-selected");
      } else {
        matrixState.venues.add(v);
        chip.classList.add("is-selected");
      }
      renderMatrix();
    });
  });

  renderMatrix();

  /* ------------------------------------------------------------------------
     8. FAQ Accordion
     ------------------------------------------------------------------------ */

  document.querySelectorAll(".faq-item").forEach((item) => {
    const btn = item.querySelector(".faq-trigger");
    btn.addEventListener("click", () => {
      const open = item.classList.contains("is-open");
      document.querySelectorAll(".faq-item").forEach((other) => {
        other.classList.remove("is-open");
        other.querySelector(".faq-trigger").setAttribute("aria-expanded", "false");
      });
      if (!open) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
      setTimeout(cacheLayoutMetrics, 320);
    });
  });

  /* ------------------------------------------------------------------------
     9. Confidential Intake Modal
     ------------------------------------------------------------------------ */

  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalKicker = document.getElementById("modalKicker");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalCloseBtn = document.getElementById("modalCloseBtn");

  function closeModal() {
    modalBackdrop.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  function openIntakeModal(role = "product", target = "") {
    const isDesk = role === "desk";
    modalKicker.textContent = isDesk ? "Market Maker Onboarding" : "Confidential Brief";
    modalTitle.textContent = target
      ? `Inquire: ${target}`
      : isDesk
        ? "Partner as a Market Maker"
        : "Submit a Liquidity Brief";

    modalBody.innerHTML = `
      <form class="form-stack" id="intakeForm">
        <div>
          <label class="field-label" for="orgInput">${isDesk ? "Trading Firm Name" : "Project or Token Name"}</label>
          <input id="orgInput" class="field-input" type="text" required placeholder="${isDesk ? "Firm name" : "Project name"}" />
        </div>
        <div>
          <label class="field-label" for="contactInput">Telegram Handle or Work Email</label>
          <input id="contactInput" class="field-input" type="text" required placeholder="@handle or name@domain.com" />
        </div>
        <div>
          <label class="field-label" for="venuesInput">Target Chains &amp; Exchanges</label>
          <input id="venuesInput" class="field-input" type="text" required placeholder="e.g. Solana, Base, Bybit, Binance" />
        </div>
        <div>
          <label class="field-label" for="notesInput">Preferred Deal Model &amp; Notes</label>
          <textarea id="notesInput" class="field-input" rows="3" placeholder="Retainer vs. token loan, launch timing, target depth.">${target ? `Interested in ${target}.` : ""}</textarea>
        </div>
        <p id="formErrorMsg" style="display:none; font-size:0.82rem; color:#b91c1c;"></p>
        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:6px;">
          <button type="button" class="btn btn-outline-light btn-sm" id="cancelModalBtn">Cancel</button>
          <button type="submit" class="btn btn-black btn-sm" id="submitBriefBtn">Send Brief</button>
        </div>
      </form>
    `;

    modalBackdrop.classList.add("is-open");
    document.body.style.overflow = "hidden";

    document.getElementById("cancelModalBtn").addEventListener("click", closeModal);
    document.getElementById("intakeForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const org = document.getElementById("orgInput").value.trim();
      const contact = document.getElementById("contactInput").value.trim();
      const venues = document.getElementById("venuesInput").value.trim();
      const notes = document.getElementById("notesInput").value.trim();
      const submitBtn = document.getElementById("submitBriefBtn");
      const errorEl = document.getElementById("formErrorMsg");

      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      errorEl.style.display = "none";

      try {
        const res = await fetch("/api/intake", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            role: isDesk ? "desk" : "product",
            org,
            contact,
            venues,
            notes,
            target
          })
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          throw new Error(data.error || "Submission failed. Please try again.");
        }

        modalKicker.textContent = "Received";
        modalTitle.textContent = `Reference ${data.referenceId}`;
        modalBody.innerHTML = `
          <p style="font-size: 0.92rem; color: var(--ink-on-light-muted); line-height: 1.6; margin-bottom: 20px;">
            Your confidential intake for <strong>${org}</strong> has been logged. We will reach out via <strong>${contact}</strong> to confirm scope before any introduction is made.
          </p>
          <div style="display:flex; justify-content:flex-end;">
            <button type="button" class="btn btn-black btn-sm" id="doneModalBtn">Done</button>
          </div>
        `;
        document.getElementById("doneModalBtn").addEventListener("click", closeModal);
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send Brief";
        errorEl.textContent = err.message || "Unable to send brief right now. Please try again.";
        errorEl.style.display = "block";
      }
    });
  }

  modalCloseBtn.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalBackdrop.classList.contains("is-open")) closeModal();
  });

  document.getElementById("navBriefBtn").addEventListener("click", () => openIntakeModal("product"));
  document.getElementById("navDeskBtn").addEventListener("click", () => openIntakeModal("desk"));
  document.getElementById("heroDeskBtn").addEventListener("click", () => openIntakeModal("desk"));
  document.getElementById("ctaBriefBtn").addEventListener("click", () => openIntakeModal("product"));
  document.getElementById("ctaDeskBtn").addEventListener("click", () => openIntakeModal("desk"));
})();
