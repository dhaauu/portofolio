document.documentElement.classList.add("js");

const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");
const sectionLinks = [...document.querySelectorAll("[data-section]")];
const sections = [...document.querySelectorAll("main section[id]")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const projectTransitionLinks = [...document.querySelectorAll("[data-project-transition]")];
let prefetchedProjectDocument = null;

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

  document.querySelector(".brand")?.setAttribute("href", "index.html#home");
  document.querySelectorAll(".nav-links [data-section]").forEach((navLink) => {
    const section = navLink.dataset.section;
    if (pageLinks[section]) navLink.setAttribute("href", pageLinks[section]);
    const active = section === "projects";
    navLink.classList.toggle("is-active", active);
    if (active) navLink.setAttribute("aria-current", "page");
    else navLink.removeAttribute("aria-current");
  });
  document.querySelector(".nav-contact")?.setAttribute("href", "index.html#contact");

  document.querySelectorAll(".project-transition-clone, .project-transition-title-clone").forEach((element) => {
    element.remove();
  });
  document.body.classList.remove("transitioning-to-projects");
  document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
  document.querySelectorAll(".current-year").forEach((element) => {
    element.textContent = new Date().getFullYear();
  });

  history.pushState({ page: "projects" }, "", destination);
  window.scrollTo(0, 0);
  return true;
}

window.addEventListener("popstate", () => {
  window.location.reload();
});

if (!reducedMotion) {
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
      const projectVisual = link.querySelector(".project-teaser-images");
      const projectTitle = document.querySelector("[data-project-title]");
      const visualRect = projectVisual?.getBoundingClientRect();
      const titleRect = projectTitle?.getBoundingClientRect();
      const visualClone = projectVisual?.cloneNode(true);
      const titleClone = projectTitle?.cloneNode(true);

      if (visualClone && visualRect && titleClone && titleRect && projectTitle) {
        const headerHeight = document.querySelector(".site-header")?.getBoundingClientRect().height ?? 76;
        const measurement = document.createElement("div");
        measurement.className = "projects-hero container";
        measurement.style.visibility = "hidden";
        measurement.style.pointerEvents = "none";
        measurement.innerHTML = `
          <div class="projects-hero-copy">
            <p class="eyebrow">Portfolio / Selected Works</p>
            <h1 data-measured-project-title>Proyek<br><span>saya.</span></h1>
            <p>Kumpulan karya desain grafis yang saya buat sebagai ruang untuk mengeksplorasi tipografi, komposisi, warna, dan pengolahan foto.</p>
            <a class="scroll-cue" href="#highlight">Lihat karya <span>&darr;</span></a>
          </div>
          <div class="projects-hero-collage"></div>
        `;
        document.body.appendChild(measurement);

        const measurementRect = measurement.getBoundingClientRect();
        const measuredVisualRect = measurement.lastElementChild?.getBoundingClientRect();
        const measuredTitle = measurement.querySelector("[data-measured-project-title]");
        const measuredTitleRect = measuredTitle?.getBoundingClientRect();
        const targetTitleStyle = measuredTitle ? getComputedStyle(measuredTitle) : null;
        const sourceTitleStyle = getComputedStyle(projectTitle);

        const targetVisualTop = measuredVisualRect
          ? headerHeight + measuredVisualRect.top - measurementRect.top
          : headerHeight;
        const targetTitleTop = measuredTitleRect
          ? headerHeight + measuredTitleRect.top - measurementRect.top
          : headerHeight + 120;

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

        titleClone.innerHTML = '<span>Proyek</span><span class="project-title-accent"> saya.</span>';
        titleClone.classList.add("project-transition-title-clone");
        titleClone.style.left = `${titleRect.left}px`;
        titleClone.style.top = `${titleRect.top}px`;
        titleClone.style.width = `${titleRect.width}px`;
        titleClone.style.fontSize = sourceTitleStyle.fontSize;
        titleClone.style.lineHeight = sourceTitleStyle.lineHeight;
        titleClone.style.fontWeight = sourceTitleStyle.fontWeight;
        titleClone.style.letterSpacing = sourceTitleStyle.letterSpacing;
        titleClone.style.setProperty("--project-title-target-left", `${measuredTitleRect?.left ?? titleRect.left}px`);
        titleClone.style.setProperty("--project-title-target-top", `${targetTitleTop}px`);
        titleClone.style.setProperty("--project-title-target-width", `${measuredTitleRect?.width ?? titleRect.width}px`);
        titleClone.style.setProperty("--project-title-target-size", targetTitleStyle?.fontSize ?? sourceTitleStyle.fontSize);
        titleClone.style.setProperty("--project-title-target-line", targetTitleStyle?.lineHeight ?? sourceTitleStyle.lineHeight);
        titleClone.style.setProperty("--project-title-target-spacing", targetTitleStyle?.letterSpacing ?? sourceTitleStyle.letterSpacing);
        document.body.appendChild(titleClone);
        measurement.remove();

        projectVisual.style.visibility = "hidden";
        projectTitle.style.visibility = "hidden";
        document.body.classList.add("transitioning-to-projects");

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            visualClone?.classList.add("is-zooming");
            titleClone?.classList.add("is-zooming");
          });
        });

        window.setTimeout(() => {
          if (!showPrefetchedProjectPage(destination)) {
            window.location.href = destination;
          }
        }, 730);
      } else {
        window.location.href = destination;
      }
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
