(() => {
  "use strict";

  const CONTACT_EMAIL = "athulkris98am@gmail.com";
  const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;
  const isLocalFile = window.location.protocol === "file:";

  // Dynamic footer year
  document.querySelectorAll(".js-year").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  // Scroll progress bar & header scroll state
  const progressBar = document.getElementById("scrollProgressBar");
  const header = document.getElementById("siteHeader");

  const onScroll = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.width = `${Math.min(100, Math.max(0, (scrollTop / docHeight) * 100))}%`;
    }
    if (header) {
      header.classList.toggle("scrolled", scrollTop > 20);
    }
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile drawer menu
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  const setDrawerOpen = (open) => {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      setDrawerOpen(!mobileDrawer.classList.contains("is-open"));
    });

    mobileDrawer.querySelectorAll("a[data-close-drawer]").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });
  }

  // Arbora-style instant touch press feedback
  document.querySelectorAll(".btn, .carousel-btn, .filter-tab, .quiz-option").forEach((el) => {
    el.addEventListener("touchstart", () => el.classList.add("touch-active"), { passive: true });
    const clear = () => el.classList.remove("touch-active");
    el.addEventListener("touchend", clear, { passive: true });
    el.addEventListener("touchcancel", clear, { passive: true });
  });

  // Staggered reveal animations
  const reveals = document.querySelectorAll(".reveal");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReduced || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    document.querySelectorAll(".hero .reveal, .page-hero .reveal").forEach((el) => {
      requestAnimationFrame(() => el.classList.add("is-visible"));
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );

    document.querySelectorAll("section:not(.hero):not(.page-hero) .reveal").forEach((el) => {
      io.observe(el);
    });
  }

  // Arbora-style Carousel Dot Generation & Sync (filter-aware)
  const carouselSyncers = new Map();

  const setupCarousel = (track) => {
    const dotsId = track.getAttribute("data-dots");
    const dotsWrap = dotsId ? document.getElementById(dotsId) : null;
    if (!dotsWrap) return;

    const getVisibleItems = () =>
      Array.from(track.children).filter((el) => window.getComputedStyle(el).display !== "none");

    const rebuildDots = () => {
      const items = getVisibleItems();
      dotsWrap.innerHTML = "";
      items.forEach((card, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `carousel-dot${i === 0 ? " is-active" : ""}`;
        btn.setAttribute("aria-label", `Go to slide ${i + 1}`);
        btn.addEventListener("click", () => {
          const left = card.offsetLeft - track.offsetLeft;
          track.scrollTo({ left, behavior: "smooth" });
        });
        dotsWrap.appendChild(btn);
      });
    };

    const syncDots = () => {
      const items = getVisibleItems();
      let dots = dotsWrap.querySelectorAll(".carousel-dot");
      if (dots.length !== items.length) {
        rebuildDots();
        dots = dotsWrap.querySelectorAll(".carousel-dot");
      }

      const first = items[0];
      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap) || 20;
      const step = (first ? first.getBoundingClientRect().width : track.clientWidth * 0.82) + gap;
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);

      let idx = step > 0 ? Math.round(track.scrollLeft / step) : 0;
      if (maxScroll > 0 && track.scrollLeft >= maxScroll - 8) {
        idx = dots.length - 1;
      }
      idx = Math.min(Math.max(idx, 0), Math.max(0, dots.length - 1));

      dots.forEach((dot, i) => dot.classList.toggle("is-active", i === idx));

      if (!track.classList.contains("scroll-desktop")) {
        dotsWrap.style.display = items.length > 1 && maxScroll > 10 ? "flex" : "none";
      } else {
        dotsWrap.style.display = items.length > 1 ? "flex" : "none";
      }
    };

    rebuildDots();
    syncDots();
    carouselSyncers.set(track, syncDots);

    let ticking = false;
    track.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          syncDots();
          ticking = false;
        });
      },
      { passive: true }
    );

    window.addEventListener("resize", syncDots, { passive: true });
  };

  document.querySelectorAll("[data-dots]").forEach(setupCarousel);

  // Desktop Carousel Prev / Next Arrows
  document.querySelectorAll("[data-carousel-prev], [data-carousel-next]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prevId = btn.getAttribute("data-carousel-prev");
      const nextId = btn.getAttribute("data-carousel-next");
      const trackId = prevId || nextId;
      const track = trackId ? document.getElementById(trackId) : null;
      if (!track) return;

      const first = track.firstElementChild;
      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap) || 20;
      const amount = (first ? first.getBoundingClientRect().width : 340) + gap;
      track.scrollBy({ left: prevId ? -amount : amount, behavior: "smooth" });
    });
  });

  // Ventures Page Filter Tabs
  const filterTabs = document.querySelectorAll(".filter-tab[data-filter]");
  const venturesGrid = document.getElementById("venturesGrid");
  const ventureCards = document.querySelectorAll("#venturesGrid [data-category]");

  if (filterTabs.length && ventureCards.length) {
    filterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const filter = tab.getAttribute("data-filter");
        filterTabs.forEach((t) => t.classList.toggle("is-active", t === tab));

        ventureCards.forEach((card) => {
          const cat = card.getAttribute("data-category");
          const show = filter === "all" || cat === filter;
          card.style.display = show ? "flex" : "none";
        });

        if (venturesGrid) {
          venturesGrid.scrollTo({ left: 0, behavior: "auto" });
          const syncFn = carouselSyncers.get(venturesGrid);
          if (syncFn) requestAnimationFrame(syncFn);
        }
      });
    });
  }

  // Interactive Division Matcher Modal (Arbora Quiz Equivalent)
  const matcherModal = document.getElementById("matcherModal");
  const openMatcherBtn = document.getElementById("openMatcherBtn");
  const closeMatcherBtn = document.getElementById("closeMatcherBtn");
  const matcherBody = document.getElementById("matcherBody");
  const matcherSubtitle = document.getElementById("matcherSubtitle");

  const matcherRecommendations = {
    dairy: {
      title: "Dairy & Food — A.S.K Dairies",
      tag: "Sector 01 • Work Under Progress",
      desc: "Connect regarding ghee production, dairy processing, wholesale supply, or regional distribution partnerships.",
      ctaLabel: "View A.S.K Dairies",
      href: "ventures.html#ask-dairies",
    },
    fragrance: {
      title: "Perfumes & Fragrances — A.S.K Perfumes",
      tag: "Sector 02 • Active Storefront",
      desc: "Explore signature fragrances, brand collaborations, manufacturing partnerships, or retail orders at askperfums.store.",
      ctaLabel: "Open askperfums.store",
      href: "https://askperfums.store",
      external: true,
    },
    tech: {
      title: "Technology & Digital — Astric Global",
      tag: "Sector 03 • Software & Marketing",
      desc: "Discuss custom software, ERP platforms, web/app builds, or digital marketing strategies with Athul Krishna AM (Marketing Manager).",
      ctaLabel: "Visit astricglobal.com",
      href: "https://astricglobal.com/",
      external: true,
    },
    lifestyle: {
      title: "Lifestyle & Apparel — Varada Store",
      tag: "Sector 05 • Active Retail",
      desc: "Explore contemporary apparel and consumer lifestyle products through varada.store.",
      ctaLabel: "Visit varada.store",
      href: "https://www.varada.store/",
      external: true,
    },
    trade: {
      title: "Trading & Real Estate Pipeline",
      tag: "Sectors 04 & 06 • Emerging Ventures",
      desc: "Initiate discussions around product distribution, import/export trade, or property development collaborations.",
      ctaLabel: "Enquire With Leadership",
      href: "contact.html",
    },
  };

  const renderMatcherOptions = () => {
    if (!matcherBody || !matcherSubtitle) return;
    matcherSubtitle.textContent = "Select what best matches your interest or enquiry:";
    matcherBody.innerHTML = `
      <button type="button" class="quiz-option" data-match="dairy">Ghee, dairy products, or food distribution</button>
      <button type="button" class="quiz-option" data-match="fragrance">Perfumes, fragrance branding, or retail</button>
      <button type="button" class="quiz-option" data-match="tech">Software solutions, digital marketing, or branding</button>
      <button type="button" class="quiz-option" data-match="lifestyle">Clothing, apparel, or lifestyle consumer brands</button>
      <button type="button" class="quiz-option" data-match="trade">Trading, import/export, or real estate collaborations</button>
    `;
    matcherBody.querySelectorAll("[data-match]").forEach((opt) => {
      opt.addEventListener("click", () => {
        const key = opt.getAttribute("data-match");
        const rec = matcherRecommendations[key];
        if (!rec) return;
        matcherSubtitle.textContent = "Recommended A.S.K vertical for your enquiry:";
        const targetAttr = rec.external ? ' target="_blank" rel="noopener noreferrer"' : "";
        matcherBody.innerHTML = `
          <div class="quiz-result-box">
            <span class="badge-pill badge-gold-light">${rec.tag}</span>
            <h4 class="font-montserrat" style="margin:0.75rem 0 0.4rem; font-size:1.25rem; font-weight:800; color:var(--obsidian);">${rec.title}</h4>
            <p style="margin:0; font-size:0.9rem; color:var(--ink-body); line-height:1.65;">${rec.desc}</p>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:0.75rem;">
            <a href="${rec.href}"${targetAttr} class="btn btn-dark">${rec.ctaLabel} &rarr;</a>
            <button type="button" class="btn btn-outline-dark" id="matcherBackBtn">Choose Again</button>
          </div>
        `;
        const backBtn = document.getElementById("matcherBackBtn");
        if (backBtn) backBtn.addEventListener("click", renderMatcherOptions);
      });
    });
  };

  if (matcherModal && openMatcherBtn && closeMatcherBtn) {
    openMatcherBtn.addEventListener("click", () => {
      renderMatcherOptions();
      matcherModal.classList.add("is-open");
    });
    closeMatcherBtn.addEventListener("click", () => {
      matcherModal.classList.remove("is-open");
    });
    matcherModal.addEventListener("click", (e) => {
      if (e.target === matcherModal) matcherModal.classList.remove("is-open");
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") matcherModal.classList.remove("is-open");
    });
  }

  // Contact Forms (FormSubmit AJAX + mailto fallback)
  document.querySelectorAll(".js-contact-form").forEach((form) => {
    const feedback = form.querySelector(".js-form-feedback");
    const submitBtn = form.querySelector("button[type='submit']");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!feedback) return;

      const honey = form.elements._honey ? form.elements._honey.value : "";
      if (honey) return;

      const name = form.elements.name.value.trim();
      const email = form.elements.email.value.trim();
      const phone = form.elements.phone ? form.elements.phone.value.trim() : "";
      const sector = form.elements.sector ? form.elements.sector.value : "General Group Enquiry";
      const message = form.elements.message.value.trim();

      if (!name || !email || !message) {
        feedback.textContent = "Please complete your name, email address, and message.";
        feedback.classList.add("is-error");
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        feedback.textContent = "Please enter a valid email address.";
        feedback.classList.add("is-error");
        form.elements.email.focus();
        return;
      }

      const subject = `A.S.K Group Enquiry - ${sector}`;
      const bodyText = `Name: ${name}\nEmail: ${email}\nPhone: ${phone || "Not provided"}\nDivision: ${sector}\n\n${message}`;
      const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

      if (isLocalFile) {
        feedback.classList.remove("is-error");
        feedback.innerHTML = `Opening your email client to send your enquiry. <a href="${mailtoHref}">Click here if it doesn't open</a>.`;
        window.location.href = mailtoHref;
        return;
      }

      feedback.classList.remove("is-error");
      feedback.textContent = "Sending your enquiry...";
      if (submitBtn) submitBtn.disabled = true;

      try {
        const res = await fetch(FORMSUBMIT_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            _subject: subject,
            _template: "table",
            _captcha: "false",
            _replyto: email,
            name,
            email,
            phone: phone || "Not provided",
            division: sector,
            message,
          }),
        });
        if (!res.ok) throw new Error("Failed");
        feedback.textContent = "Thank you — your enquiry has been sent to A.S.K Group.";
        form.reset();
      } catch {
        feedback.classList.add("is-error");
        feedback.innerHTML = `Could not submit automatically. Please <a href="${mailtoHref}">send via email</a> or call +91 97430 80020.`;
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  });
})();
