/* ==========================================================================
   Teacher Portfolio — Interactive Scripts
   Minimal, smooth, zero dependencies
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const header = document.getElementById("siteHeader");
  const progressBar = document.getElementById("scrollProgress");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const navItems = Array.from(navLinks.querySelectorAll("a[href^='#']"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const yearEl = document.getElementById("currentYear");
  const themeToggle = document.getElementById("themeToggle");

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------------------
     Theme toggle (Light / Dark) with localStorage persistence
     ------------------------------------------------------------------------ */
  const syncThemeButton = (theme) => {
    const isDark = theme === "dark";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light theme" : "Switch to dark theme"
    );
  };

  if (themeToggle) {
    const initialTheme =
      document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    syncThemeButton(initialTheme);

    themeToggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
      } catch (e) {}
      syncThemeButton(next);
    });
  }

  /* ------------------------------------------------------------------------
     Sticky header + scroll progress bar + active nav link
     ------------------------------------------------------------------------ */
  const handleScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    progressBar.style.width = `${progress}%`;
    header.classList.toggle("scrolled", scrollTop > 24);

    // Highlight active section link
    let currentId = "";
    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= 160 && rect.bottom >= 160) {
        currentId = section.id;
      }
    });

    navItems.forEach((link) => {
      if (link.classList.contains("nav-cta")) return;
      const target = link.getAttribute("href").slice(1);
      link.classList.toggle("active", target === currentId);
    });
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  /* ------------------------------------------------------------------------
     Mobile navigation drawer
     ------------------------------------------------------------------------ */
  const setMenuOpen = (isOpen) => {
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navLinks.classList.toggle("open", isOpen);
    document.body.style.overflow = isOpen ? "hidden" : "";
  };

  navToggle.addEventListener("click", () => {
    const expanded = navToggle.getAttribute("aria-expanded") === "true";
    setMenuOpen(!expanded);
  });

  navItems.forEach((link) => {
    link.addEventListener("click", () => {
      if (navLinks.classList.contains("open")) {
        setMenuOpen(false);
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (navLinks.classList.contains("open")) setMenuOpen(false);
      if (contactModal.classList.contains("open")) closeModal();
    }
  });

  /* ------------------------------------------------------------------------
     Scroll reveal animations
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     Achievement counter animation
     ------------------------------------------------------------------------ */
  const statNumbers = document.querySelectorAll(".stat-number[data-target]");

  const animateCounter = (el) => {
    const target = Number(el.dataset.target);
    const suffix = el.dataset.suffix || "";
    const duration = 1400;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${current.toLocaleString()}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };

    requestAnimationFrame(tick);
  };

  if ("IntersectionObserver" in window && statNumbers.length > 0) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );

    statNumbers.forEach((num) => counterObserver.observe(num));
  } else {
    statNumbers.forEach((el) => {
      el.textContent = `${Number(el.dataset.target).toLocaleString()}${el.dataset.suffix || ""}`;
    });
  }

  /* ------------------------------------------------------------------------
     Subtle toast feedback on email / phone click-to-copy
     ------------------------------------------------------------------------ */
  const toast = document.getElementById("toast");
  let toastTimer = null;

  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2400);
  };

  document.querySelectorAll(".contact-item[data-copy]").forEach((item) => {
    item.addEventListener("click", (e) => {
      const value = item.dataset.copy;
      if (navigator.clipboard && value) {
        navigator.clipboard.writeText(value).then(() => {
          showToast(`Copied: ${value}`);
        }).catch(() => {});
      }
    });
  });

  /* ------------------------------------------------------------------------
     Contact Modal
     ------------------------------------------------------------------------ */
  const contactModal = document.getElementById("contactModal");
  const openModalBtn = document.getElementById("openContactModal");
  const closeModalBtn = document.getElementById("closeContactModal");
  const contactForm = document.getElementById("contactForm");
  const formSuccess = document.getElementById("formSuccess");

  const openModal = () => {
    contactModal.classList.add("open");
    contactModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    const firstInput = contactForm.querySelector("input");
    if (firstInput && !contactForm.hidden) {
      setTimeout(() => firstInput.focus(), 120);
    }
  };

  const closeModal = () => {
    contactModal.classList.remove("open");
    contactModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    setTimeout(() => {
      contactForm.hidden = false;
      formSuccess.hidden = true;
      contactForm.reset();
    }, 260);
  };

  openModalBtn.addEventListener("click", openModal);
  closeModalBtn.addEventListener("click", closeModal);

  contactModal.addEventListener("click", (e) => {
    if (e.target === contactModal) {
      closeModal();
    }
  });

  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    contactForm.hidden = true;
    formSuccess.hidden = false;
    setTimeout(closeModal, 2400);
  });
});
