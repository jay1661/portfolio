/* ==========================================================================
   Jay Mistry — Interactive Motion, Scroll Choreography & Automation UI
   ========================================================================== */

(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Instant Entrance ---------- */
  document.documentElement.classList.add("is-ready");

  /* ---------- Mobile Menu ---------- */
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("is-open");
      menuToggle.classList.toggle("is-open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileNav.classList.remove("is-open");
        menuToggle.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Scroll Progress, Navbar State, Parallax & Timeline Spine ---------- */
  const progressBar = document.getElementById("scrollProgress");
  const navbar = document.getElementById("navbar");
  const timelineWrap = document.getElementById("timelineWrap");
  const timelineProgress = document.getElementById("timelineProgress");
  const orbs = document.querySelectorAll(".hero-orb");
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".nav-links a");

  let ticking = false;
  function updateScrollEffects() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;

    if (progressBar) progressBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    if (navbar) navbar.classList.toggle("is-scrolled", scrollY > 36);

    // Subtle parallax orbs in Hero
    if (!prefersReduced && scrollY < window.innerHeight * 1.3) {
      orbs.forEach((orb, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        orb.style.transform = `translate3d(${scrollY * 0.04 * dir}px, ${scrollY * 0.14 * dir}px, 0)`;
      });
    }

    // Glowing Timeline Spine fill
    if (timelineWrap && timelineProgress) {
      const rect = timelineWrap.getBoundingClientRect();
      const viewMid = window.innerHeight * 0.68;
      const ratio = (viewMid - rect.top) / rect.height;
      timelineProgress.style.height = `${Math.min(100, Math.max(0, ratio * 100))}%`;
    }

    // Active section scroll spy
    let current = "";
    sections.forEach((sec) => {
      const top = sec.offsetTop - 160;
      if (scrollY >= top) current = sec.id;
    });
    navLinks.forEach((a) => {
      const active = a.getAttribute("href") === `#${current}`;
      a.classList.toggle("is-active", active);
    });

    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(updateScrollEffects);
      ticking = true;
    }
  }, { passive: true });
  updateScrollEffects();

  /* ---------- Custom Trailing Cursor ---------- */
  const dot = document.querySelector(".cursor-dot");
  const ring = document.querySelector(".cursor-ring");
  if (dot && ring && !prefersReduced && window.matchMedia("(pointer: fine)").matches) {
    let mx = -100, my = -100, rx = -100, ry = -100;
    document.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.opacity = "1";
      ring.style.opacity = "1";
      dot.style.left = `${mx}px`;
      dot.style.top = `${my}px`;
    });
    document.addEventListener("mouseleave", () => {
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    });

    const animateRing = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.left = `${rx}px`;
      ring.style.top = `${ry}px`;
      requestAnimationFrame(animateRing);
    };
    requestAnimationFrame(animateRing);

    const interactiveSel = "a, button, .project-card, .flow-node, input, textarea";
    document.addEventListener("mouseover", (e) => {
      if (e.target.closest(interactiveSel)) ring.classList.add("is-hover");
    });
    document.addEventListener("mouseout", (e) => {
      if (e.target.closest(interactiveSel)) ring.classList.remove("is-hover");
    });
  }

  /* ---------- Spotlight Hover & Subtle 3D Tilt ---------- */
  document.querySelectorAll(".spot-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);
      if (!prefersReduced && card.dataset.tilt !== undefined) {
        const px = (x / r.width - 0.5) * 2;
        const py = (y / r.height - 0.5) * 2;
        card.style.transform = `perspective(900px) rotateX(${(-py * 4.5).toFixed(2)}deg) rotateY(${(px * 4.5).toFixed(2)}deg) translateY(-3px)`;
      }
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  /* ---------- Portrait 3D Tilt ---------- */
  const portrait = document.getElementById("portraitCard");
  if (portrait && !prefersReduced && window.matchMedia("(pointer: fine)").matches) {
    portrait.addEventListener("mousemove", (e) => {
      const r = portrait.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const py = ((e.clientY - r.top) / r.height - 0.5) * 2;
      portrait.style.transform = `perspective(1000px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg)`;
    });
    portrait.addEventListener("mouseleave", () => {
      portrait.style.transform = "";
    });
  }

  /* ---------- Magnetic Buttons ---------- */
  if (!prefersReduced && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.22;
        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ---------- Typing Role Rotator ---------- */
  const rotator = document.getElementById("roleRotator");
  const words = [
    "Websites",
    "Shopify Stores",
    "CRM Systems",
    "AI Automations",
    "Web Applications"
  ];
  if (rotator && !prefersReduced) {
    let wIdx = 0, cIdx = words[0].length, deleting = true;
    function tickType() {
      const current = words[wIdx];
      if (!deleting) {
        cIdx++;
        rotator.textContent = current.slice(0, cIdx);
        if (cIdx === current.length) {
          deleting = true;
          return setTimeout(tickType, 1800);
        }
        return setTimeout(tickType, 68);
      } else {
        cIdx--;
        rotator.textContent = current.slice(0, cIdx);
        if (cIdx === 0) {
          deleting = false;
          wIdx = (wIdx + 1) % words.length;
          return setTimeout(tickType, 280);
        }
        return setTimeout(tickType, 38);
      }
    }
    setTimeout(tickType, 1700);
  }

  /* ---------- Scroll Reveal Observer ---------- */
  const revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !prefersReduced) {
    const revIO = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = Number(entry.target.dataset.delay || 0);
          setTimeout(() => entry.target.classList.add("is-visible"), delay);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => revIO.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Count-Up Numbers ---------- */
  const counters = document.querySelectorAll("[data-count]");
  function animateCounter(el) {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const decimals = el.dataset.decimals ? Number(el.dataset.decimals) : 0;
    const dur = 1200;
    const start = performance.now();
    function step(now) {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = target * eased;
      el.textContent = `${val.toFixed(decimals)}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = `${target.toFixed(decimals)}${suffix}`;
    }
    requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window && !prefersReduced) {
    const countIO = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          animateCounter(e.target);
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach((c) => countIO.observe(c));
  }

  /* ---------- Hero Connected-Nodes Canvas ---------- */
  const canvas = document.getElementById("hero-canvas");
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext("2d");
    let width = 0, height = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mouse = { x: null, y: null };
    const nodes = [];
    const COUNT = window.innerWidth < 768 ? 32 : 58;

    function resize() {
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < COUNT; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 1.8 + 1.1,
        c: i % 3 === 0 ? "52,211,153" : i % 3 === 1 ? "34,211,238" : "129,140,248"
      });
    }

    canvas.parentElement.addEventListener("mousemove", (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    });
    canvas.parentElement.addEventListener("mouseleave", () => {
      mouse.x = null;
      mouse.y = null;
    });

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${n.c}, 0.7)`;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dist = Math.hypot(n.x - m.x, n.y - m.y);
          if (dist < 138) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - dist / 138) * 0.16})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        if (mouse.x !== null) {
          const md = Math.hypot(n.x - mouse.x, n.y - mouse.y);
          if (md < 170) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(52, 211, 153, ${(1 - md / 170) * 0.3})`;
            ctx.lineWidth = 1.1;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* ---------- Interactive Automation Flow Diagram ---------- */
  const flowDetails = {
    wp: {
      title: "WordPress & Elementor Forms",
      text: "Captures inquiries, quote requests, and booking leads directly with validation, clean UTM/source parameters, and webhook triggers."
    },
    shopify: {
      title: "Shopify Storefront Events",
      text: "Syncs Liquid storefront leads, customer signups, and order updates automatically to sales pipelines and follow-up sequences."
    },
    hub: {
      title: "Automation & API Hub (Pabbly · Make · Zapier)",
      text: "Executes custom field mapping, phone number formatting rules, deduplication, conditional routing, and instant REST API synchronization."
    },
    email: {
      title: "Email & Marketing Sync (Mailchimp · SendX)",
      text: "Triggers branded HTML email templates, segmented drip lists, and instant confirmation alerts so every lead receives a fast response."
    },
    zoho: {
      title: "Zoho CRM",
      text: "Automated lead creation, custom field mapping, territory/owner routing rules, phone normalization, and bi-directional API data sync."
    },
    ghl: {
      title: "GoHighLevel (GHL) & Monday.com",
      text: "Drops structured contacts into visual deal boards and automated GHL follow-up pipelines — plus live Google Sheets reporting."
    }
  };

  const flowNodes = document.querySelectorAll(".flow-node");
  const flowTitle = document.getElementById("flowDetailTitle");
  const flowText = document.getElementById("flowDetailText");
  flowNodes.forEach((node) => {
    node.addEventListener("click", () => {
      flowNodes.forEach((n) => n.classList.remove("is-selected"));
      node.classList.add("is-selected");
      const info = flowDetails[node.dataset.node];
      if (info && flowTitle && flowText) {
        flowTitle.textContent = info.title;
        flowText.textContent = info.text;
      }
    });
  });

  /* ---------- Project Filter ---------- */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const f = btn.dataset.filter;
      projectCards.forEach((card) => {
        const cats = card.dataset.category || "";
        const match = f === "all" || cats.includes(f);
        card.classList.toggle("is-hidden", !match);
        if (match) {
          card.style.animation = "none";
          void card.offsetWidth;
          card.style.animation = "fadeSlideUp 0.4s cubic-bezier(0.22,1,0.36,1)";
        }
      });
    });
  });

  /* ---------- Project Modal ---------- */
  const projectsData = {
    crm: {
      title: "Multi-Site CRM & Lead Automation Pipeline",
      desc: "Production automation architecture built to connect multiple WordPress and Shopify client websites directly into CRM sales teams with zero manual entry.",
      tags: ["Zoho CRM", "GoHighLevel", "Monday.com", "Pabbly", "Make", "Zapier", "REST APIs", "Google Sheets"],
      points: [
        "Engineered custom automated lead routing, field mapping, and phone number formatting rules for Zoho CRM.",
        "Synced live WordPress & Shopify lead capture forms to GoHighLevel (GHL), Monday.com, and Google Sheets.",
        "Eliminated repetitive copy-paste workflows and improved speed-to-lead across agency client campaigns."
      ],
      link: "https://docs.google.com/document/d/1o8GfMD9mc2aZ8fdUj2YWibUsKPA7UkrFSsMXaIl-q_Y/edit?tab=t.0",
      linkLabel: "View Full Portfolio Doc"
    },
    booking: {
      title: "Restaurant Table Booking & Dynamic Pricing System",
      desc: "A custom WordPress booking web application featuring tailored beverage add-ons and live, condition-based pricing calculations.",
      tags: ["WordPress", "PHP", "JavaScript", "Custom Functions", "Responsive UI"],
      points: [
        "Built custom booking workflows with selectable table reservations and beverage add-on packages.",
        "Implemented dynamic pricing logic directly using custom WordPress functions and front-end state updates.",
        "Optimized for fast mobile bookings and smooth cross-browser checkout behavior."
      ],
      link: "https://docs.google.com/document/d/1o8GfMD9mc2aZ8fdUj2YWibUsKPA7UkrFSsMXaIl-q_Y/edit?tab=t.0",
      linkLabel: "View Full Portfolio Doc"
    },
    emi: {
      title: "Conditional EMI & Installment Checkout Logic",
      desc: "Custom payment flexibility built inside WooCommerce / WordPress e-commerce websites to unlock higher-ticket conversions.",
      tags: ["WordPress", "WooCommerce", "Payment Gateways", "PHP", "Custom Logic"],
      points: [
        "Created custom EMI / installment payment options governed by condition-based pricing rules.",
        "Integrated payment gateways, product filtering, and streamlined backend admin customization.",
        "Tested thoroughly across desktop and mobile checkout flows for reliability."
      ],
      link: "https://docs.google.com/document/d/1o8GfMD9mc2aZ8fdUj2YWibUsKPA7UkrFSsMXaIl-q_Y/edit?tab=t.0",
      linkLabel: "View Full Portfolio Doc"
    },
    shopify: {
      title: "Custom Shopify Liquid Storefronts",
      desc: "End-to-end Shopify theme customization and high-converting storefront builds translated directly from Figma designs.",
      tags: ["Shopify", "Liquid", "HTML5", "CSS3", "JavaScript", "SEO"],
      points: [
        "Developed custom Shopify themes with Liquid and dynamic product features tailored to brand goals.",
        "Focused on responsive layouts, clean typography, Core Web Vitals speed, and SEO readiness.",
        "Connected storefront lead capture and customer events directly to email and CRM pipelines."
      ],
      link: "https://docs.google.com/document/d/1o8GfMD9mc2aZ8fdUj2YWibUsKPA7UkrFSsMXaIl-q_Y/edit?tab=t.0",
      linkLabel: "View Full Portfolio Doc"
    },
    dispense: {
      title: "Dispensial Deal — Parcel Delivery Management System",
      desc: "Full-stack web application connecting customers with delivery drivers to simplify parcel booking, route search, and delivery tracking.",
      tags: ["PHP", "MySQL", "HTML5", "CSS3", "JavaScript", "Bootstrap"],
      points: [
        "Includes user & driver registration/login, route-based driver search, and parcel booking workflows.",
        "Features an admin dashboard, delivery history tracking, and user feedback / complaint management.",
        "Open source repository hosted on GitHub."
      ],
      link: "https://github.com/jay1661/Disepense-Deal",
      linkLabel: "Open GitHub Repository"
    },
    marketing: {
      title: "Marketing Automation & HTML Email Systems",
      desc: "Conversion-focused HTML email templates and automated campaign integrations connecting websites to marketing platforms.",
      tags: ["HTML Emails", "Mailchimp", "SendX", "WordPress", "Shopify"],
      points: [
        "Designed and coded responsive, email-client-safe HTML templates for marketing campaigns.",
        "Integrated Mailchimp and SendX workflows with client websites for automated subscriber sync.",
        "Delivered consistent brand formatting across Gmail, Outlook, and mobile mail apps."
      ],
      link: "https://docs.google.com/document/d/1o8GfMD9mc2aZ8fdUj2YWibUsKPA7UkrFSsMXaIl-q_Y/edit?tab=t.0",
      linkLabel: "View Full Portfolio Doc"
    }
  };

  const modal = document.getElementById("projectModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalTags = document.getElementById("modalTags");
  const modalPoints = document.getElementById("modalPoints");
  const modalLink = document.getElementById("modalLink");
  const modalClose = document.getElementById("modalClose");

  function openModal(id) {
    const data = projectsData[id];
    if (!data || !modal) return;
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;
    modalTags.innerHTML = data.tags.map((t) => `<span class="tag">${t}</span>`).join("");
    modalPoints.innerHTML = data.points.map((p) => `<li>${p}</li>`).join("");
    modalLink.href = data.link;
    modalLink.textContent = data.linkLabel;
    modal.classList.add("is-open");
    document.body.classList.add("modal-open");
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    document.body.classList.remove("modal-open");
  }

  projectCards.forEach((card) => {
    card.addEventListener("click", () => openModal(card.dataset.project));
  });
  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  /* ---------- Toast & Copy Buttons ---------- */
  const toast = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-show"), 2400);
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        showToast(value);
      }
    });
  });

  /* ---------- Contact Form (Mailto + WhatsApp) ---------- */
  const form = document.getElementById("contactForm");
  const waBtn = document.getElementById("sendWhatsApp");

  function getFormMessage() {
    const name = document.getElementById("fName").value.trim() || "Hiring Manager / Client";
    const email = document.getElementById("fEmail").value.trim();
    const subject = document.getElementById("fSubject").value.trim() || "Project / Job Inquiry";
    const message = document.getElementById("fMessage").value.trim() || "Hi Jay, I'd love to discuss a project or role with you.";
    return { name, email, subject, message };
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const { name, email, subject, message } = getFormMessage();
      const body = `${message}\n\n— ${name}${email ? ` (${email})` : ""}`;
      window.location.href = `mailto:mistryjay1661@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      showToast("Opening your email app...");
    });
  }

  if (waBtn) {
    waBtn.addEventListener("click", () => {
      const { name, subject, message } = getFormMessage();
      const text = `Hi Jay! I'm ${name}.\nTopic: ${subject}\n\n${message}`;
      window.open(`https://wa.me/918320132997?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      showToast("Opening WhatsApp...");
    });
  }
})();

/* Inline keyframe helper for filter animation */
const extraStyle = document.createElement("style");
extraStyle.textContent = `
@keyframes fadeSlideUp {
  from { opacity: 0; transform: translateY(16px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}`;
document.head.appendChild(extraStyle);
