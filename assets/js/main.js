
const getCurrentPage = () => {
  const page = window.location.pathname.split("/").pop();
  return page && page.length ? page : "index.html";
};

const setupNavbarBehavior = (nav) => {
  if (!nav) return;

  const navToggle = nav.querySelector(".nav-toggle");
  const navMenu = nav.querySelector("nav");
  const navLinks = nav.querySelectorAll(".nav-link");
  const currentPage = getCurrentPage();

  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    const isActive = href === currentPage || (currentPage === "" && href === "index.html");
    link.classList.toggle("active", isActive);
  });

  const toggleScrolledNav = () => {
    nav.classList.toggle("scrolled", window.scrollY > 50);
  };

  window.addEventListener("scroll", toggleScrolledNav, { passive: true });
  toggleScrolledNav();

  if (!navToggle || !navMenu) return;

  const closeMenu = () => {
    nav.classList.remove("menu-open");
    navToggle.setAttribute("aria-expanded", "false");
  };

  navToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("menu-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navMenu.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest(".nav-link")) {
      closeMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) closeMenu();
  });
};

const loadNavbar = async () => {
  const navbarRoot = document.querySelector("#navbar-root");
  if (!navbarRoot) return;

  try {
    const response = await fetch("components/navbar.html");
    if (!response.ok) throw new Error("Navbar component failed to load");

    navbarRoot.innerHTML = await response.text();
    const nav = navbarRoot.querySelector(".navbar");
    setupNavbarBehavior(nav);
  } catch (error) {
    console.error(error);
  }
};

const loadFooter = async () => {
  const footerRoot = document.querySelector("#footer-root");
  if (!footerRoot) return;

  try {
    const response = await fetch("components/footer.html");
    if (!response.ok) throw new Error("Footer component failed to load");
    footerRoot.innerHTML = await response.text();
  } catch (error) {
    console.error(error);
  }
};

const setupParallax = () => {
  // Respect user motion preference
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const hero = document.querySelector('.hero');
  const bg   = document.querySelector('.hero__bg');
  if (!hero || !bg) return;

  let ticking = false;

  const update = () => {
    const scrollY    = window.scrollY;
    const heroHeight = hero.offsetHeight;

    // Stop updating once hero is fully scrolled past
    if (scrollY > heroHeight) {
      ticking = false;
      return;
    }

    // Background moves at 35% of scroll speed — subtle but perceptible
    bg.style.transform = `translateY(${scrollY * 0.35}px)`;
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }, { passive: true });
};

const setupSplitParallax = () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const containers = Array.from(document.querySelectorAll('.split-section__images'));
  if (!containers.length) return;

  let ticking = false;

  const update = () => {
    const vh = window.innerHeight;

    containers.forEach((el) => {
      const rect = el.getBoundingClientRect();
      // Distance of element centre from viewport centre, normalised
      const centre = rect.top + rect.height / 2;
      const offset = (centre - vh / 2) * 0.08; // 8% of distance = very subtle
      el.style.transform = `translateY(${offset}px)`;
    });

    ticking = false;
  };

  // Seed initial position
  update();

  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }, { passive: true });
};

const setupScrollReveal = () => {
  if (!('IntersectionObserver' in window)) return;

  // Selectors to reveal individually
  const REVEAL_SELECTORS = [
    '.section-header',
    '.service-card',
    '.project-tile',
    '.service-row',
    '.process-step',
    '.trust-item',
    '.contact-quick__item',
    '.contact-box',
    '.split-section__images',
    '.split-section__content',
    '.highlight-box',
  ].join(',');

  // Grid children that should stagger within their parent
  const STAGGER_SELECTORS = ['.service-card', '.process-step', '.trust-item', '.contact-quick__item'];

  const elements = Array.from(document.querySelectorAll(REVEAL_SELECTORS));

  // Apply stagger delays to sibling grid items
  STAGGER_SELECTORS.forEach((sel) => {
    const groups = new Map();
    document.querySelectorAll(sel).forEach((el) => {
      const parent = el.parentElement;
      if (!groups.has(parent)) groups.set(parent, []);
      groups.get(parent).push(el);
    });
    groups.forEach((siblings) => {
      siblings.forEach((el, i) => {
        el.dataset.revealDelay = i * 80;
      });
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = el.dataset.revealDelay ? `${el.dataset.revealDelay}ms` : '0ms';
        el.style.transitionDelay = delay;
        el.classList.add('is-visible');
        // Clean up delay after transition so future transitions aren't affected
        el.addEventListener('transitionend', () => {
          el.style.transitionDelay = '';
        }, { once: true });
        observer.unobserve(el);
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -32px 0px' }
  );

  elements.forEach((el) => {
    // Skip elements already in the hero or page-hero (they have CSS animations)
    if (el.closest('.hero') || el.closest('.page-hero')) return;

    const rect = el.getBoundingClientRect();
    // Elements visible on initial load: reveal immediately without animation
    if (rect.top < window.innerHeight - 20) return;

    el.classList.add('reveal');
    observer.observe(el);
  });
};

const initializeApp = async () => {
  await Promise.all([loadNavbar(), loadFooter()]);
  setupParallax();
  setupSplitParallax();
  setupScrollReveal();
};

initializeApp();