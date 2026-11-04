/**
 * Portfolio UI Builder Cursors (swarm.js)
 * Original clean-room implementation created specifically for Hizkia Daud's portfolio.
 * Simulates collaborative UI design cursors constructing the live page layout,
 * drawing & copying image placeholders before morphing them into real photos,
 * orbiting the user's pointer when idle, and scattering on scroll to build new sections.
 */
(() => {
  "use strict";

  const API_KEY = "__swarmRebuild";
  const STORAGE_KEY = "swarm_cursor_disabled";

  if (window[API_KEY] && window[API_KEY].active) {
    return;
  }

  const AGENT_COLORS = [
    "#1677b8",
    "#0ea5e9",
    "#10b981",
    "#f59e0b",
    "#ef4444",
    "#8b5cf6",
    "#ec4899",
    "#14b8a6",
    "#f97316",
    "#6366f1",
  ];

  const AGENT_COUNT = 10;

  const CONTAINER_SELECTOR = [
    ".skill-group",
    ".project-teaser-card",
    ".experience-group",
    ".highlight-card",
    ".project-card",
    ".case-focus-grid > article",
    ".case-prototype__inner",
  ].join(", ");

  const MEDIA_SELECTOR = [
    ".hero-photo",
    ".project-teaser-images > div",
    ".projects-hero-collage > figure",
    ".highlight-image",
    ".project-card-image",
    ".ui-case-cover",
    ".case-screen-gallery__visual",
  ].join(", ");

  const MEDIA_GROUP_SELECTOR = [
    ".project-teaser-images",
    ".projects-hero-collage",
    ".project-grid",
    ".case-screen-gallery",
  ].join(", ");

  const BUTTON_SELECTOR = [
    ".brand",
    ".nav-links > a",
    ".nav-contact",
    ".menu-button",
    ".btn",
    ".scroll-cue",
    ".tag-list > span",
    ".project-tags > span",
    ".project-teaser-copy > strong",
    ".footer-row > a",
  ].join(", ");

  const TEXT_SELECTOR = [
    "h1",
    "h2",
    "h3",
    "h4",
    "p",
    ".project-teaser-copy > span",
    ".experience-group article > span",
    ".project-year",
    ".project-card-copy > span",
    ".case-facts > div",
    "figcaption",
    ".contact-location",
    ".footer-row > span",
  ].join(", ");

  const ALL_TARGETS_SELECTOR = [
    CONTAINER_SELECTOR,
    MEDIA_SELECTOR,
    BUTTON_SELECTOR,
    TEXT_SELECTOR,
  ].join(", ");

  const STAGE_CSS = `
    #portfolio-cursor-stage {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none !important;
      z-index: 2147483640;
      overflow: hidden;
      contain: layout style paint;
      user-select: none;
      -webkit-user-select: none;
    }
    .pcs-frames,
    .pcs-agents {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .pcs-frame {
      position: absolute;
      left: 0;
      top: 0;
      box-sizing: border-box;
      border: 1.5px solid #1677b8;
      background: rgba(22, 119, 184, 0.04);
      pointer-events: none;
      will-change: transform, width, height;
    }
    .pcs-frame.is-text {
      background: rgba(22, 119, 184, 0.018);
    }
    .pcs-frame.is-media {
      background: transparent;
      overflow: visible;
    }
    .pcs-placeholder {
      position: absolute;
      inset: 0;
      display: none;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #e8eef5 0%, #dce5f0 100%);
      border: 1px solid rgba(22, 119, 184, 0.24);
      box-sizing: border-box;
      overflow: hidden;
    }
    .pcs-frame.is-media .pcs-placeholder {
      display: flex;
    }
    .pcs-media-icon {
      width: clamp(26px, 22%, 48px);
      height: clamp(26px, 22%, 48px);
      color: #6e86a0;
      opacity: 0.9;
    }
    .pcs-ghost {
      position: absolute;
      left: 0;
      top: 0;
      box-sizing: border-box;
      border: 1.5px dashed rgba(22, 119, 184, 0.72);
      background: rgba(226, 234, 243, 0.55);
      pointer-events: none;
      display: none;
      align-items: center;
      justify-content: center;
      z-index: -1;
    }
    .pcs-ghost .pcs-media-icon {
      opacity: 0.45;
    }
    .pcs-guide-h,
    .pcs-guide-v {
      position: absolute;
      pointer-events: none;
      display: none;
    }
    .pcs-frame.is-card .pcs-guide-h,
    .pcs-frame.is-media .pcs-guide-h,
    .pcs-frame.is-moving-text .pcs-guide-h {
      display: block;
      left: -100vw;
      right: -100vw;
      top: -1px;
      border-top: 1px dashed rgba(22, 119, 184, 0.32);
    }
    .pcs-frame.is-card .pcs-guide-v,
    .pcs-frame.is-media .pcs-guide-v,
    .pcs-frame.is-moving-text .pcs-guide-v {
      display: block;
      top: -100vh;
      bottom: -100vh;
      left: -1px;
      border-left: 1px dashed rgba(22, 119, 184, 0.32);
    }
    .pcs-handle {
      position: absolute;
      width: 6px;
      height: 6px;
      background: #ffffff;
      border: 1.5px solid #1677b8;
      box-sizing: border-box;
      z-index: 2;
    }
    .pcs-handle.tl { left: -3.5px; top: -3.5px; }
    .pcs-handle.tr { right: -3.5px; top: -3.5px; }
    .pcs-handle.bl { left: -3.5px; bottom: -3.5px; }
    .pcs-handle.br { right: -3.5px; bottom: -3.5px; }
    .pcs-badge {
      position: absolute;
      left: 50%;
      bottom: -22px;
      transform: translateX(-50%);
      background: #1677b8;
      color: #ffffff;
      font: 600 10px/1.2 "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
      padding: 2px 6px;
      border-radius: 3px;
      white-space: nowrap;
      letter-spacing: 0.02em;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.14);
      z-index: 3;
    }
    .pcs-caret {
      position: absolute;
      width: 2px;
      background: #1677b8;
      left: 0;
      top: 0;
      display: none;
      animation: pcsCaretBlink 0.5s steps(2, start) infinite;
    }
    .pcs-frame.is-text .pcs-caret {
      display: block;
    }
    @keyframes pcsCaretBlink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.2; }
    }
    .pcs-agent {
      position: absolute;
      left: 0;
      top: 0;
      width: 24px;
      height: 24px;
      margin-left: -10px;
      margin-top: -10px;
      transform-origin: 10px 10px;
      pointer-events: none;
      will-change: transform;
      filter: drop-shadow(0 2px 4px rgba(15, 23, 42, 0.22));
    }
    .pcs-agent svg {
      display: block;
      width: 24px;
      height: 24px;
      overflow: visible;
    }
    .pcs-agent .pcs-icon-arrow,
    .pcs-agent .pcs-icon-copy,
    .pcs-agent .pcs-icon-cross,
    .pcs-agent .pcs-icon-ibeam {
      display: none;
    }
    .pcs-agent[data-tool="arrow"] .pcs-icon-arrow {
      display: block;
    }
    .pcs-agent[data-tool="copy"] .pcs-icon-copy {
      display: block;
    }
    .pcs-agent[data-tool="cross"] .pcs-icon-cross {
      display: block;
    }
    .pcs-agent[data-tool="ibeam"] .pcs-icon-ibeam {
      display: block;
    }
  `;

  const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpAngle = (current, target, t) => {
    const delta = ((((target - current) % 360) + 540) % 360) - 180;
    return current + delta * t;
  };
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const easeInOutCubic = (t) => {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };

  function isSwarmDisabled() {
    try {
      return sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch (_) {
      return false;
    }
  }

  function setSwarmDisabled(disabled) {
    try {
      if (disabled) sessionStorage.setItem(STORAGE_KEY, "1");
      else sessionStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
  }

  function syncToggleButtons(active) {
    for (const btn of document.querySelectorAll("[data-swarm-toggle]")) {
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
      const label = active ? "Nonaktifkan animasi kursor" : "Aktifkan animasi kursor";
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
    }
  }

  function createAgentElement(color) {
    const el = document.createElement("div");
    el.className = "pcs-agent";
    el.setAttribute("data-tool", "arrow");
    el.innerHTML = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <g class="pcs-icon-arrow">
          <path d="M3.5 2.4L19.4 9.8L11.8 12.2L9.1 19.6L3.5 2.4Z" fill="${color}" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round"/>
        </g>
        <g class="pcs-icon-copy">
          <path d="M3.5 2.4L19.4 9.8L11.8 12.2L9.1 19.6L3.5 2.4Z" fill="${color}" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round"/>
          <circle cx="18.5" cy="18.5" r="5" fill="#1677b8" stroke="#ffffff" stroke-width="1.4"/>
          <path d="M18.5 16V21M16 18.5H21" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>
        </g>
        <g class="pcs-icon-cross">
          <path d="M12 3V21M3 12H21" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M12 3V21M3 12H21" stroke="${color}" stroke-width="1.6" stroke-linecap="round"/>
        </g>
        <g class="pcs-icon-ibeam">
          <path d="M8 4H16M12 4V20M8 20H16" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M8 4H16M12 4V20M8 20H16" stroke="${color}" stroke-width="1.6" stroke-linecap="round"/>
        </g>
      </svg>
    `;
    return el;
  }

  const MEDIA_ICON_SVG = `
    <svg class="pcs-media-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2"/>
      <circle cx="8.5" cy="8.5" r="1.6"/>
      <path d="M21 15l-5-5L5 21"/>
    </svg>
  `;

  function createFrameElement() {
    const el = document.createElement("div");
    el.className = "pcs-frame";
    el.innerHTML = `
      <span class="pcs-guide-h"></span>
      <span class="pcs-guide-v"></span>
      <div class="pcs-ghost">${MEDIA_ICON_SVG}</div>
      <div class="pcs-placeholder">${MEDIA_ICON_SVG}</div>
      <span class="pcs-handle tl"></span>
      <span class="pcs-handle tr"></span>
      <span class="pcs-handle bl"></span>
      <span class="pcs-handle br"></span>
      <span class="pcs-caret"></span>
      <span class="pcs-badge"></span>
    `;
    return {
      root: el,
      placeholder: el.querySelector(".pcs-placeholder"),
      ghost: el.querySelector(".pcs-ghost"),
      caret: el.querySelector(".pcs-caret"),
      badge: el.querySelector(".pcs-badge"),
    };
  }

  class PortfolioCursorBuilder {
    constructor() {
      this.dead = false;
      this.raf = 0;
      this.lastTime = performance.now();
      this.tasks = [];
      this.agents = [];
      this.unbinds = [];
      this.mouse = {
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.45,
        known: false,
      };
      this.elapsed = 0;
      this.touchMQ = window.matchMedia("(hover: none), (pointer: coarse)");
      this.stage = null;
      this.framesLayer = null;
      this.agentsLayer = null;
    }

    init() {
      this.mountStage();
      this.bindEvents();
      this.scanTargets(null);
      this.spawnAgents();
      this.lastTime = performance.now();
      const loop = (now) => {
        if (this.dead) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
        this.lastTime = now;
        this.step(dt);
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    }

    mountStage() {
      for (const old of document.querySelectorAll("#portfolio-cursor-stage, swarm-rebuild")) {
        old.remove();
      }
      let styleEl = document.getElementById("portfolio-cursor-stage-style");
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "portfolio-cursor-stage-style";
        styleEl.textContent = STAGE_CSS;
        document.head.appendChild(styleEl);
      }
      const stage = document.createElement("div");
      stage.id = "portfolio-cursor-stage";
      stage.setAttribute("aria-hidden", "true");

      const framesLayer = document.createElement("div");
      framesLayer.className = "pcs-frames";
      const agentsLayer = document.createElement("div");
      agentsLayer.className = "pcs-agents";

      stage.appendChild(framesLayer);
      stage.appendChild(agentsLayer);
      document.body.appendChild(stage);

      this.stage = stage;
      this.framesLayer = framesLayer;
      this.agentsLayer = agentsLayer;
    }

    classifyElement(el) {
      if (el.matches(CONTAINER_SELECTOR)) return "card";
      if (el.matches(MEDIA_SELECTOR)) return "media";
      if (el.matches(BUTTON_SELECTOR)) return "button";
      return "text";
    }

    scanTargets(prebuiltSelector) {
      document.documentElement.classList.add("swarm-capturing");
      for (const rev of document.querySelectorAll(".reveal")) {
        rev.classList.add("is-visible");
      }
      for (const img of document.querySelectorAll('img[loading="lazy"]')) {
        img.loading = "eager";
      }

      const candidates = [...document.querySelectorAll(ALL_TARGETS_SELECTOR)];
      const taskMap = new Map();
      const mediaGroupMasters = new Map();
      const tasks = [];
      const scrollX = window.scrollX;
      const scrollY = window.scrollY;

      for (const el of candidates) {
        if (el.closest("[data-swarm-toggle]")) continue;
        if (prebuiltSelector && el.closest(prebuiltSelector)) continue;

        const cs = window.getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) {
          continue;
        }
        const rect = el.getBoundingClientRect();
        if (rect.width < 4 || rect.height < 4) continue;

        const kind = this.classifyElement(el);
        const inHeader = !!el.closest(".site-header");
        const docTop = inHeader ? rect.top : rect.top + scrollY;
        const docBottom = inHeader ? rect.bottom : rect.bottom + scrollY;
        const docLeft = rect.left + scrollX;

        const textLen = kind === "text" ? (el.textContent || "").trim().length : 0;
        const area = rect.width * rect.height;
        const isHeading = kind === "text" && el.matches("h1, h2, h3");
        const hasTextShift =
          kind === "text" &&
          !inHeader &&
          (isHeading ||
            el.matches("h4, .eyebrow, .section-label, .hero-description, .lead, .section-intro__description, .case-lead") ||
            tasks.length % 2 === 0);

        const dirX = tasks.length % 2 === 0 ? 1 : -1;
        const dirY = tasks.length % 3 === 0 ? -1 : 1;
        // Keep the slide small on narrow screens so shifted text never pokes past the screen edge
        const shiftScale = window.innerWidth <= 640 ? 0.3 : 1;
        const shiftX = hasTextShift ? dirX * (isHeading ? 28 : 20) * shiftScale : 0;
        const shiftY = hasTextShift ? dirY * (isHeading ? 16 : 12) : 0;
        const startScale = isHeading ? 0.84 : 1;

        let duration = 0.5;
        if (inHeader) {
          duration = 0.28;
        } else if (kind === "media") {
          duration = clamp(0.92 + Math.sqrt(area) * 0.0006, 0.92, 1.25);
        } else if (kind === "text") {
          const baseTextDur = clamp(0.42 + Math.min(textLen, 180) * 0.0024, 0.42, 0.82);
          duration = hasTextShift ? baseTextDur + 0.34 : baseTextDur;
        } else if (kind === "button") {
          duration = 0.38;
        } else {
          duration = clamp(0.36 + Math.sqrt(area) * 0.0004, 0.36, 0.58);
        }

        const task = {
          id: tasks.length,
          el,
          kind,
          inHeader,
          docTop,
          docBottom,
          docLeft,
          width: rect.width,
          height: rect.height,
          duration,
          progress: 0,
          settleTimer: 0,
          state: "wait",
          needed: inHeader,
          parentTask: null,
          copyFrom: null,
          hasTextShift,
          shiftX,
          shiftY,
          startScale,
          frame: null,
        };

        if (kind === "media") {
          const groupEl = el.closest(MEDIA_GROUP_SELECTOR);
          if (groupEl) {
            if (!mediaGroupMasters.has(groupEl)) {
              mediaGroupMasters.set(groupEl, task);
            } else {
              task.copyFrom = mediaGroupMasters.get(groupEl);
            }
          }
        }

        taskMap.set(el, task);
        tasks.push(task);
      }

      // Link child tasks inside card/container tasks so containers are built before their inner items
      for (const task of tasks) {
        let p = task.el.parentElement;
        while (p && p !== document.body) {
          if (taskMap.has(p)) {
            task.parentTask = taskMap.get(p);
            break;
          }
          p = p.parentElement;
        }
      }

      document.documentElement.classList.remove("swarm-capturing");
      document.documentElement.removeAttribute("data-swarm-lock-all");

      for (const task of tasks) {
        task.el.setAttribute("data-swarm-lock", "");
      }

      this.tasks = tasks;
      this.updateViewportNeeds();
    }

    spawnAgents() {
      const touchMode = this.touchMQ.matches;
      const startX = window.innerWidth * 0.5;
      const startY = window.innerHeight * 0.35;

      for (let i = 0; i < AGENT_COUNT; i++) {
        const color = AGENT_COLORS[i % AGENT_COLORS.length];
        const el = createAgentElement(color);
        this.agentsLayer.appendChild(el);

        const angle = (i / AGENT_COUNT) * Math.PI * 2 + (i % 3) * 0.18;
        const radius = touchMode
          ? Math.max(window.innerWidth, window.innerHeight) * 0.7 + 60
          : 44 + ((i * 17) % 52);
        const x = startX + Math.cos(angle) * radius;
        const y = startY + Math.sin(angle) * radius;
        const swirlSpeed = 215 + ((i * 29) % 125);
        const tx = -Math.sin(angle);
        const ty = Math.cos(angle);
        const initTangentDeg = (Math.atan2(ty, tx) * 180) / Math.PI + 131;

        this.agents.push({
          id: i,
          el,
          color,
          x,
          y,
          vx: tx * swirlSpeed,
          vy: ty * swirlSpeed,
          angle: initTangentDeg,
          tool: "arrow",
          task: null,
          phase: "idle",
          orbitRadius: radius,
          swirlSpeed,
          radialAmp: 10 + (i % 4) * 4,
          radialFreq: 1.3 + (i % 5) * 0.32,
          radialPhase: i * 1.15,
          steerRate: 4.8 + (i % 4) * 0.85,
        });
      }
    }

    updateViewportNeeds() {
      const scrollY = window.scrollY;
      const vh = window.innerHeight;
      const docH = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight
      );
      const atBottom = scrollY + vh >= docH - 48;
      const viewTop = scrollY - 80;
      const viewBottom = atBottom ? scrollY + vh + 120 : scrollY + vh - 30;

      const markTaskNeeded = (t) => {
        if (!t || t.state === "done") return;
        t.needed = true;
        if (t.parentTask && t.parentTask.state !== "done") {
          markTaskNeeded(t.parentTask);
        }
        if (t.copyFrom && t.copyFrom.state !== "done") {
          markTaskNeeded(t.copyFrom);
        }
      };

      for (const task of this.tasks) {
        if (task.state === "done") continue;
        if (task.inHeader || task.state === "active") {
          markTaskNeeded(task);
          continue;
        }
        const rect = task.el.getBoundingClientRect();
        const absTop = rect.top + scrollY;
        const absBottom = rect.bottom + scrollY;
        task.docTop = absTop;
        task.docBottom = absBottom;
        task.docLeft = rect.left + window.scrollX;

        if (absTop <= viewBottom && absBottom >= viewTop) {
          markTaskNeeded(task);
        } else {
          task.needed = false;
        }
      }
    }

    getAvailableTasks() {
      const ready = [];
      for (const task of this.tasks) {
        if (task.state !== "wait" || !task.needed) continue;
        if (task.parentTask && task.parentTask.state !== "done") continue;
        // Allow sibling images to start copying as soon as the master placeholder box is drawn (progress >= 0.36)
        if (
          task.copyFrom &&
          task.copyFrom.state !== "done" &&
          !(task.copyFrom.state === "active" && task.copyFrom.progress >= 0.36)
        ) {
          continue;
        }
        ready.push(task);
      }
      return ready;
    }

    pickBestTask(agent, available) {
      let best = null;
      let bestScore = Infinity;
      const scrollY = window.scrollY;

      for (const task of available) {
        const anchorEl = task.copyFrom ? task.copyFrom.el : task.el;
        const rect = anchorEl.getBoundingClientRect();
        const tx = rect.left + Math.min(24, rect.width * 0.25);
        const ty = rect.top + Math.min(18, rect.height * 0.25);
        const dist = Math.hypot(tx - agent.x, ty - agent.y);

        // Header items get top priority, then containers/media, then top-to-bottom order
        const headerBonus = task.inHeader ? -50000 : 0;
        const containerBonus = task.kind === "card" ? -800 : task.kind === "media" ? -450 : 0;
        const score = headerBonus + containerBonus + (task.docTop - scrollY) * 1.4 + dist * 0.55;

        if (score < bestScore) {
          bestScore = score;
          best = task;
        }
      }
      return best;
    }

    setAgentTool(agent, tool) {
      if (agent.tool !== tool) {
        agent.tool = tool;
        agent.el.setAttribute("data-tool", tool);
      }
    }

    startTaskBuild(task) {
      task.el.removeAttribute("data-swarm-lock");
      task.el.setAttribute("data-swarm-building", "");

      const frame = createFrameElement();
      if (task.kind === "text") {
        frame.root.classList.add("is-text");
      } else if (task.kind === "media") {
        frame.root.classList.add("is-media");
      } else if (task.kind === "card") {
        frame.root.classList.add("is-card");
      }
      this.framesLayer.appendChild(frame.root);
      task.frame = frame;

      if (task.kind === "text") {
        task.el.style.clipPath = "inset(0px 100% 0px 0px)";
        if (task.hasTextShift) {
          task.el.style.transformOrigin = "left top";
          task.el.style.transform = `translate3d(${task.shiftX}px, ${task.shiftY}px, 0) scale(${task.startScale})`;
        }
      } else if (task.kind === "media") {
        // Real photo stays hidden while placeholder wireframe is drawn & copied
        task.el.style.opacity = "0";
        task.el.style.transform = "scale(0.96)";
      } else {
        task.el.style.clipPath = "inset(0px 100% 100% 0px)";
        task.el.style.opacity = "0.25";
      }
    }

    updateMediaTaskBuild(agent, task, rect, w, h, dt) {
      const rawP = task.progress;

      if (task.copyFrom) {
        // Sibling image in a collage/gallery:
        // Stage 1 (0 -> 0.66): Copy-drag placeholder box from master image to target slot
        // Stage 2 (0.66 -> 1.0): Morph placeholder into the actual image
        const srcRect = task.copyFrom.el.getBoundingClientRect();
        if (rawP < 0.66) {
          const cp = easeInOutCubic(rawP / 0.66);
          this.setAgentTool(agent, "copy");

          const curX = lerp(srcRect.left, rect.left, cp);
          const curY = lerp(srcRect.top, rect.top, cp);
          const curW = lerp(srcRect.width, w, cp);
          const curH = lerp(srcRect.height, h, cp);

          task.el.style.opacity = "0";

          if (task.frame) {
            task.frame.root.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
            task.frame.root.style.width = `${curW.toFixed(1)}px`;
            task.frame.root.style.height = `${curH.toFixed(1)}px`;
            task.frame.placeholder.style.opacity = "1";
            task.frame.badge.textContent = `Copy · ${Math.round(curW)} × ${Math.round(curH)}`;

            // Show dashed source ghost at master image position
            task.frame.ghost.style.display = "flex";
            task.frame.ghost.style.transform = `translate3d(${(srcRect.left - curX).toFixed(1)}px, ${(srcRect.top - curY).toFixed(1)}px, 0)`;
            task.frame.ghost.style.width = `${srcRect.width.toFixed(1)}px`;
            task.frame.ghost.style.height = `${srcRect.height.toFixed(1)}px`;
          }

          const targetX = curX + curW * 0.58;
          const targetY = curY + curH * 0.58;
          agent.x = lerp(agent.x, targetX, Math.min(1, dt * 28));
          agent.y = lerp(agent.y, targetY, Math.min(1, dt * 28));
          agent.angle = -25;
        } else {
          // Morph copied placeholder into the real image
          const mp = easeOutCubic((rawP - 0.66) / 0.34);
          this.setAgentTool(agent, "arrow");

          task.el.style.opacity = String(mp.toFixed(3));
          const sc = 0.96 + 0.04 * mp;
          task.el.style.transform = `scale(${sc.toFixed(3)})`;

          if (task.frame) {
            task.frame.ghost.style.display = "none";
            task.frame.root.style.transform = `translate3d(${rect.left.toFixed(1)}px, ${rect.top.toFixed(1)}px, 0)`;
            task.frame.root.style.width = `${w.toFixed(1)}px`;
            task.frame.root.style.height = `${h.toFixed(1)}px`;
            task.frame.placeholder.style.opacity = String((1 - mp).toFixed(3));
            task.frame.badge.textContent = `${Math.round(w)} × ${Math.round(h)}`;
          }

          const targetX = rect.left + w;
          const targetY = rect.top + h;
          agent.x = lerp(agent.x, targetX, Math.min(1, dt * 20));
          agent.y = lerp(agent.y, targetY, Math.min(1, dt * 20));
          agent.angle = -25;
        }
        return;
      }

      // Standalone / Master image:
      // Stage 1 (0 -> 0.36): Crosshair drags out the initial gray placeholder box at an offset
      // Stage 2 (0.36 -> 0.72): Cursor duplicates/copies the placeholder box from the ghost source into final position
      // Stage 3 (0.72 -> 1.0): Copied placeholder transforms smoothly into the real photo
      const offX = -Math.min(44, Math.max(24, w * 0.12));
      const offY = Math.min(32, Math.max(18, h * 0.08));

      if (rawP < 0.36) {
        const dp = easeOutCubic(rawP / 0.36);
        this.setAgentTool(agent, "cross");

        const srcX = rect.left + offX;
        const srcY = rect.top + offY;
        const curW = w * (0.16 + 0.84 * dp);
        const curH = h * (0.16 + 0.84 * dp);
        task.el.style.opacity = "0";

        if (task.frame) {
          task.frame.ghost.style.display = "none";
          task.frame.root.style.transform = `translate3d(${srcX.toFixed(1)}px, ${srcY.toFixed(1)}px, 0)`;
          task.frame.root.style.width = `${curW.toFixed(1)}px`;
          task.frame.root.style.height = `${curH.toFixed(1)}px`;
          task.frame.placeholder.style.opacity = "1";
          task.frame.badge.textContent = `${Math.round(curW)} × ${Math.round(curH)}`;
        }

        agent.x = lerp(agent.x, srcX + curW, Math.min(1, dt * 26));
        agent.y = lerp(agent.y, srcY + curH, Math.min(1, dt * 26));
        agent.angle = 0;
      } else if (rawP < 0.72) {
        const cp = easeInOutCubic((rawP - 0.36) / 0.36);
        this.setAgentTool(agent, "copy");

        const srcX = rect.left + offX;
        const srcY = rect.top + offY;
        const curX = lerp(srcX, rect.left, cp);
        const curY = lerp(srcY, rect.top, cp);
        task.el.style.opacity = "0";

        if (task.frame) {
          task.frame.root.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
          task.frame.root.style.width = `${w.toFixed(1)}px`;
          task.frame.root.style.height = `${h.toFixed(1)}px`;
          task.frame.placeholder.style.opacity = "1";
          task.frame.badge.textContent = `Copy · ${Math.round(w)} × ${Math.round(h)}`;

          task.frame.ghost.style.display = "flex";
          task.frame.ghost.style.transform = `translate3d(${(srcX - curX).toFixed(1)}px, ${(srcY - curY).toFixed(1)}px, 0)`;
          task.frame.ghost.style.width = `${w.toFixed(1)}px`;
          task.frame.ghost.style.height = `${h.toFixed(1)}px`;
        }

        const targetX = curX + w * 0.58;
        const targetY = curY + h * 0.58;
        agent.x = lerp(agent.x, targetX, Math.min(1, dt * 28));
        agent.y = lerp(agent.y, targetY, Math.min(1, dt * 28));
        agent.angle = -25;
      } else {
        const mp = easeOutCubic((rawP - 0.72) / 0.28);
        this.setAgentTool(agent, "arrow");

        task.el.style.opacity = String(mp.toFixed(3));
        const sc = 0.96 + 0.04 * mp;
        task.el.style.transform = `scale(${sc.toFixed(3)})`;

        if (task.frame) {
          task.frame.ghost.style.display = "none";
          task.frame.root.style.transform = `translate3d(${rect.left.toFixed(1)}px, ${rect.top.toFixed(1)}px, 0)`;
          task.frame.root.style.width = `${w.toFixed(1)}px`;
          task.frame.root.style.height = `${h.toFixed(1)}px`;
          task.frame.placeholder.style.opacity = String((1 - mp).toFixed(3));
          task.frame.badge.textContent = `${Math.round(w)} × ${Math.round(h)}`;
        }

        agent.x = lerp(agent.x, rect.left + w, Math.min(1, dt * 20));
        agent.y = lerp(agent.y, rect.top + h, Math.min(1, dt * 20));
        agent.angle = -25;
      }
    }

    updateTaskBuild(agent, task, dt) {
      task.progress = Math.min(1, task.progress + dt / task.duration);
      const p = easeOutCubic(task.progress);
      const rect = task.el.getBoundingClientRect();
      const w = Math.max(8, rect.width);
      const h = Math.max(8, rect.height);

      if (task.kind === "media") {
        this.updateMediaTaskBuild(agent, task, rect, w, h, dt);
      } else if (task.kind === "text") {
        if (task.hasTextShift) {
          const split = 0.58;
          if (task.progress < split) {
            // Stage 1: Type out text at offset position (and initial scale for headings)
            const tp = easeOutCubic(task.progress / split);
            this.setAgentTool(agent, "ibeam");
            task.el.style.transformOrigin = "left top";
            task.el.style.transform = `translate3d(${task.shiftX}px, ${task.shiftY}px, 0) scale(${task.startScale})`;

            const rightInset = Math.max(0, (1 - tp) * 100).toFixed(1);
            task.el.style.clipPath = `inset(0px ${rightInset}% 0px 0px)`;

            const liveRect = task.el.getBoundingClientRect();
            const lw = Math.max(8, liveRect.width);
            const lh = Math.max(8, liveRect.height);
            const caretX = clamp(lw * tp, 0, lw);
            const caretH = Math.min(lh, Math.max(16, lh * 0.86));
            const caretY = (lh - caretH) * 0.5;

            if (task.frame) {
              task.frame.root.classList.remove("is-moving-text");
              task.frame.caret.style.display = "block";
              task.frame.root.style.transform = `translate3d(${liveRect.left.toFixed(1)}px, ${liveRect.top.toFixed(1)}px, 0)`;
              task.frame.root.style.width = `${lw.toFixed(1)}px`;
              task.frame.root.style.height = `${lh.toFixed(1)}px`;
              task.frame.caret.style.transform = `translate3d(${caretX.toFixed(1)}px, ${caretY.toFixed(1)}px, 0)`;
              task.frame.caret.style.height = `${caretH.toFixed(1)}px`;
              task.frame.badge.textContent = `${Math.round(lw)} × ${Math.round(lh)}`;
            }

            agent.x = lerp(agent.x, liveRect.left + caretX, Math.min(1, dt * 26));
            agent.y = lerp(agent.y, liveRect.top + lh * 0.5, Math.min(1, dt * 26));
            agent.angle = 0;
          } else {
            // Stage 2: Grab and move/scale the text block into its final alignment
            const mp = easeInOutCubic((task.progress - split) / (1 - split));
            this.setAgentTool(agent, "arrow");

            const curDx = task.shiftX * (1 - mp);
            const curDy = task.shiftY * (1 - mp);
            const curScale = lerp(task.startScale, 1, mp);

            task.el.style.clipPath = "none";
            task.el.style.transformOrigin = "left top";
            task.el.style.transform = `translate3d(${curDx.toFixed(2)}px, ${curDy.toFixed(2)}px, 0) scale(${curScale.toFixed(3)})`;

            const liveRect = task.el.getBoundingClientRect();
            const lw = Math.max(8, liveRect.width);
            const lh = Math.max(8, liveRect.height);

            if (task.frame) {
              task.frame.root.classList.add("is-moving-text");
              task.frame.caret.style.display = "none";
              task.frame.root.style.transform = `translate3d(${liveRect.left.toFixed(1)}px, ${liveRect.top.toFixed(1)}px, 0)`;
              task.frame.root.style.width = `${lw.toFixed(1)}px`;
              task.frame.root.style.height = `${lh.toFixed(1)}px`;
              task.frame.badge.textContent = `${Math.round(lw)} × ${Math.round(lh)}`;
            }

            const targetX = liveRect.left + Math.min(48, lw * 0.32);
            const targetY = liveRect.top + lh * 0.55;
            agent.x = lerp(agent.x, targetX, Math.min(1, dt * 26));
            agent.y = lerp(agent.y, targetY, Math.min(1, dt * 26));
            agent.angle = -25;
          }
        } else {
          this.setAgentTool(agent, "ibeam");
          const caretX = clamp(w * p, 0, w);
          const caretH = Math.min(h, Math.max(16, h * 0.86));
          const caretY = (h - caretH) * 0.5;

          const rightInset = Math.max(0, (1 - p) * 100).toFixed(1);
          task.el.style.clipPath = `inset(0px ${rightInset}% 0px 0px)`;

          if (task.frame) {
            task.frame.root.style.transform = `translate3d(${rect.left.toFixed(1)}px, ${rect.top.toFixed(1)}px, 0)`;
            task.frame.root.style.width = `${w.toFixed(1)}px`;
            task.frame.root.style.height = `${h.toFixed(1)}px`;
            task.frame.caret.style.transform = `translate3d(${caretX.toFixed(1)}px, ${caretY.toFixed(1)}px, 0)`;
            task.frame.caret.style.height = `${caretH.toFixed(1)}px`;
            task.frame.badge.textContent = `${Math.round(w)} × ${Math.round(h)}`;
          }

          const targetX = rect.left + caretX;
          const targetY = rect.top + h * 0.5;
          agent.x = lerp(agent.x, targetX, Math.min(1, dt * 26));
          agent.y = lerp(agent.y, targetY, Math.min(1, dt * 26));
          agent.angle = 0;
        }
      } else {
        this.setAgentTool(agent, "cross");
        const curW = w * (0.12 + 0.88 * p);
        const curH = h * (0.12 + 0.88 * p);
        const rightInset = Math.max(0, (1 - p) * 100).toFixed(1);
        const bottomInset = Math.max(0, (1 - p) * 100).toFixed(1);

        task.el.style.clipPath = `inset(0px ${rightInset}% ${bottomInset}% 0px)`;
        task.el.style.opacity = String((0.25 + 0.75 * p).toFixed(3));

        if (task.frame) {
          task.frame.root.style.transform = `translate3d(${rect.left.toFixed(1)}px, ${rect.top.toFixed(1)}px, 0)`;
          task.frame.root.style.width = `${curW.toFixed(1)}px`;
          task.frame.root.style.height = `${curH.toFixed(1)}px`;
          task.frame.badge.textContent = `${Math.round(curW)} × ${Math.round(curH)}`;
        }

        const targetX = rect.left + curW;
        const targetY = rect.top + curH;
        agent.x = lerp(agent.x, targetX, Math.min(1, dt * 24));
        agent.y = lerp(agent.y, targetY, Math.min(1, dt * 24));
        agent.angle = 0;
      }

      if (task.progress >= 1) {
        task.settleTimer += dt;
        if (task.settleTimer >= 0.06) {
          this.finishTask(agent, task);
        }
      }
    }

    finishTask(agent, task) {
      task.el.style.clipPath = "";
      task.el.style.opacity = "";
      task.el.style.transform = "";
      task.el.style.transformOrigin = "";
      task.el.removeAttribute("data-swarm-building");
      task.el.removeAttribute("data-swarm-lock");
      if (task.frame) {
        task.frame.root.remove();
        task.frame = null;
      }
      task.state = "done";
      agent.task = null;
      agent.phase = "idle";
      this.setAgentTool(agent, "arrow");
    }

    // Touch devices (phones/tablets): idle cursors fan out in different directions and
    // leave through the screen edge. They wait off-screen until new work scrolls into view.
    scatterAway(agent, dt) {
      this.setAgentTool(agent, "arrow");
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const margin = 80;
      const offscreen =
        agent.x < -margin || agent.x > vw + margin || agent.y < -margin || agent.y > vh + margin;
      if (offscreen) {
        agent.vx = 0;
        agent.vy = 0;
        return;
      }

      if (!agent.exit) {
        const dx = agent.x - vw * 0.5;
        const dy = agent.y - vh * 0.5;
        const base = Math.hypot(dx, dy) < 28 ? (agent.id / AGENT_COUNT) * Math.PI * 2 : Math.atan2(dy, dx);
        agent.exit = {
          angle: base + Math.sin(agent.id * 12.9898) * 0.55,
          curl: (agent.id % 2 === 0 ? 1 : -1) * (0.7 + (agent.id % 3) * 0.25),
          turned: 0,
          speed: 560 + ((agent.id * 53) % 280),
          age: 0,
        };
      }

      const e = agent.exit;
      e.age += dt;
      // Curve the flight path a little (max ~0.9 rad) so cursors swoop out instead of flying in straight lines
      if (Math.abs(e.turned) < 0.9) {
        const dTurn = e.curl * dt;
        e.angle += dTurn;
        e.turned += dTurn;
      }
      const speed = e.speed * Math.min(1, 0.3 + e.age * 1.1);
      const desVx = Math.cos(e.angle) * speed;
      const desVy = Math.sin(e.angle) * speed;
      const steer = Math.min(1, dt * 3.4);
      agent.vx = lerp(agent.vx, desVx, steer);
      agent.vy = lerp(agent.vy, desVy, steer);
      agent.x += agent.vx * dt;
      agent.y += agent.vy * dt;

      if (Math.hypot(agent.vx, agent.vy) > 6) {
        const targetDeg = (Math.atan2(agent.vy, agent.vx) * 180) / Math.PI + 131;
        agent.angle = lerpAngle(agent.angle, targetDeg, Math.min(1, dt * 12));
      }
    }

    step(dt) {
      this.updateViewportNeeds();
      const available = this.getAvailableTasks();

      // Assign available tasks to idle agents
      for (const agent of this.agents) {
        if (agent.task || available.length === 0) continue;
        const chosen = this.pickBestTask(agent, available);
        if (!chosen) continue;
        available.splice(available.indexOf(chosen), 1);
        chosen.state = "active";
        agent.task = chosen;
        agent.phase = "travel";
        agent.exit = null;
        this.setAgentTool(agent, "arrow");
      }

      const cx = this.mouse.x;
      const cy = this.mouse.y;
      this.elapsed += dt;

      for (const agent of this.agents) {
        if (agent.task) {
          const task = agent.task;
          if (agent.phase === "travel") {
            const anchorEl = task.copyFrom ? task.copyFrom.el : task.el;
            const rect = anchorEl.getBoundingClientRect();
            const startX = rect.left + (task.kind === "text" ? 4 : Math.min(18, rect.width * 0.2));
            const startY = rect.top + (task.kind === "text" ? Math.min(14, rect.height * 0.5) : Math.min(18, rect.height * 0.2));
            const dx = startX - agent.x;
            const dy = startY - agent.y;
            const dist = Math.hypot(dx, dy);

            if (dist < 22) {
              agent.x = startX;
              agent.y = startY;
              agent.phase = "build";
              this.startTaskBuild(task);
            } else {
              const speed = Math.max(920, dist * 9.5);
              const stepDist = Math.min(dist, speed * dt);
              agent.vx = (dx / dist) * speed;
              agent.vy = (dy / dist) * speed;
              agent.x += (dx / dist) * stepDist;
              agent.y += (dy / dist) * stepDist;
              const targetDeg = (Math.atan2(agent.vy, agent.vx) * 180) / Math.PI + 131;
              agent.angle = lerpAngle(agent.angle, targetDeg, Math.min(1, dt * 16));
            }
          } else if (agent.phase === "build") {
            this.updateTaskBuild(agent, task, dt);
          }
        } else if (this.touchMQ.matches) {
          // Phones/tablets have no hovering pointer to circle around: scatter out of the screen instead
          this.scatterAway(agent, dt);
        } else {
          // Idle: organic, physics-driven clockwise swirl around the user's cursor
          this.setAgentTool(agent, "arrow");

          const rx = agent.x - cx;
          const ry = agent.y - cy;
          const dist = Math.hypot(rx, ry) || 0.001;
          const ux = rx / dist;
          const uy = ry / dist;

          // Clockwise unit tangent vector around (cx, cy)
          const tx = -uy;
          const ty = ux;

          // Breathing personal radius so each cursor weaves organically in & out
          const desiredRadius =
            agent.orbitRadius +
            Math.sin(this.elapsed * agent.radialFreq + agent.radialPhase) * agent.radialAmp;
          const radialError = dist - desiredRadius;

          // When far from the user's cursor, pull more strongly toward the cursor;
          // when near the orbit band, let the clockwise tangential swirl dominate
          const pullStrength = dist > desiredRadius + 70 ? 5.2 : 3.1;
          const radialVel = clamp(-radialError * pullStrength, -680, 320);

          // Tangential speed scales smoothly so cursors far away fly in on a curved arc
          const swirlFactor = clamp(1 - Math.max(0, dist - 220) / 360, 0.45, 1.15);
          const tangVel = agent.swirlSpeed * swirlFactor;

          let desVx = tx * tangVel + ux * radialVel;
          let desVy = ty * tangVel + uy * radialVel;

          // Soft separation from other idle cursors so they don't clump or move on a rigid ring
          for (const other of this.agents) {
            if (other === agent || other.task) continue;
            const sx = agent.x - other.x;
            const sy = agent.y - other.y;
            const sDist = Math.hypot(sx, sy);
            if (sDist > 0.1 && sDist < 34) {
              const push = ((34 - sDist) / 34) * 190;
              desVx += (sx / sDist) * push;
              desVy += (sy / sDist) * push;
            }
          }

          const steer = Math.min(1, dt * agent.steerRate);
          agent.vx = lerp(agent.vx, desVx, steer);
          agent.vy = lerp(agent.vy, desVy, steer);

          agent.x += agent.vx * dt;
          agent.y += agent.vy * dt;

          const speed = Math.hypot(agent.vx, agent.vy);
          if (speed > 6) {
            const targetDeg = (Math.atan2(agent.vy, agent.vx) * 180) / Math.PI + 131;
            agent.angle = lerpAngle(agent.angle, targetDeg, Math.min(1, dt * 12));
          }
        }

        const rot = agent.tool === "arrow" ? ` rotate(${agent.angle.toFixed(1)}deg)` : "";
        agent.el.style.transform = `translate3d(${agent.x.toFixed(1)}px, ${agent.y.toFixed(1)}px, 0)${rot}`;
      }
    }

    rebuildAfterSwap(prebuiltSelector) {
      if (this.dead) return;
      setTimeout(() => {
        if (this.dead) return;
        this.clearAllLocks();
        for (const agent of this.agents) {
          agent.task = null;
          agent.phase = "idle";
          this.setAgentTool(agent, "arrow");
        }
        this.framesLayer.innerHTML = "";
        this.scanTargets(prebuiltSelector);
      }, 60);
    }

    bindEvents() {
      const on = (target, type, fn, opts) => {
        target.addEventListener(type, fn, opts);
        this.unbinds.push(() => target.removeEventListener(type, fn, opts));
      };

      on(
        window,
        "pointermove",
        (e) => {
          this.mouse.x = e.clientX;
          this.mouse.y = e.clientY;
          this.mouse.known = true;
        },
        { passive: true }
      );

      on(
        window,
        "scroll",
        () => {
          this.updateViewportNeeds();
        },
        { passive: true }
      );

      on(
        window,
        "resize",
        () => {
          this.updateViewportNeeds();
        },
        { passive: true }
      );

      const isLockedTarget = (target) => {
        if (!target || typeof target.closest !== "function") return false;
        if (target.closest("[data-swarm-toggle]")) return false;
        if (document.documentElement.hasAttribute("data-swarm-lock-all")) return true;
        return !!(target.closest("[data-swarm-lock]") || target.closest("[data-swarm-building]"));
      };

      const guardEvent = (e) => {
        if (isLockedTarget(e.target)) {
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      };

      for (const evt of ["click", "auxclick", "mousedown", "pointerdown", "touchstart"]) {
        on(window, evt, guardEvent, true);
      }

      on(
        window,
        "keydown",
        (e) => {
          if ((e.key === "Enter" || e.key === " ") && isLockedTarget(e.target)) {
            e.preventDefault();
            e.stopImmediatePropagation();
          }
        },
        true
      );

      const origPushState = history.pushState;
      const self = this;
      history.pushState = function (...args) {
        const res = origPushState.apply(this, args);
        if (!self.dead && args[0] && args[0].page === "projects") {
          self.rebuildAfterSwap(".site-header, .projects-hero");
        }
        return res;
      };
      this.unbinds.push(() => {
        if (history.pushState === origPushState) return;
        history.pushState = origPushState;
      });
    }

    clearAllLocks() {
      document.documentElement.classList.remove("swarm-capturing");
      document.documentElement.removeAttribute("data-swarm-lock-all");
      for (const task of this.tasks) {
        task.el.style.clipPath = "";
        task.el.style.opacity = "";
        task.el.style.transform = "";
        task.el.style.transformOrigin = "";
        task.el.removeAttribute("data-swarm-lock");
        task.el.removeAttribute("data-swarm-building");
        if (task.frame) {
          task.frame.root.remove();
          task.frame = null;
        }
      }
      for (const el of document.querySelectorAll("[data-swarm-lock], [data-swarm-building]")) {
        el.style.clipPath = "";
        el.style.opacity = "";
        el.style.transform = "";
        el.style.transformOrigin = "";
        el.removeAttribute("data-swarm-lock");
        el.removeAttribute("data-swarm-building");
      }
      for (const rev of document.querySelectorAll(".reveal")) {
        rev.classList.add("is-visible");
      }
    }

    destroy() {
      this.dead = true;
      cancelAnimationFrame(this.raf);
      for (const u of this.unbinds) u();
      this.unbinds = [];
      this.clearAllLocks();
      if (this.stage) {
        this.stage.remove();
        this.stage = null;
      }
    }
  }

  let instance = null;

  function start() {
    if (instance) return;
    syncToggleButtons(true);
    instance = new PortfolioCursorBuilder();
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        if (instance && !instance.dead) instance.init();
      }, { once: true });
    } else {
      instance.init();
    }
  }

  function stop() {
    syncToggleButtons(false);
    if (!instance) {
      document.documentElement.removeAttribute("data-swarm-lock-all");
      for (const el of document.querySelectorAll("[data-swarm-lock], [data-swarm-building]")) {
        el.style.clipPath = "";
        el.style.opacity = "";
        el.style.transform = "";
        el.removeAttribute("data-swarm-lock");
        el.removeAttribute("data-swarm-building");
      }
      for (const rev of document.querySelectorAll(".reveal")) {
        rev.classList.add("is-visible");
      }
      return;
    }
    const current = instance;
    instance = null;
    current.destroy();
  }

  function toggle() {
    if (instance) {
      setSwarmDisabled(true);
      stop();
    } else {
      setSwarmDisabled(false);
      start();
    }
  }

  function restart() {
    stop();
    setSwarmDisabled(false);
    start();
  }

  document.addEventListener(
    "click",
    (e) => {
      if (e.target && typeof e.target.closest === "function" && e.target.closest("[data-swarm-toggle]")) {
        e.preventDefault();
        toggle();
      }
    },
    true
  );

  window[API_KEY] = {
    start,
    stop,
    toggle,
    restart,
    get active() {
      return !!instance;
    },
    get app() {
      return instance;
    },
  };

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && !isSwarmDisabled()) {
    start();
  } else {
    stop();
  }
})();
