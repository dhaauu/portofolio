document.documentElement.classList.add("js");

const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");
const sectionLinks = [...document.querySelectorAll("[data-section]")];
const sections = [...document.querySelectorAll("main section[id]")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const projectTransitionLinks = [...document.querySelectorAll("[data-project-transition]")];

function createTransitionGlass(mode) {
  const glass = document.createElement("div");
  glass.className = `page-transition-glass ${mode}`;
  glass.setAttribute("aria-hidden", "true");
  document.body.appendChild(glass);
  return glass;
}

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
      const visualRect = projectVisual?.getBoundingClientRect();
      const visualClone = projectVisual?.cloneNode(true);

      if (visualClone && visualRect) {
        visualClone.classList.add("project-transition-clone");
        visualClone.style.left = `${visualRect.left}px`;
        visualClone.style.top = `${visualRect.top}px`;
        visualClone.style.width = `${visualRect.width}px`;
        visualClone.style.height = `${visualRect.height}px`;
        document.body.appendChild(visualClone);
      }

      sessionStorage.setItem("project-page-transition", "true");
      document.body.classList.add("transitioning-to-projects");
      const glass = createTransitionGlass("is-rising");

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          glass.classList.add("is-active");
          visualClone?.classList.add("is-zooming");
        });
      });

      window.setTimeout(() => {
        window.location.href = destination;
      }, 720);
    });
  });

  if (
    document.body &&
    document.querySelector(".projects-hero") &&
    sessionStorage.getItem("project-page-transition") === "true"
  ) {
    sessionStorage.removeItem("project-page-transition");
    document.body.classList.add("arriving-at-projects");
    const glass = createTransitionGlass("is-clearing");

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        glass.classList.add("is-active");
      });
    });

    window.setTimeout(() => {
      glass.remove();
      document.body.classList.remove("arriving-at-projects");
    }, 1050);
  }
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
