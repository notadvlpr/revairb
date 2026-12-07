const NUM_HISTORY_COLS = 180;
const DISP_BINS = 128;

const PARAMS = [
  { id: "preDelay",     label: "Pre-Delay",    min: 0.0,    max: 100.0,   init: 15.0,   fmt: (v) => `${v.toFixed(1)} ms` },
  { id: "shimmer",      label: "Shimmer",      min: 0.0,    max: 1.0,     init: 0.20,   fmt: (v) => `${(v * 100).toFixed(0)}%` },
  { id: "decay",        label: "Decay",        min: 0.0,    max: 0.98,    init: 0.68,   fmt: (v) => `${(v * 100).toFixed(0)}%` },
  { id: "spectralTilt", label: "Tilt / Damp",  min: 0.0,    max: 1.0,     init: 0.35,   fmt: (v) => `${(v * 100).toFixed(0)}%` },
  { id: "diffusion",    label: "Diffusion",    min: 0.0,    max: 1.0,     init: 0.65,   fmt: (v) => `${(v * 100).toFixed(0)}%` },
  { id: "stereoWidth",  label: "Stereo Width", min: 0.0,    max: 1.0,     init: 0.92,   fmt: (v) => `${(v * 100).toFixed(0)}%` },
  { id: "retuneAmount", label: "Retune",       min: 0.0,    max: 1.0,     init: 1.00,   fmt: (v) => `${(v * 100).toFixed(0)}%` },
  { id: "hfProtect",    label: "HF Protect",   min: 1000.0, max: 16000.0, init: 5000.0, fmt: (v) => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${v.toFixed(0)}Hz` },
  { id: "subClean",     label: "Sub Clean",    min: 0.0,    max: 1.0,     init: 0.25,   fmt: (v) => `${(v * 100).toFixed(0)}%` },
  { id: "dryWet",       label: "Dry / Wet",    min: 0.0,    max: 1.0,     init: 0.45,   fmt: (v) => `${(v * 100).toFixed(0)}%` }
];

const SHIMMER_PITCHES = [
  { value: 0, label: "-12 st" },
  { value: 1, label: "-7 st" },
  { value: 2, label: "+5 st" },
  { value: 3, label: "+7 st" },
  { value: 4, label: "+12 st" }
];

const QUANT_MODES = [
  { value: 0, label: "Off" },
  { value: 1, label: "Snap" },
  { value: 2, label: "Delete" }
];

const ROOT_KEYS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

const SCALE_OPTIONS = [
  { value: 0, label: "Chromatic" },
  { value: 1, label: "Major" },
  { value: 2, label: "Minor" },
  { value: 3, label: "Dorian" },
  { value: 4, label: "Phrygian" },
  { value: 5, label: "Min Pent" },
  { value: 6, label: "Maj Pent" },
  { value: 7, label: "Sus4/5ths" }
];

const STYLES = `
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    background: #0c0b1d;
    overflow: hidden;
  }

  .revairb-root {
    --bg-root: #0c0b1d;
    --bg-panel: #12112b;
    --cyan-bright: #33e1f7;
    --cyan-border: #25d6ec;
    --mint-thumb: #7cf2a8;
    --text-main: #dcfafe;
    --text-dim: #67b7c7;

    position: fixed;
    inset: 0;
    box-sizing: border-box;
    user-select: none;
    -webkit-user-select: none;
    padding: 16px 22px 14px;
    width: 100%;
    height: 100%;
    background: radial-gradient(circle at 20% 10%, #141232 0%, #0c0b1d 65%);
    color: var(--text-main);
    font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    display: flex;
    flex-direction: column;
    gap: 10px;
    overflow: hidden;
  }

  .revairb-root *,
  .revairb-root *::before,
  .revairb-root *::after {
    box-sizing: border-box;
  }

  /* Header & RevAirb Mixed-Font Wordmark */
  .ra-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-shrink: 0;
    padding: 0 4px;
  }

  .ra-logo {
    display: inline-flex;
    align-items: baseline;
    line-height: 1;
    letter-spacing: -0.02em;
  }

  .ra-logo-sans {
    font-family: "Inter", "Helvetica Neue", Arial, sans-serif;
    font-size: 32px;
    font-weight: 400;
    color: #36e5fa;
  }

  .ra-logo-serif {
    font-family: "Playfair Display", "Times New Roman", Georgia, serif;
    font-size: 38px;
    font-weight: 400;
    background: linear-gradient(180deg, #ffffff 10%, #5eead4 58%, #34d399 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin: 0 1px;
  }

  .ra-header-actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .ra-pill-btn {
    appearance: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 13px;
    background: rgba(18, 17, 43, 0.85);
    color: var(--cyan-bright);
    border: 1.5px solid var(--cyan-border);
    clip-path: polygon(8px 0%, calc(100% - 8px) 0%, 100% 50%, calc(100% - 8px) 100%, 8px 100%, 0% 50%);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .ra-pill-btn:hover {
    background: rgba(54, 229, 250, 0.16);
  }

  .ra-pill-btn.frozen {
    background: linear-gradient(90deg, #36e5fa 0%, #a7f3d0 100%);
    color: #0c0b1d;
  }

  .ra-freeze-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--mint-thumb);
  }

  .ra-pill-btn.frozen .ra-freeze-dot {
    background: #0c0b1d;
  }

  /* 2-Column Chaotic Figma Hex-Slider Grid */
  .ra-sliders-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 24px;
    row-gap: 4px;
    flex: 1 1 auto;
    align-content: center;
    min-height: 0;
  }

  .ra-slider-card {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }

  .ra-slider-meta {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 0 18px;
    font-size: 10.5px;
    letter-spacing: 0.05em;
  }

  .ra-slider-label {
    color: var(--text-dim);
    text-transform: uppercase;
    font-weight: 600;
  }

  .ra-slider-val {
    color: var(--mint-thumb);
    font-variant-numeric: tabular-nums;
    font-weight: 600;
  }

  .ra-slider-svg {
    width: 100%;
    height: 46px;
    display: block;
    cursor: ew-resize;
    overflow: visible;
  }

  /* Bottom Bar: Spectral Visualizer + Scale Quantize & Shimmer */
  .ra-bottom-strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px;
    flex-shrink: 0;
    padding: 6px 12px;
    background: rgba(18, 17, 43, 0.72);
    border: 1px solid rgba(37, 214, 236, 0.35);
    border-radius: 6px;
  }

  .ra-quant-group {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .ra-quant-title {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text-dim);
  }

  .ra-quant-led {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #1e293b;
  }

  .ra-quant-led.active-snap {
    background: var(--cyan-bright);
    box-shadow: 0 0 6px var(--cyan-bright);
  }

  .ra-quant-led.active-delete {
    background: var(--mint-thumb);
    box-shadow: 0 0 6px var(--mint-thumb);
  }

  .ra-mode-group {
    display: inline-flex;
    border: 1px solid rgba(37, 214, 236, 0.45);
    border-radius: 4px;
    overflow: hidden;
  }

  .ra-mode-btn {
    appearance: none;
    border: none;
    background: transparent;
    color: var(--text-dim);
    font-size: 10px;
    font-weight: 600;
    padding: 3px 8px;
    cursor: pointer;
  }

  .ra-mode-btn:not(:last-child) {
    border-right: 1px solid rgba(37, 214, 236, 0.35);
  }

  .ra-mode-btn.active {
    background: var(--cyan-bright);
    color: #0c0b1d;
  }

  .ra-mode-btn.active[data-mode="2"] {
    background: var(--mint-thumb);
    color: #0c0b1d;
  }

  .ra-select-label {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 10px;
    color: var(--text-dim);
  }

  .ra-select {
    background: #0c0b1d;
    color: var(--text-main);
    border: 1px solid rgba(37, 214, 236, 0.45);
    border-radius: 4px;
    padding: 2px 6px;
    font-size: 10px;
    font-weight: 600;
    outline: none;
    cursor: pointer;
  }

  .ra-mini-scope {
    position: relative;
    width: 150px;
    height: 26px;
    border: 1px solid rgba(37, 214, 236, 0.45);
    border-radius: 4px;
    overflow: hidden;
    background: #080714;
    cursor: ew-resize;
  }

  .ra-canvas {
    width: 100%;
    height: 100%;
    display: block;
  }
`;

function injectStyles() {
  if (document.getElementById("revairb-styles")) return;
  const styleEl = document.createElement("style");
  styleEl.id = "revairb-styles";
  styleEl.textContent = STYLES;
  document.head.appendChild(styleEl);
}

function heatmapColor(t) {
  if (t < 0.3) {
    const k = t / 0.3;
    return [12 + k * 15, 11 + k * 55, 29 + k * 110];
  } else if (t < 0.7) {
    const k = (t - 0.3) / 0.4;
    return [27 + k * 27, 66 + k * 163, 139 + k * 111];
  }
  const k = (t - 0.7) / 0.3;
  return [54 + k * 70, 229 + k * 15, 250 - k * 82];
}

export default function createPatchView(patchConnection) {
  injectStyles();

  const root = document.createElement("div");
  root.className = "revairb-root";
  root.innerHTML = `
    <header class="ra-header">
      <div class="ra-logo" aria-label="RevAirb">
        <span class="ra-logo-sans">Rev</span><span class="ra-logo-serif">Air</span><span class="ra-logo-sans">b</span>
      </div>
      <div class="ra-header-actions">
        <button type="button" class="ra-pill-btn ra-freeze-btn" title="Freeze spectral cloud">
          <span class="ra-freeze-dot"></span>
          <span>Freeze</span>
        </button>
      </div>
    </header>

    <div class="ra-sliders-grid"></div>

    <div class="ra-bottom-strip">
      <div class="ra-quant-group">
        <div class="ra-quant-title">
          <span class="ra-quant-led"></span>
          <span>Quantize</span>
        </div>
        <div class="ra-mode-group" role="group" aria-label="Quantize Mode">
          ${QUANT_MODES.map((m) => `<button type="button" class="ra-mode-btn${m.value === 0 ? " active" : ""}" data-mode="${m.value}">${m.label}</button>`).join("")}
        </div>
        <label class="ra-select-label">
          <span>Root</span>
          <select class="ra-select ra-root-select">
            ${ROOT_KEYS.map((k, idx) => `<option value="${idx}">${k}</option>`).join("")}
          </select>
        </label>
        <label class="ra-select-label">
          <span>Scale</span>
          <select class="ra-select ra-scale-select">
            ${SCALE_OPTIONS.map((s) => `<option value="${s.value}"${s.value === 2 ? " selected" : ""}>${s.label}</option>`).join("")}
          </select>
        </label>
        <label class="ra-select-label">
          <span>Shimmer</span>
          <select class="ra-select ra-shimmer-select">
            ${SHIMMER_PITCHES.map((p) => `<option value="${p.value}"${p.value === 4 ? " selected" : ""}>${p.label}</option>`).join("")}
          </select>
        </label>
      </div>

      <div class="ra-mini-scope" title="Live Spectral Cloud (Drag horizontally for Pre-Delay)">
        <canvas class="ra-canvas"></canvas>
      </div>
    </div>
  `;

  const slidersGrid = root.querySelector(".ra-sliders-grid");
  const freezeBtn = root.querySelector(".ra-freeze-btn");
  const quantLed = root.querySelector(".ra-quant-led");
  const modeButtons = Array.from(root.querySelectorAll(".ra-mode-btn"));
  const rootSelect = root.querySelector(".ra-root-select");
  const scaleSelect = root.querySelector(".ra-scale-select");
  const shimmerSelect = root.querySelector(".ra-shimmer-select");
  const miniScope = root.querySelector(".ra-mini-scope");
  const canvas = root.querySelector(".ra-canvas");
  const ctx = canvas.getContext("2d");

  const state = {
    ...Object.fromEntries(PARAMS.map((p) => [p.id, p.init])),
    freeze: 0,
    shimmerPitch: 4,
    quantMode: 0,
    rootKey: 0,
    scaleType: 2
  };

  const sliderElements = {};

  // Offscreen waterfall spectrogram buffer
  const waterfallCanvas = document.createElement("canvas");
  waterfallCanvas.width = NUM_HISTORY_COLS;
  waterfallCanvas.height = DISP_BINS;
  const wctx = waterfallCanvas.getContext("2d");
  wctx.fillStyle = "#080714";
  wctx.fillRect(0, 0, NUM_HISTORY_COLS, DISP_BINS);
  const colImage = wctx.createImageData(1, DISP_BINS);

  function pushLiveFrame(frame) {
    if (!frame || !frame.bins) return;
    wctx.drawImage(waterfallCanvas, 0, 0, NUM_HISTORY_COLS - 1, DISP_BINS, 1, 0, NUM_HISTORY_COLS - 1, DISP_BINS);
    const data = colImage.data;
    for (let d = 0; d < DISP_BINS; d++) {
      const y = DISP_BINS - 1 - d;
      const mag = frame.bins[d] || 0;
      const intensity = Math.min(1.0, Math.pow(mag, 0.45) * 1.35);
      const [r, g, b] = heatmapColor(intensity);
      const idx = y * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
    wctx.putImageData(colImage, 0, 0);
  }

  function renderDisplay() {
    const cssW = miniScope.clientWidth;
    const cssH = miniScope.clientHeight;
    if (cssW <= 0 || cssH <= 0) return;
    const dpr = window.devicePixelRatio || 1;
    const w = Math.round(cssW * dpr);
    const h = Math.round(cssH * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(waterfallCanvas, 0, 0, w, h);
  }

  // Build Custom Figma Chamfered Hexagonal Sliders with Mint Double-Triangle Thumbs
  const svgNS = "http://www.w3.org/2000/svg";
  const VB_W = 340;
  const VB_H = 54;
  const TRACK_TOP = 11;
  const TRACK_BOT = 43;
  const TRACK_MID = 27;
  const TIP_W = 16;
  const LEFT_X = 4;
  const RIGHT_X = 336;
  const MIN_THUMB_X = LEFT_X + TIP_W + 6;
  const MAX_THUMB_X = RIGHT_X - TIP_W - 6;

  // Hexagonal chamfered track path (pointed left & right ends with subtle corner rounding)
  const HEX_PATH = `
    M ${LEFT_X + 2} ${TRACK_MID - 1.5}
    L ${LEFT_X + TIP_W - 2} ${TRACK_TOP + 1}
    Q ${LEFT_X + TIP_W} ${TRACK_TOP} ${LEFT_X + TIP_W + 3} ${TRACK_TOP}
    L ${RIGHT_X - TIP_W - 3} ${TRACK_TOP}
    Q ${RIGHT_X - TIP_W} ${TRACK_TOP} ${RIGHT_X - TIP_W + 2} ${TRACK_TOP + 1}
    L ${RIGHT_X - 2} ${TRACK_MID - 1.5}
    Q ${RIGHT_X} ${TRACK_MID} ${RIGHT_X - 2} ${TRACK_MID + 1.5}
    L ${RIGHT_X - TIP_W + 2} ${TRACK_BOT - 1}
    Q ${RIGHT_X - TIP_W} ${TRACK_BOT} ${RIGHT_X - TIP_W - 3} ${TRACK_BOT}
    L ${LEFT_X + TIP_W + 3} ${TRACK_BOT}
    Q ${LEFT_X + TIP_W} ${TRACK_BOT} ${LEFT_X + TIP_W - 2} ${TRACK_BOT - 1}
    L ${LEFT_X + 2} ${TRACK_MID + 1.5}
    Q ${LEFT_X} ${TRACK_MID} ${LEFT_X + 2} ${TRACK_MID - 1.5}
    Z
  `;

  PARAMS.forEach((param, index) => {
    const card = document.createElement("div");
    card.className = "ra-slider-card";

    const meta = document.createElement("div");
    meta.className = "ra-slider-meta";

    const labelEl = document.createElement("span");
    labelEl.className = "ra-slider-label";
    labelEl.textContent = param.label;

    const valEl = document.createElement("span");
    valEl.className = "ra-slider-val";
    valEl.textContent = param.fmt(param.init);

    meta.append(labelEl, valEl);

    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", `0 0 ${VB_W} ${VB_H}`);
    svg.setAttribute("preserveAspectRatio", "none");
    svg.classList.add("ra-slider-svg");

    const defs = document.createElementNS(svgNS, "defs");

    const gradId = `ra-fill-grad-${index}`;
    const grad = document.createElementNS(svgNS, "linearGradient");
    grad.setAttribute("id", gradId);
    grad.setAttribute("x1", "0%");
    grad.setAttribute("y1", "0%");
    grad.setAttribute("x2", "100%");
    grad.setAttribute("y2", "0%");

    const stop1 = document.createElementNS(svgNS, "stop");
    stop1.setAttribute("offset", "0%");
    stop1.setAttribute("stop-color", "#33e1f7");

    const stop2 = document.createElementNS(svgNS, "stop");
    stop2.setAttribute("offset", "72%");
    stop2.setAttribute("stop-color", "#8ef2ff");

    const stop3 = document.createElementNS(svgNS, "stop");
    stop3.setAttribute("offset", "100%");
    stop3.setAttribute("stop-color", "#e0fcff");

    grad.append(stop1, stop2, stop3);

    const clipId = `ra-hex-clip-${index}`;
    const clipPath = document.createElementNS(svgNS, "clipPath");
    clipPath.setAttribute("id", clipId);
    const clipShape = document.createElementNS(svgNS, "path");
    clipShape.setAttribute("d", HEX_PATH);
    clipPath.appendChild(clipShape);

    defs.append(grad, clipPath);

    // Track dark interior
    const trackBg = document.createElementNS(svgNS, "path");
    trackBg.setAttribute("d", HEX_PATH);
    trackBg.setAttribute("fill", "#0c0b1d");

    // Clipped inner cyan-to-white fill with semicircular rounded cap
    const fillGroup = document.createElementNS(svgNS, "g");
    fillGroup.setAttribute("clip-path", `url(#${clipId})`);

    const fillPath = document.createElementNS(svgNS, "path");
    fillPath.setAttribute("fill", `url(#${gradId})`);
    fillGroup.appendChild(fillPath);

    // Outer hexagonal cyan border
    const outerBorder = document.createElementNS(svgNS, "path");
    outerBorder.setAttribute("d", HEX_PATH);
    outerBorder.setAttribute("fill", "none");
    outerBorder.setAttribute("stroke", "#25d6ec");
    outerBorder.setAttribute("stroke-width", "1.6");

    // Mint-green opposing double-triangle (hourglass) thumb
    const thumbGroup = document.createElementNS(svgNS, "g");

    const topTri = document.createElementNS(svgNS, "path");
    topTri.setAttribute("d", "M -13 3 Q -15 0 -11 0 L 11 0 Q 15 0 13 3 L 2 24 Q 0 27 -2 24 Z");
    topTri.setAttribute("fill", "#7cf2a8");
    topTri.setAttribute("stroke", "#0c0b1d");
    topTri.setAttribute("stroke-width", "1.4");
    topTri.setAttribute("stroke-linejoin", "round");

    const botTri = document.createElementNS(svgNS, "path");
    botTri.setAttribute("d", "M -13 51 Q -15 54 -11 54 L 11 54 Q 15 54 13 51 L 2 30 Q 0 27 -2 30 Z");
    botTri.setAttribute("fill", "#7cf2a8");
    botTri.setAttribute("stroke", "#0c0b1d");
    botTri.setAttribute("stroke-width", "1.4");
    botTri.setAttribute("stroke-linejoin", "round");

    thumbGroup.append(topTri, botTri);

    svg.append(defs, trackBg, fillGroup, outerBorder, thumbGroup);
    card.append(meta, svg);
    slidersGrid.appendChild(card);

    sliderElements[param.id] = { param, fillPath, thumbGroup, valEl };

    const updateFromPointer = (clientX) => {
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0) return;
      const svgX = ((clientX - rect.left) / rect.width) * VB_W;
      const norm = Math.min(1, Math.max(0, (svgX - MIN_THUMB_X) / (MAX_THUMB_X - MIN_THUMB_X)));
      setParameter(param.id, param.min + norm * (param.max - param.min), true);
    };

    svg.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      svg.setPointerCapture(e.pointerId);
      updateFromPointer(e.clientX);

      const onMove = (ev) => updateFromPointer(ev.clientX);
      const onUp = () => {
        svg.removeEventListener("pointermove", onMove);
        svg.removeEventListener("pointerup", onUp);
      };
      svg.addEventListener("pointermove", onMove);
      svg.addEventListener("pointerup", onUp);
    });

    svg.addEventListener("dblclick", () => setParameter(param.id, param.init, true));
    updateSliderVisual(param.id, param.init);
  });

  function updateSliderVisual(id, value) {
    const entry = sliderElements[id];
    if (!entry) return;
    const { param, fillPath, thumbGroup, valEl } = entry;
    const norm = Math.min(1, Math.max(0, (value - param.min) / (param.max - param.min)));
    const cx = MIN_THUMB_X + norm * (MAX_THUMB_X - MIN_THUMB_X);

    // Fill from left point up to cx with a semicircular right bulge (r = 14)
    const inTop = TRACK_TOP + 2;
    const inBot = TRACK_BOT - 2;
    const r = (inBot - inTop) * 0.5;
    const fillD = `
      M ${LEFT_X + 2} ${TRACK_MID}
      L ${LEFT_X + TIP_W} ${inTop}
      L ${cx} ${inTop}
      A ${r} ${r} 0 0 1 ${cx} ${inBot}
      L ${LEFT_X + TIP_W} ${inBot}
      Z
    `;
    fillPath.setAttribute("d", fillD);
    thumbGroup.setAttribute("transform", `translate(${cx.toFixed(2)}, 0)`);
    valEl.textContent = param.fmt(value);
  }

  function setParameter(id, value, sendToDSP = true) {
    const def = PARAMS.find((p) => p.id === id);
    if (!def) return;
    const clamped = Math.min(def.max, Math.max(def.min, value));
    state[id] = clamped;

    if (sendToDSP && patchConnection?.sendEventOrValue) {
      patchConnection.sendEventOrValue(id, clamped);
    }
    updateSliderVisual(id, clamped);
  }

  function updateBarVisuals() {
    freezeBtn.classList.toggle("frozen", state.freeze === 1);
    modeButtons.forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.mode) === state.quantMode);
    });
    rootSelect.value = String(state.rootKey);
    scaleSelect.value = String(state.scaleType);
    shimmerSelect.value = String(state.shimmerPitch);

    quantLed.classList.remove("active-snap", "active-delete");
    if (state.quantMode === 1) quantLed.classList.add("active-snap");
    if (state.quantMode === 2) quantLed.classList.add("active-delete");
  }

  function setDiscreteParameter(id, value, sendToDSP = true) {
    let val = Math.round(Number(value));
    if (id === "freeze")       val = Math.min(1, Math.max(0, val));
    if (id === "shimmerPitch") val = Math.min(4, Math.max(0, val));
    if (id === "quantMode")    val = Math.min(2, Math.max(0, val));
    if (id === "rootKey")      val = Math.min(11, Math.max(0, val));
    if (id === "scaleType")    val = Math.min(7, Math.max(0, val));

    state[id] = val;
    if (sendToDSP && patchConnection?.sendEventOrValue) {
      patchConnection.sendEventOrValue(id, val);
    }
    updateBarVisuals();
  }

  freezeBtn.addEventListener("click", () => {
    setDiscreteParameter("freeze", state.freeze === 0 ? 1 : 0, true);
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setDiscreteParameter("quantMode", Number(btn.dataset.mode), true);
    });
  });

  rootSelect.addEventListener("change", (e) => {
    setDiscreteParameter("rootKey", Number(e.target.value), true);
  });

  scaleSelect.addEventListener("change", (e) => {
    setDiscreteParameter("scaleType", Number(e.target.value), true);
  });

  shimmerSelect.addEventListener("change", (e) => {
    setDiscreteParameter("shimmerPitch", Number(e.target.value), true);
  });

  if (patchConnection) {
    PARAMS.forEach((p) => {
      patchConnection.addParameterListener?.(p.id, (val) => setParameter(p.id, val, false));
      patchConnection.requestParameterValue?.(p.id);
    });

    ["freeze", "shimmerPitch", "quantMode", "rootKey", "scaleType"].forEach((id) => {
      patchConnection.addParameterListener?.(id, (val) => setDiscreteParameter(id, val, false));
      patchConnection.requestParameterValue?.(id);
    });

    patchConnection.addEndpointListener?.("frameOut", (frame) => {
      pushLiveFrame(frame);
      renderDisplay();
    });
  }

  miniScope.addEventListener("pointerdown", (e) => {
    miniScope.setPointerCapture(e.pointerId);
    const scrub = (ev) => {
      const rect = miniScope.getBoundingClientRect();
      if (rect.width > 0) {
        const norm = Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width));
        setParameter("preDelay", norm * 100.0, true);
      }
    };
    scrub(e);
    const onUp = () => {
      miniScope.removeEventListener("pointermove", scrub);
      miniScope.removeEventListener("pointerup", onUp);
    };
    miniScope.addEventListener("pointermove", scrub);
    miniScope.addEventListener("pointerup", onUp);
  });

  window.addEventListener("resize", renderDisplay);
  updateBarVisuals();
  requestAnimationFrame(() => renderDisplay());

  return root;
}