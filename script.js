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

  function typeNextCharacter() {
    typeIndex += 1;
    element.textContent = nextText.slice(0, typeIndex);
    if (typeIndex < nextText.length) window.setTimeout(typeNextCharacter, typeDelay);
  }

  function erasePreviousCharacter() {
    eraseIndex -= 1;
    element.textContent = currentText.slice(0, Math.max(eraseIndex, 0));
    if (eraseIndex > 0) window.setTimeout(erasePreviousCharacter, eraseDelay);
    else window.setTimeout(typeNextCharacter, pauseDelay);
  }

  erasePreviousCharacter();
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
  brand.setAttribute("aria-label", "Kembali ke halaman utama");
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
      if (!response.ok) throw new Error("Halaman proyek tidak dapat dipersiapkan.");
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
    brand.setAttribute("aria-label", "Kembali ke halaman utama");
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
            <p class="eyebrow" data-measured-project-label>Portfolio / Selected Works</p>
            <h1 data-measured-project-title aria-label="Proyek saya.">
              <span data-measured-project-title-word>Proyek</span><br>
              <span data-measured-project-title-accent>saya.</span>
            </h1>
            <p data-measured-project-description>Kumpulan karya desain grafis yang saya buat sebagai ruang untuk mengeksplorasi tipografi, komposisi, warna, dan pengolahan foto.</p>
            <a class="scroll-cue" href="#highlight">Lihat karya <span>&darr;</span></a>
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
        replaceTransitionText(labelClone, "Portfolio / Selected Works");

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

function createProjectPageSnapshot() {
  const currentMain = document.querySelector("main");
  const headerBottom = document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0;
  if (!currentMain) return null;

  const mainRect = currentMain.getBoundingClientRect();
  const layer = document.createElement("div");
  const snapshot = currentMain.cloneNode(true);
  layer.className = "project-page-snapshot";
  layer.style.top = `${headerBottom}px`;
  layer.setAttribute("aria-hidden", "true");
  snapshot.removeAttribute("id");
  snapshot.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
  snapshot.style.position = "absolute";
  snapshot.style.top = `${mainRect.top - headerBottom}px`;
  snapshot.style.left = `${mainRect.left}px`;
  snapshot.style.width = `${mainRect.width}px`;
  snapshot.style.margin = "0";
  layer.appendChild(snapshot);
  document.body.appendChild(layer);
  return layer;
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

      const pageSnapshot = createProjectPageSnapshot();
      revealBackBrand();
      if (!showPrefetchedProjectPage(destination)) {
        pageSnapshot?.remove();
        window.location.href = destination;
        return;
      }
      const incomingMain = document.querySelector("main");
      if (pageSnapshot?.animate && incomingMain) {
        await pageSnapshot.animate(
          [
            { clipPath: "inset(0 0 0 0)" },
            { clipPath: "inset(0 100% 0 0)" },
          ],
          { duration: 680, easing: "cubic-bezier(0.76, 0, 0.24, 1)", fill: "forwards" }
        ).finished;
      }
      pageSnapshot?.remove();
    });
  });
}

document.querySelectorAll(".current-year").forEach((element) => {
  element.textContent = new Date().getFullYear();
});

function closeMenu({ restoreFocus = false } = {}) {
  if (!menuButton || !navLinks) return;
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Buka menu navigasi");
  navLinks.classList.remove("is-open");
  document.body.classList.remove("menu-open");
  if (restoreFocus) menuButton.focus();
}

if (menuButton && navLinks) {
  menuButton.addEventListener("click", () => {
    const opening = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(opening));
    menuButton.setAttribute("aria-label", opening ? "Tutup menu navigasi" : "Buka menu navigasi");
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
