document.documentElement.classList.add("js");

const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");
const sectionLinks = [...document.querySelectorAll("[data-section]")];
const sections = [...document.querySelectorAll("main section[id]")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const projectTransitionLinks = [...document.querySelectorAll("[data-project-transition]")];
let prefetchedProjectDocument = null;
let renderedPathname = window.location.pathname;

if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

function replaceTransitionText(element, nextText, { eraseDelay = 18, typeDelay = 16, pauseDelay = 28 } = {}) {
  const currentText = element.textContent.trim();
  let eraseIndex = currentText.length;
  let typeIndex = 0;

  return new Promise((resolve) => {
    function typeNextCharacter() {
      typeIndex += 1;
      element.textContent = nextText.slice(0, typeIndex);
      if (typeIndex < nextText.length) window.setTimeout(typeNextCharacter, typeDelay);
      else resolve();
    }

    function erasePreviousCharacter() {
      eraseIndex -= 1;
      element.textContent = currentText.slice(0, Math.max(eraseIndex, 0));
      if (eraseIndex > 0) window.setTimeout(erasePreviousCharacter, eraseDelay);
      else window.setTimeout(typeNextCharacter, pauseDelay);
    }

    if (!currentText) typeNextCharacter();
    else erasePreviousCharacter();
  });
}

function playProjectMotion(
  element,
  keyframes,
  { duration = 900, easing = "cubic-bezier(0.65, 0, 0.35, 1)", delay = 0 } = {}
) {
  return element.animate(keyframes, {
    duration,
    easing,
    delay,
    fill: "both",
  });
}

function revealBackBrand() {
  const brand = document.querySelector(".brand");
  if (!brand) return;

  brand.setAttribute("href", "index.html#home");
  brand.setAttribute("aria-label", "Back to home");
  brand.classList.add("has-back", "is-revealing-back");
  if (!brand.querySelector(".brand-back-icon")) {
    brand.insertAdjacentHTML("afterbegin", '<span class="brand-back-icon" aria-hidden="true">&larr;</span>');
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(() => brand.classList.remove("is-revealing-back"));
  });
}

if (projectTransitionLinks.length) {
  fetch("projects.html", { credentials: "same-origin" })
    .then((response) => {
      if (!response.ok) throw new Error("The work page could not be prepared.");
      return response.text();
    })
    .then((html) => {
      prefetchedProjectDocument = new DOMParser().parseFromString(html, "text/html");
    })
    .catch(() => {
      prefetchedProjectDocument = null;
    });
}

function showPrefetchedProjectPage(destination) {
  if (!prefetchedProjectDocument) return false;

  const nextMain = prefetchedProjectDocument.querySelector("main");
  const nextFooter = prefetchedProjectDocument.querySelector("footer");
  if (!nextMain || !nextFooter) return false;

  document.querySelector("main")?.replaceWith(document.importNode(nextMain, true));
  document.querySelector("footer")?.replaceWith(document.importNode(nextFooter, true));
  document.title = prefetchedProjectDocument.title;

  const nextDescription = prefetchedProjectDocument.querySelector('meta[name="description"]')?.content;
  if (nextDescription) {
    document.querySelector('meta[name="description"]')?.setAttribute("content", nextDescription);
  }

  const pageLinks = {
    home: "index.html#home",
    about: "index.html#about",
    skills: "index.html#skills",
    projects: "projects.html",
    experience: "index.html#experience",
    contact: "index.html#contact",
  };

  const brand = document.querySelector(".brand");
  if (brand) {
    brand.setAttribute("href", "index.html#home");
    brand.setAttribute("aria-label", "Back to home");
    brand.classList.add("has-back");
    brand.classList.remove("is-revealing-back");
    if (!brand.querySelector(".brand-back-icon")) {
      brand.insertAdjacentHTML("afterbegin", '<span class="brand-back-icon" aria-hidden="true">&larr;</span>');
    }
  }
  document.querySelectorAll(".nav-links [data-section]").forEach((navLink) => {
    const section = navLink.dataset.section;
    if (pageLinks[section]) navLink.setAttribute("href", pageLinks[section]);
    const active = section === "projects";
    navLink.classList.toggle("is-active", active);
    if (active) navLink.setAttribute("aria-current", "page");
    else navLink.removeAttribute("aria-current");
  });
  document.querySelector(".nav-contact")?.setAttribute("href", "index.html#contact");

  document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
  document.querySelectorAll(".current-year").forEach((element) => {
    element.textContent = new Date().getFullYear();
  });

  history.pushState({ page: "projects" }, "", destination);
  renderedPathname = window.location.pathname;
  const root = document.documentElement;
  const previousScrollBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });

  requestAnimationFrame(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      document.querySelectorAll(
        ".project-transition-shell, .project-transition-clone, .project-transition-title-part, .project-transition-label-clone, .project-transition-description-clone"
      ).forEach((element) => element.remove());
      document.body.classList.remove("transitioning-to-projects");
      document.body.style.removeProperty("--transition-header-height");
      root.style.scrollBehavior = previousScrollBehavior;
    });
  });
  return true;
}

window.addEventListener("popstate", () => {
  if (window.location.pathname !== renderedPathname) {
    window.location.reload();
  }
});

if (false && !reducedMotion) {
  projectTransitionLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      event.preventDefault();
      const destination = link.href;
      const projectCardRect = link.getBoundingClientRect();
      const projectVisual = link.querySelector(".project-teaser-images");
      const projectTitle = document.querySelector("[data-project-title]");
      const projectTitleWord = projectTitle?.querySelector("[data-project-title-word]");
      const projectTitleAccent = projectTitle?.querySelector("[data-project-title-accent]");
      const projectLabel = document.querySelector("[data-project-label]");
      const projectDescription = document.querySelector("[data-project-description]");
      const visualRect = projectVisual?.getBoundingClientRect();
      const titleWordRect = projectTitleWord?.getBoundingClientRect();
      const titleAccentRect = projectTitleAccent?.getBoundingClientRect();
      const labelRect = projectLabel?.getBoundingClientRect();
      const descriptionRect = projectDescription?.getBoundingClientRect();
      const visualClone = projectVisual?.cloneNode(true);
      const cardShellClone = link.cloneNode(true);
      const titleWordClone = projectTitleWord?.cloneNode(true);
      const titleAccentClone = projectTitleAccent?.cloneNode(true);
      const labelClone = projectLabel?.cloneNode(true);
      const descriptionClone = projectDescription?.cloneNode(true);

      if (
        visualClone && visualRect &&
        cardShellClone && projectCardRect &&
        titleWordClone && titleWordRect && projectTitleWord &&
        titleAccentClone && titleAccentRect && projectTitleAccent && projectTitle &&
        labelClone && labelRect && projectLabel &&
        descriptionClone && descriptionRect && projectDescription
      ) {
        const headerHeight = document.querySelector(".site-header")?.getBoundingClientRect().height ?? 76;
        const measurement = document.createElement("div");
        measurement.className = "projects-hero container";
        measurement.style.visibility = "hidden";
        measurement.style.pointerEvents = "none";
        measurement.innerHTML = `
          <div class="projects-hero-copy">
            <p class="eyebrow" data-measured-project-label>Selected work</p>
            <h1 data-measured-project-title aria-label="My work.">
              <span data-measured-project-title-word>My</span><br>
              <span data-measured-project-title-accent>work.</span>
            </h1>
            <p data-measured-project-description>A collection of posters and visual experiments focused on layout, typography, color, and photo editing.</p>
            <a class="scroll-cue" href="#highlight">View projects <span>&darr;</span></a>
          </div>
          <div class="projects-hero-collage"></div>
        `;
        document.body.appendChild(measurement);

        const measurementRect = measurement.getBoundingClientRect();
        const measuredVisualRect = measurement.lastElementChild?.getBoundingClientRect();
        const measuredTitleWord = measurement.querySelector("[data-measured-project-title-word]");
        const measuredTitleAccent = measurement.querySelector("[data-measured-project-title-accent]");
        const measuredLabel = measurement.querySelector("[data-measured-project-label]");
        const measuredTitleWordRect = measuredTitleWord?.getBoundingClientRect();
        const measuredTitleAccentRect = measuredTitleAccent?.getBoundingClientRect();
        const measuredLabelRect = measuredLabel?.getBoundingClientRect();
        const targetTitleWordStyle = measuredTitleWord ? getComputedStyle(measuredTitleWord) : null;
        const targetTitleAccentStyle = measuredTitleAccent ? getComputedStyle(measuredTitleAccent) : null;
        const targetLabelStyle = measuredLabel ? getComputedStyle(measuredLabel) : null;
        const sourceTitleWordStyle = getComputedStyle(projectTitleWord);
        const sourceTitleAccentStyle = getComputedStyle(projectTitleAccent);
        const sourceLabelStyle = getComputedStyle(projectLabel);
        const sourceDescriptionStyle = getComputedStyle(projectDescription);

        const targetVisualTop = measuredVisualRect
          ? headerHeight + measuredVisualRect.top - measurementRect.top
          : headerHeight;
        const targetTitleWordTop = measuredTitleWordRect
          ? headerHeight + measuredTitleWordRect.top - measurementRect.top
          : headerHeight + 120;
        const targetTitleAccentTop = measuredTitleAccentRect
          ? headerHeight + measuredTitleAccentRect.top - measurementRect.top
          : headerHeight + 220;
        const targetLabelTop = measuredLabelRect
          ? headerHeight + measuredLabelRect.top - measurementRect.top
          : headerHeight + 80;
        const titleStartsInViewport = titleWordRect.bottom > headerHeight && titleAccentRect.top < window.innerHeight;
        const labelStartsInViewport = labelRect.bottom > headerHeight && labelRect.top < window.innerHeight;

        cardShellClone.classList.add("project-transition-shell", "is-visible");
        cardShellClone.removeAttribute("href");
        cardShellClone.removeAttribute("data-project-transition");
        cardShellClone.setAttribute("aria-hidden", "true");
        cardShellClone.style.left = `${projectCardRect.left}px`;
        cardShellClone.style.top = `${projectCardRect.top}px`;
        cardShellClone.style.width = `${projectCardRect.width}px`;
        cardShellClone.style.height = `${projectCardRect.height}px`;
        cardShellClone.style.transform = "none";
        document.body.appendChild(cardShellClone);

        visualClone.classList.add("project-transition-clone");
        visualClone.style.left = `${visualRect.left}px`;
        visualClone.style.top = `${visualRect.top}px`;
        visualClone.style.width = `${visualRect.width}px`;
        visualClone.style.height = `${visualRect.height}px`;
        visualClone.style.setProperty("--project-target-left", `${measuredVisualRect?.left ?? visualRect.left}px`);
        visualClone.style.setProperty("--project-target-top", `${targetVisualTop}px`);
        visualClone.style.setProperty("--project-target-width", `${measuredVisualRect?.width ?? visualRect.width}px`);
        visualClone.style.setProperty("--project-target-height", `${measuredVisualRect?.height ?? visualRect.height}px`);
        document.body.appendChild(visualClone);

        const cloneRect = visualClone.getBoundingClientRect();
        const visualCloneStyle = getComputedStyle(visualClone);
        const cloneTiles = [...visualClone.children];
        const initialTileRects = cloneTiles.map((tile) => tile.getBoundingClientRect());

        cloneTiles.forEach((tile, index) => {
          const tileRect = initialTileRects[index];
          tile.style.left = `${tileRect.left - cloneRect.left}px`;
          tile.style.top = `${tileRect.top - cloneRect.top}px`;
          tile.style.width = `${tileRect.width}px`;
          tile.style.height = `${tileRect.height}px`;
          tile.style.position = "absolute";
        });

        [
          {
            clone: titleWordClone,
            sourceRect: titleWordRect,
            sourceStyle: sourceTitleWordStyle,
            targetRect: measuredTitleWordRect,
            targetStyle: targetTitleWordStyle,
            targetTop: targetTitleWordTop,
            accent: false,
          },
          {
            clone: titleAccentClone,
            sourceRect: titleAccentRect,
            sourceStyle: sourceTitleAccentStyle,
            targetRect: measuredTitleAccentRect,
            targetStyle: targetTitleAccentStyle,
            targetTop: targetTitleAccentTop,
            accent: true,
          },
        ].forEach(({ clone, sourceRect, sourceStyle, targetRect, targetStyle, targetTop, accent }) => {
          clone.classList.add("project-transition-title-part");
          if (accent) clone.classList.add("is-accent");
          clone.setAttribute("aria-hidden", "true");
          clone.style.left = `${sourceRect.left}px`;
          clone.style.top = `${sourceRect.top}px`;
          clone.style.width = `${sourceRect.width}px`;
          clone.style.fontSize = sourceStyle.fontSize;
          clone.style.lineHeight = sourceStyle.lineHeight;
          clone.style.fontWeight = sourceStyle.fontWeight;
          clone.style.letterSpacing = sourceStyle.letterSpacing;
          clone.style.color = sourceStyle.color;
          clone.style.setProperty("--project-title-target-left", `${targetRect?.left ?? sourceRect.left}px`);
          clone.style.setProperty("--project-title-target-top", `${targetTop}px`);
          clone.style.setProperty("--project-title-target-width", `${targetRect?.width ?? sourceRect.width}px`);
          clone.style.setProperty("--project-title-target-size", targetStyle?.fontSize ?? sourceStyle.fontSize);
          clone.style.setProperty("--project-title-target-line", targetStyle?.lineHeight ?? sourceStyle.lineHeight);
          clone.style.setProperty("--project-title-target-spacing", targetStyle?.letterSpacing ?? sourceStyle.letterSpacing);
          clone.style.setProperty("--project-title-target-color", targetStyle?.color ?? sourceStyle.color);
          document.body.appendChild(clone);
        });

        labelClone.classList.add("project-transition-label-clone");
        labelClone.setAttribute("aria-hidden", "true");
        labelClone.style.left = `${labelRect.left}px`;
        labelClone.style.top = `${labelRect.top}px`;
        labelClone.style.width = `${labelRect.width}px`;
        labelClone.style.fontSize = sourceLabelStyle.fontSize;
        labelClone.style.lineHeight = sourceLabelStyle.lineHeight;
        labelClone.style.letterSpacing = sourceLabelStyle.letterSpacing;
        labelClone.style.setProperty("--project-label-target-left", `${measuredLabelRect?.left ?? labelRect.left}px`);
        labelClone.style.setProperty("--project-label-target-top", `${targetLabelTop}px`);
        labelClone.style.setProperty("--project-label-target-width", `${measuredLabelRect?.width ?? labelRect.width}px`);
        labelClone.style.setProperty("--project-label-target-size", targetLabelStyle?.fontSize ?? sourceLabelStyle.fontSize);
        labelClone.style.setProperty("--project-label-target-line", targetLabelStyle?.lineHeight ?? sourceLabelStyle.lineHeight);
        labelClone.style.setProperty("--project-label-target-spacing", targetLabelStyle?.letterSpacing ?? sourceLabelStyle.letterSpacing);
        document.body.appendChild(labelClone);

        descriptionClone.classList.add("project-transition-description-clone");
        descriptionClone.setAttribute("aria-hidden", "true");
        descriptionClone.style.left = `${descriptionRect.left}px`;
        descriptionClone.style.top = `${descriptionRect.top}px`;
        descriptionClone.style.width = `${descriptionRect.width}px`;
        descriptionClone.style.fontSize = sourceDescriptionStyle.fontSize;
        descriptionClone.style.lineHeight = sourceDescriptionStyle.lineHeight;
        descriptionClone.style.color = sourceDescriptionStyle.color;
        document.body.appendChild(descriptionClone);
        measurement.remove();

        projectVisual.style.visibility = "hidden";
        projectTitle.style.visibility = "hidden";
        projectLabel.style.visibility = "hidden";
        projectDescription.style.visibility = "hidden";
        document.body.style.setProperty("--transition-header-height", `${headerHeight}px`);
        document.body.classList.add("transitioning-to-projects");
        revealBackBrand();
        replaceTransitionText(labelClone, "Selected work");

        const targetVisualLeft = measuredVisualRect?.left ?? visualRect.left;
        const targetVisualWidth = measuredVisualRect?.width ?? visualRect.width;
        const targetVisualHeight = measuredVisualRect?.height ?? visualRect.height;
        const targetTileWidth = Math.max((targetVisualWidth - 12) / 2, 0);
        const targetTileHeight = Math.max((targetVisualHeight - 12) / 2, 0);
        const transitionAnimations = [
          playProjectMotion(
            cardShellClone,
            [
              { opacity: 1, transform: "scale(1)" },
              { opacity: 0, transform: "scale(0.985)" },
            ],
            { duration: 540, easing: "ease-out", delay: 80 }
          ),
          playProjectMotion(visualClone, [
            {
              left: `${visualRect.left}px`,
              top: `${visualRect.top}px`,
              width: `${visualRect.width}px`,
              height: `${visualRect.height}px`,
              padding: visualCloneStyle.padding,
              borderRadius: visualCloneStyle.borderRadius,
              boxShadow: visualCloneStyle.boxShadow,
            },
            {
              left: `${targetVisualLeft}px`,
              top: `${targetVisualTop}px`,
              width: `${targetVisualWidth}px`,
              height: `${targetVisualHeight}px`,
              padding: "0px",
              borderRadius: "8px",
              boxShadow: "0 0 0 rgba(20, 31, 43, 0)",
            },
          ]),
          playProjectMotion(
            titleWordClone,
            titleStartsInViewport
              ? [
                  {
                    left: `${titleWordRect.left}px`,
                    top: `${titleWordRect.top}px`,
                    width: `${titleWordRect.width}px`,
                    fontSize: sourceTitleWordStyle.fontSize,
                    lineHeight: sourceTitleWordStyle.lineHeight,
                    letterSpacing: sourceTitleWordStyle.letterSpacing,
                    color: sourceTitleWordStyle.color,
                    opacity: 1,
                  },
                  {
                    left: `${measuredTitleWordRect?.left ?? titleWordRect.left}px`,
                    top: `${targetTitleWordTop}px`,
                    width: `${measuredTitleWordRect?.width ?? titleWordRect.width}px`,
                    fontSize: targetTitleWordStyle?.fontSize ?? sourceTitleWordStyle.fontSize,
                    lineHeight: targetTitleWordStyle?.lineHeight ?? sourceTitleWordStyle.lineHeight,
                    letterSpacing: targetTitleWordStyle?.letterSpacing ?? sourceTitleWordStyle.letterSpacing,
                    color: targetTitleWordStyle?.color ?? sourceTitleWordStyle.color,
                    opacity: 1,
                  },
                ]
              : [
                  {
                    left: `${measuredTitleWordRect?.left ?? titleWordRect.left}px`,
                    top: `${targetTitleWordTop + 14}px`,
                    width: `${measuredTitleWordRect?.width ?? titleWordRect.width}px`,
                    fontSize: targetTitleWordStyle?.fontSize ?? sourceTitleWordStyle.fontSize,
                    lineHeight: targetTitleWordStyle?.lineHeight ?? sourceTitleWordStyle.lineHeight,
                    letterSpacing: targetTitleWordStyle?.letterSpacing ?? sourceTitleWordStyle.letterSpacing,
                    color: targetTitleWordStyle?.color ?? sourceTitleWordStyle.color,
                    opacity: 0,
                  },
                  {
                    left: `${measuredTitleWordRect?.left ?? titleWordRect.left}px`,
                    top: `${targetTitleWordTop}px`,
                    width: `${measuredTitleWordRect?.width ?? titleWordRect.width}px`,
                    fontSize: targetTitleWordStyle?.fontSize ?? sourceTitleWordStyle.fontSize,
                    lineHeight: targetTitleWordStyle?.lineHeight ?? sourceTitleWordStyle.lineHeight,
                    letterSpacing: targetTitleWordStyle?.letterSpacing ?? sourceTitleWordStyle.letterSpacing,
                    color: targetTitleWordStyle?.color ?? sourceTitleWordStyle.color,
                    opacity: 1,
                  },
                ],
            titleStartsInViewport ? {} : { duration: 520, delay: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
          ),
          playProjectMotion(
            titleAccentClone,
            titleStartsInViewport
              ? [
                  {
                    left: `${titleAccentRect.left}px`,
                    top: `${titleAccentRect.top}px`,
                    width: `${titleAccentRect.width}px`,
                    fontSize: sourceTitleAccentStyle.fontSize,
                    lineHeight: sourceTitleAccentStyle.lineHeight,
                    letterSpacing: sourceTitleAccentStyle.letterSpacing,
                    color: sourceTitleAccentStyle.color,
                    opacity: 1,
                  },
                  {
                    left: `${measuredTitleAccentRect?.left ?? titleAccentRect.left}px`,
                    top: `${targetTitleAccentTop}px`,
                    width: `${measuredTitleAccentRect?.width ?? titleAccentRect.width}px`,
                    fontSize: targetTitleAccentStyle?.fontSize ?? sourceTitleAccentStyle.fontSize,
                    lineHeight: targetTitleAccentStyle?.lineHeight ?? sourceTitleAccentStyle.lineHeight,
                    letterSpacing: targetTitleAccentStyle?.letterSpacing ?? sourceTitleAccentStyle.letterSpacing,
                    color: targetTitleAccentStyle?.color ?? sourceTitleAccentStyle.color,
                    opacity: 1,
                  },
                ]
              : [
                  {
                    left: `${measuredTitleAccentRect?.left ?? titleAccentRect.left}px`,
                    top: `${targetTitleAccentTop + 14}px`,
                    width: `${measuredTitleAccentRect?.width ?? titleAccentRect.width}px`,
                    fontSize: targetTitleAccentStyle?.fontSize ?? sourceTitleAccentStyle.fontSize,
                    lineHeight: targetTitleAccentStyle?.lineHeight ?? sourceTitleAccentStyle.lineHeight,
                    letterSpacing: targetTitleAccentStyle?.letterSpacing ?? sourceTitleAccentStyle.letterSpacing,
                    color: targetTitleAccentStyle?.color ?? sourceTitleAccentStyle.color,
                    opacity: 0,
                  },
                  {
                    left: `${measuredTitleAccentRect?.left ?? titleAccentRect.left}px`,
                    top: `${targetTitleAccentTop}px`,
                    width: `${measuredTitleAccentRect?.width ?? titleAccentRect.width}px`,
                    fontSize: targetTitleAccentStyle?.fontSize ?? sourceTitleAccentStyle.fontSize,
                    lineHeight: targetTitleAccentStyle?.lineHeight ?? sourceTitleAccentStyle.lineHeight,
                    letterSpacing: targetTitleAccentStyle?.letterSpacing ?? sourceTitleAccentStyle.letterSpacing,
                    color: targetTitleAccentStyle?.color ?? sourceTitleAccentStyle.color,
                    opacity: 1,
                  },
                ],
            titleStartsInViewport ? {} : { duration: 520, delay: 310, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
          ),
          playProjectMotion(
            labelClone,
            labelStartsInViewport
              ? [
                  {
                    left: `${labelRect.left}px`,
                    top: `${labelRect.top}px`,
                    width: `${labelRect.width}px`,
                    fontSize: sourceLabelStyle.fontSize,
                    lineHeight: sourceLabelStyle.lineHeight,
                    letterSpacing: sourceLabelStyle.letterSpacing,
                    opacity: 1,
                  },
                  {
                    left: `${measuredLabelRect?.left ?? labelRect.left}px`,
                    top: `${targetLabelTop}px`,
                    width: `${measuredLabelRect?.width ?? labelRect.width}px`,
                    fontSize: targetLabelStyle?.fontSize ?? sourceLabelStyle.fontSize,
                    lineHeight: targetLabelStyle?.lineHeight ?? sourceLabelStyle.lineHeight,
                    letterSpacing: targetLabelStyle?.letterSpacing ?? sourceLabelStyle.letterSpacing,
                    opacity: 1,
                  },
                ]
              : [
                  {
                    left: `${measuredLabelRect?.left ?? labelRect.left}px`,
                    top: `${targetLabelTop + 8}px`,
                    width: `${measuredLabelRect?.width ?? labelRect.width}px`,
                    fontSize: targetLabelStyle?.fontSize ?? sourceLabelStyle.fontSize,
                    lineHeight: targetLabelStyle?.lineHeight ?? sourceLabelStyle.lineHeight,
                    letterSpacing: targetLabelStyle?.letterSpacing ?? sourceLabelStyle.letterSpacing,
                    opacity: 0,
                  },
                  {
                    left: `${measuredLabelRect?.left ?? labelRect.left}px`,
                    top: `${targetLabelTop}px`,
                    width: `${measuredLabelRect?.width ?? labelRect.width}px`,
                    fontSize: targetLabelStyle?.fontSize ?? sourceLabelStyle.fontSize,
                    lineHeight: targetLabelStyle?.lineHeight ?? sourceLabelStyle.lineHeight,
                    letterSpacing: targetLabelStyle?.letterSpacing ?? sourceLabelStyle.letterSpacing,
                    opacity: 1,
                  },
                ],
            labelStartsInViewport ? {} : { duration: 420, delay: 180, easing: "ease-out" }
          ),
          playProjectMotion(
            descriptionClone,
            [{ opacity: 1 }, { opacity: 0 }],
            { duration: 260, easing: "ease-out" }
          ),
        ];

        cloneTiles.forEach((tile, index) => {
          const initialRect = initialTileRects[index];
          const column = index % 2;
          const row = Math.floor(index / 2);
          tile.style.borderStyle = "solid";
          tile.style.borderColor = "var(--color-border)";
          transitionAnimations.push(
            playProjectMotion(tile, [
              {
                left: `${initialRect.left - cloneRect.left}px`,
                top: `${initialRect.top - cloneRect.top}px`,
                width: `${initialRect.width}px`,
                height: `${initialRect.height}px`,
                borderWidth: "0px",
                borderRadius: getComputedStyle(tile).borderRadius,
              },
              {
                left: `${column * (targetTileWidth + 12)}px`,
                top: `${row * (targetTileHeight + 12)}px`,
                width: `${targetTileWidth}px`,
                height: `${targetTileHeight}px`,
                borderWidth: "1px",
                borderRadius: "8px",
              },
            ])
          );
        });

        Promise.allSettled(transitionAnimations.map((animation) => animation.finished)).then(() => {
          if (!showPrefetchedProjectPage(destination)) {
            window.location.href = destination;
          }
        });
      } else {
        window.location.href = destination;
      }
    });
  });
}

if (!reducedMotion) {
  projectTransitionLinks.forEach((link) => {
    link.addEventListener("click", async (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      event.preventDefault();
      const destination = link.href;
      if (!prefetchedProjectDocument) {
        window.location.href = destination;
        return;
      }

      const sourceVisual = link.querySelector(".project-teaser-images");
      const sourceCopy = link.querySelector(".project-teaser-copy");
      const sourceTitle = document.querySelector("[data-project-title]");
      const sourceWord = sourceTitle?.querySelector("[data-project-title-word]");
      const sourceAccent = sourceTitle?.querySelector("[data-project-title-accent]");
      const sourceLabel = document.querySelector("[data-project-label]");
      const sourceDescription = document.querySelector("[data-project-description]");
      if (!sourceVisual || !sourceCopy || !sourceWord || !sourceAccent || !sourceLabel || !sourceDescription) {
        window.location.href = destination;
        return;
      }

      const headerBottom = document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 76;
      const sourceVisualRect = sourceVisual.getBoundingClientRect();
      const sourceCopyRect = sourceCopy.getBoundingClientRect();
      const sourceWordRect = sourceWord.getBoundingClientRect();
      const sourceAccentRect = sourceAccent.getBoundingClientRect();
      const sourceLabelRect = sourceLabel.getBoundingClientRect();
      const sourceDescriptionRect = sourceDescription.getBoundingClientRect();

      const measurement = document.createElement("section");
      measurement.className = "projects-hero container project-morph-measurement";
      measurement.setAttribute("aria-hidden", "true");
      measurement.innerHTML = `
        <div class="projects-hero-copy">
          <p class="eyebrow" data-morph-target-label>Selected work</p>
          <h1 aria-label="My work.">
            <span data-morph-target-word>My</span><br>
            <span data-project-title-accent data-morph-target-accent>work.</span>
          </h1>
          <p data-morph-target-description>A collection of posters and visual experiments focused on layout, typography, color, and photo editing.</p>
          <a class="scroll-cue" data-morph-target-cue>View projects <span aria-hidden="true">&darr;</span></a>
        </div>
        <div class="projects-hero-collage" data-morph-target-visual></div>
      `;
      document.body.appendChild(measurement);

      const measurementRect = measurement.getBoundingClientRect();
      const targetVisual = measurement.querySelector("[data-morph-target-visual]");
      const targetWord = measurement.querySelector("[data-morph-target-word]");
      const targetAccent = measurement.querySelector("[data-morph-target-accent]");
      const targetLabel = measurement.querySelector("[data-morph-target-label]");
      const targetDescription = measurement.querySelector("[data-morph-target-description]");
      const targetCue = measurement.querySelector("[data-morph-target-cue]");
      const targetVisualRect = targetVisual.getBoundingClientRect();
      const targetWordRect = targetWord.getBoundingClientRect();
      const targetAccentRect = targetAccent.getBoundingClientRect();
      const targetLabelRect = targetLabel.getBoundingClientRect();
      const targetDescriptionRect = targetDescription.getBoundingClientRect();
      const targetCueRect = targetCue.getBoundingClientRect();
      const readTextStyle = (element) => {
        const style = getComputedStyle(element);
        return {
          fontFamily: style.fontFamily,
          fontSize: style.fontSize,
          fontWeight: style.fontWeight,
          lineHeight: style.lineHeight,
          letterSpacing: style.letterSpacing,
          color: style.color,
        };
      };

      const targetOffset = (rect) => ({
        left: rect.left,
        top: rect.top - measurementRect.top,
        width: rect.width,
        height: rect.height,
      });
      const targetVisualBox = targetOffset(targetVisualRect);
      const targetWordBox = targetOffset(targetWordRect);
      const targetAccentBox = targetOffset(targetAccentRect);
      const targetLabelBox = targetOffset(targetLabelRect);
      const targetDescriptionBox = targetOffset(targetDescriptionRect);
      const targetCueBox = targetOffset(targetCueRect);
      const targetWordStyle = readTextStyle(targetWord);
      const targetAccentStyle = readTextStyle(targetAccent);
      const targetLabelStyle = readTextStyle(targetLabel);
      const targetDescriptionStyle = readTextStyle(targetDescription);
      const targetCueStyle = readTextStyle(targetCue);
      measurement.remove();

      const stage = document.createElement("div");
      stage.className = "project-morph-stage";
      stage.style.top = `${headerBottom}px`;
      stage.setAttribute("aria-hidden", "true");

      const placeAtSource = (element, rect) => {
        element.style.left = `${rect.left}px`;
        element.style.top = `${rect.top - headerBottom}px`;
        element.style.width = `${rect.width}px`;
        element.style.height = `${rect.height}px`;
      };
      const applyTextStyle = (element, style) => {
        element.style.fontFamily = style.fontFamily;
        element.style.fontSize = style.fontSize;
        element.style.fontWeight = style.fontWeight;
        element.style.lineHeight = style.lineHeight;
        element.style.letterSpacing = style.letterSpacing;
        element.style.color = style.color;
      };
      const textFrame = (box, style, opacity = 1) => ({
        left: `${box.left}px`,
        top: `${box.top}px`,
        width: `${box.width}px`,
        fontSize: style.fontSize,
        lineHeight: style.lineHeight,
        letterSpacing: style.letterSpacing,
        color: style.color,
        opacity,
      });

      const visualClone = sourceVisual.cloneNode(true);
      visualClone.classList.add("project-morph-visual");
      placeAtSource(visualClone, sourceVisualRect);

      const copyClone = sourceCopy.cloneNode(true);
      copyClone.classList.add("project-morph-copy");
      placeAtSource(copyClone, sourceCopyRect);

      const wordClone = sourceWord.cloneNode(true);
      const accentClone = sourceAccent.cloneNode(true);
      const labelClone = sourceLabel.cloneNode(true);
      [wordClone, accentClone].forEach((element) => element.classList.add("project-morph-title-part"));
      accentClone.classList.add("is-accent");
      labelClone.classList.add("project-morph-label");
      placeAtSource(wordClone, sourceWordRect);
      placeAtSource(accentClone, sourceAccentRect);
      placeAtSource(labelClone, sourceLabelRect);
      wordClone.style.height = "auto";
      accentClone.style.height = "auto";
      applyTextStyle(wordClone, getComputedStyle(sourceWord));
      applyTextStyle(accentClone, getComputedStyle(sourceAccent));
      applyTextStyle(labelClone, getComputedStyle(sourceLabel));

      const sourceDescriptionClone = sourceDescription.cloneNode(true);
      sourceDescriptionClone.classList.add("project-morph-source-description");
      placeAtSource(sourceDescriptionClone, sourceDescriptionRect);
      applyTextStyle(sourceDescriptionClone, getComputedStyle(sourceDescription));

      const targetDescriptionClone = sourceDescription.cloneNode(true);
      targetDescriptionClone.classList.add("project-morph-target-description");
      targetDescriptionClone.style.left = `${targetDescriptionBox.left}px`;
      targetDescriptionClone.style.top = `${targetDescriptionBox.top}px`;
      targetDescriptionClone.style.width = `${targetDescriptionBox.width}px`;
      applyTextStyle(targetDescriptionClone, targetDescriptionStyle);

      const cueClone = targetCue.cloneNode(true);
      cueClone.classList.add("project-morph-cue");
      cueClone.removeAttribute("data-morph-target-cue");
      cueClone.style.left = `${targetCueBox.left}px`;
      cueClone.style.top = `${targetCueBox.top}px`;
      cueClone.style.width = `${targetCueBox.width}px`;
      applyTextStyle(cueClone, targetCueStyle);

      stage.append(
        visualClone,
        copyClone,
        wordClone,
        accentClone,
        labelClone,
        sourceDescriptionClone,
        targetDescriptionClone,
        cueClone
      );
      document.body.appendChild(stage);

      const visualCloneRect = visualClone.getBoundingClientRect();
      const visualStyle = getComputedStyle(visualClone);
      const tileClones = [...visualClone.children];
      const tileRects = tileClones.map((tile) => tile.getBoundingClientRect());
      tileClones.forEach((tile, index) => {
        const tileRect = tileRects[index];
        tile.style.position = "absolute";
        tile.style.left = `${tileRect.left - visualCloneRect.left}px`;
        tile.style.top = `${tileRect.top - visualCloneRect.top}px`;
        tile.style.width = `${tileRect.width}px`;
        tile.style.height = `${tileRect.height}px`;
      });

      const duration = 920;
      const easing = "cubic-bezier(0.76, 0, 0.24, 1)";
      const sourceWordStyle = readTextStyle(sourceWord);
      const sourceAccentStyle = readTextStyle(sourceAccent);
      const sourceLabelStyle = readTextStyle(sourceLabel);
      const sourceWordMotionStyle = { ...sourceWordStyle, lineHeight: `${sourceWordRect.height}px` };
      const sourceAccentMotionStyle = { ...sourceAccentStyle, lineHeight: `${sourceAccentRect.height}px` };
      const targetWordMotionStyle = { ...targetWordStyle, lineHeight: `${targetWordRect.height}px` };
      const targetAccentMotionStyle = { ...targetAccentStyle, lineHeight: `${targetAccentRect.height}px` };
      const wordIsVisible = sourceWordRect.bottom > headerBottom && sourceWordRect.top < window.innerHeight;
      const accentIsVisible = sourceAccentRect.bottom > headerBottom && sourceAccentRect.top < window.innerHeight;
      const labelIsVisible = sourceLabelRect.bottom > headerBottom && sourceLabelRect.top < window.innerHeight;
      const animations = [];

      animations.push(playProjectMotion(visualClone, [
        {
          left: `${sourceVisualRect.left}px`,
          top: `${sourceVisualRect.top - headerBottom}px`,
          width: `${sourceVisualRect.width}px`,
          height: `${sourceVisualRect.height}px`,
          padding: visualStyle.padding,
          gap: visualStyle.gap,
          borderRadius: visualStyle.borderRadius,
          boxShadow: visualStyle.boxShadow,
        },
        {
          left: `${targetVisualBox.left}px`,
          top: `${targetVisualBox.top}px`,
          width: `${targetVisualBox.width}px`,
          height: `${targetVisualBox.height}px`,
          padding: "0px",
          gap: "0px",
          borderRadius: "8px",
          boxShadow: "0 0 0 rgba(20, 31, 43, 0)",
        },
      ], { duration, easing }));

      const targetTileWidth = Math.max((targetVisualBox.width - 12) / 2, 0);
      const targetTileHeight = Math.max((targetVisualBox.height - 12) / 2, 0);
      tileClones.forEach((tile, index) => {
        const startRect = tileRects[index];
        const column = index % 2;
        const row = Math.floor(index / 2);
        animations.push(playProjectMotion(tile, [
          {
            left: `${startRect.left - visualCloneRect.left}px`,
            top: `${startRect.top - visualCloneRect.top}px`,
            width: `${startRect.width}px`,
            height: `${startRect.height}px`,
            borderRadius: getComputedStyle(tile).borderRadius,
            borderWidth: "0px",
          },
          {
            left: `${column * (targetTileWidth + 12)}px`,
            top: `${row * (targetTileHeight + 12)}px`,
            width: `${targetTileWidth}px`,
            height: `${targetTileHeight}px`,
            borderRadius: "8px",
            borderWidth: "1px",
          },
        ], { duration, easing }));
      });

      const animateTitlePart = (clone, sourceRect, sourceStyle, targetBox, targetStyle, visible, role) => {
        const sourceBox = {
          left: sourceRect.left,
          top: sourceRect.top - headerBottom,
          width: sourceRect.width,
        };
        const start = visible
          ? textFrame(sourceBox, sourceStyle)
          : { ...textFrame(targetBox, targetStyle, 0), transform: "translateY(18px)" };
        const end = { ...textFrame(targetBox, targetStyle), transform: "translateY(0)" };
        const frames = visible && role === "accent"
          ? [
              start,
              {
                ...textFrame(
                  {
                    left: sourceBox.left + 14,
                    top: targetBox.top,
                    width: targetBox.width,
                  },
                  sourceStyle
                ),
                color: targetStyle.color,
                offset: 0.36,
              },
              end,
            ]
          : [start, end];
        animations.push(playProjectMotion(clone, frames, { duration, easing }));
      };
      animateTitlePart(wordClone, sourceWordRect, sourceWordMotionStyle, targetWordBox, targetWordMotionStyle, wordIsVisible, "word");
      animateTitlePart(accentClone, sourceAccentRect, sourceAccentMotionStyle, targetAccentBox, targetAccentMotionStyle, accentIsVisible, "accent");
      animateTitlePart(labelClone, sourceLabelRect, sourceLabelStyle, targetLabelBox, targetLabelStyle, labelIsVisible, "label");

      animations.push(playProjectMotion(copyClone, [
        { clipPath: "inset(0 0 0 0)", transform: "translateX(0)" },
        { clipPath: "inset(0 0 0 100%)", transform: "translateX(36px)" },
      ], { duration: 600, easing, delay: 80 }));
      animations.push(playProjectMotion(sourceDescriptionClone, [
        { opacity: 1 },
        { opacity: 1, offset: 0.28 },
        { opacity: 0, offset: 0.58 },
        { opacity: 0 },
      ], { duration, easing: "ease" }));
      animations.push(playProjectMotion(targetDescriptionClone, [
        { opacity: 0 },
        { opacity: 0, offset: 0.58 },
        { opacity: 1 },
      ], { duration, easing: "ease" }));
      animations.push(playProjectMotion(cueClone, [
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 0, transform: "translateY(10px)", offset: 0.62 },
        { opacity: 1, transform: "translateY(0)" },
      ], { duration, easing }));

      revealBackBrand();
      const labelTextAnimation = replaceTransitionText(labelClone, "Selected work", {
        eraseDelay: 17,
        typeDelay: 15,
        pauseDelay: 22,
      });
      const wordTextAnimation = wordIsVisible
        ? new Promise((resolve) => {
            window.setTimeout(() => {
              replaceTransitionText(wordClone, "My", {
                eraseDelay: 18,
                typeDelay: 24,
                pauseDelay: 20,
              }).then(resolve);
            }, 130);
          })
        : Promise.resolve().then(() => {
            wordClone.textContent = "My";
          });

      await Promise.allSettled([
        ...animations.map((animation) => animation.finished),
        labelTextAnimation,
        wordTextAnimation,
      ]);

      if (!showPrefetchedProjectPage(destination)) {
        stage.remove();
        window.location.href = destination;
        return;
      }

      requestAnimationFrame(() => {
        requestAnimationFrame(() => stage.remove());
      });
    });
  });
}

document.querySelectorAll(".current-year").forEach((element) => {
  element.textContent = new Date().getFullYear();
});

function closeMenu({ restoreFocus = false } = {}) {
  if (!menuButton || !navLinks) return;
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation menu");
  navLinks.classList.remove("is-open");
  document.body.classList.remove("menu-open");
  if (restoreFocus) menuButton.focus();
}

if (menuButton && navLinks) {
  menuButton.addEventListener("click", () => {
    const opening = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(opening));
    menuButton.setAttribute("aria-label", opening ? "Close navigation menu" : "Open navigation menu");
    navLinks.classList.toggle("is-open", opening);
    document.body.classList.toggle("menu-open", opening);
    if (opening) {
      requestAnimationFrame(() => navLinks.querySelector("a")?.focus());
    }
  });

  navLinks.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    const menuIsOpen = menuButton.getAttribute("aria-expanded") === "true";

    if (event.key === "Escape" && menuIsOpen) {
      closeMenu({ restoreFocus: true });
    }

    if (event.key === "Tab" && menuIsOpen) {
      const focusableElements = [menuButton, ...navLinks.querySelectorAll("a")];
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 820) closeMenu();
  });
}

if ("IntersectionObserver" in window) {
  const activeObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) return;
      sectionLinks.forEach((link) => {
        const active = link.dataset.section === visible.target.id;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });
    },
    { rootMargin: "-25% 0px -60% 0px", threshold: [0.05, 0.3, 0.6] }
  );

  sections.forEach((section) => activeObserver.observe(section));
}

const reveals = document.querySelectorAll(".reveal");
if (reducedMotion || !("IntersectionObserver" in window)) {
  reveals.forEach((element) => element.classList.add("is-visible"));
} else {
  document.documentElement.classList.add("reveal-ready");
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );
  reveals.forEach((element) => revealObserver.observe(element));
}
