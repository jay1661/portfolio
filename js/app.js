/* ==========================================================================
   Jay Mistry — Zero-Lag Interactive 3D Engine & Editorial Interactions
   Pure Math 3D Canvas (Torus Knot / Architectural Lattice) · ~60fps Locked
   Automatically pauses off-screen via IntersectionObserver.
   ========================================================================== */

(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header State & Reading Progress ---------- */
  const header = document.getElementById("siteHeader");
  const progress = document.getElementById("readProgress");
  const navLinks = document.querySelectorAll(".nav-list a");
  const trackedSections = document.querySelectorAll("section[id]");

  let scrollSpinTarget = 0;
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = `${max > 0 ? Math.min(100, (y / max) * 100) : 0}%`;
    if (header) header.classList.toggle("is-scrolled", y > 24);
    scrollSpinTarget = y * 0.0022;

    let current = "";
    trackedSections.forEach((sec) => {
      if (y >= sec.offsetTop - 180) current = sec.id;
    });
    navLinks.forEach((a) => {
      a.classList.toggle("is-active", a.getAttribute("href") === `#${current}`);
    });

    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  /* ---------- Mobile Menu ---------- */
  const menuBtn = document.getElementById("menuBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      const open = mobileMenu.classList.toggle("is-open");
      menuBtn.classList.toggle("is-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    mobileMenu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileMenu.classList.remove("is-open");
        menuBtn.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Smooth Editorial Headline Rotator ---------- */
  const headlineSlot = document.getElementById("headlineSlot");
  if (headlineSlot && !reducedMotion) {
    const phrases = [
      '<em>custom</em> web apps',
      '<em>responsive</em> websites',
      '<em>Shopify</em> storefronts',
      '<em>WordPress</em> platforms',
      '<em>e-commerce</em> systems',
      '<em>scalable</em> backend APIs',
      '<em>smart</em> automation'
    ];
    let pIndex = 0;
    let paused = false;

    headlineSlot.addEventListener("mouseenter", () => { paused = true; });
    headlineSlot.addEventListener("mouseleave", () => { paused = false; });

    setInterval(() => {
      if (paused || document.hidden) return;
      const currentEl = headlineSlot.querySelector(".headline-phrase.is-current");
      pIndex = (pIndex + 1) % phrases.length;

      const nextEl = document.createElement("span");
      nextEl.className = "headline-phrase";
      nextEl.innerHTML = phrases[pIndex];
      headlineSlot.appendChild(nextEl);

      // Force layout before triggering GPU-composited transition
      void nextEl.offsetWidth;

      if (currentEl) {
        currentEl.classList.remove("is-current");
        currentEl.classList.add("is-exit");
        setTimeout(() => currentEl.remove(), 780);
      }
      nextEl.classList.add("is-current");
    }, 2700);
  }

  /* ---------- Subtle Editorial Scroll Reveals ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- Portrait 3D Tilt (Subtle) ---------- */
  const portraitBox = document.getElementById("portraitBox");
  if (portraitBox && !reducedMotion && window.matchMedia("(pointer: fine)").matches) {
    portraitBox.addEventListener("mousemove", (e) => {
      const r = portraitBox.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const py = ((e.clientY - r.top) / r.height - 0.5) * 2;
      portraitBox.style.transform = `rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg)`;
    });
    portraitBox.addEventListener("mouseleave", () => {
      portraitBox.style.transform = "";
    });
  }

  /* ---------- TRUE 60FPS INTERACTIVE 3D SCULPTURE ENGINE ---------- */
  const canvas = document.getElementById("scene3d");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let width = 420, height = 420;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    let shapeMode = "knot"; // "knot" | "cube"
    let inView = true;

    let rotX = 0.55;
    let rotY = 0.4;
    let velX = 0;
    let velY = 0.0055;
    let dragging = false;
    let lastX = 0, lastY = 0;
    let scrollPrev = 0;

    function resize() {
      const r = canvas.getBoundingClientRect();
      width = Math.max(220, r.width);
      height = Math.max(220, r.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    // Precompute 3D Sculpted Torus-Knot Quads (smooth shaded surface, fast painter's sort)
    function buildTorusKnot(p = 2, q = 3, uSeg = 88, vSeg = 12) {
      const R = 1.0, rTube = 0.34;
      const verts = [];
      const quads = [];

      function center(u) {
        const cu = Math.cos(u), su = Math.sin(u);
        const cq = Math.cos((q * u) / p), sq = Math.sin((q * u) / p);
        const rr = R + 0.42 * cq;
        return [rr * Math.cos((p * u) / p * 1.0) * 0 + rr * cu, rr * su, 0.44 * sq];
      }

      // Standard (p,q) torus knot curve
      function curve(t) {
        const r = 0.78 + 0.34 * Math.cos(q * t);
        return [r * Math.cos(p * t), r * Math.sin(p * t), 0.42 * Math.sin(q * t)];
      }
      void center;

      function norm(a) {
        const l = Math.hypot(a[0], a[1], a[2]) || 1;
        return [a[0] / l, a[1] / l, a[2] / l];
      }
      function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
      function cross(a, b) {
        return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      }

      let prevSide = null;
      for (let i = 0; i < uSeg; i++) {
        const t = (i / uSeg) * Math.PI * 2;
        const tNext = ((i + 0.5) / uSeg) * Math.PI * 2;
        const c = curve(t);
        const tangent = norm(sub(curve(tNext), c));
        let side;
        if (!prevSide) {
          const up = Math.abs(tangent[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
          side = norm(cross(tangent, up));
        } else {
          // Project previous side onto plane perpendicular to new tangent (parallel transport)
          const dot = prevSide[0] * tangent[0] + prevSide[1] * tangent[1] + prevSide[2] * tangent[2];
          side = norm([
            prevSide[0] - dot * tangent[0],
            prevSide[1] - dot * tangent[1],
            prevSide[2] - dot * tangent[2]
          ]);
        }
        prevSide = side;
        const binorm = norm(cross(side, tangent));

        for (let j = 0; j < vSeg; j++) {
          const v = (j / vSeg) * Math.PI * 2;
          const cv = Math.cos(v), sv = Math.sin(v);
          verts.push([
            c[0] + rTube * (cv * side[0] + sv * binorm[0]),
            c[1] + rTube * (cv * side[1] + sv * binorm[1]),
            c[2] + rTube * (cv * side[2] + sv * binorm[2])
          ]);
        }
      }

      for (let i = 0; i < uSeg; i++) {
        const ni = (i + 1) % uSeg;
        for (let j = 0; j < vSeg; j++) {
          const nj = (j + 1) % vSeg;
          quads.push([
            i * vSeg + j,
            ni * vSeg + j,
            ni * vSeg + nj,
            i * vSeg + nj,
            j === 0 || j === 1 // clean continuous architectural terracotta ribbon
          ]);
        }
      }
      return { verts, quads };
    }

    // Precompute 3D Nested Architectural Cube Lattice
    function buildCubeLattice() {
      const nodes = [];
      const edges = [];
      const steps = [-1, 0, 1];
      const scale = 0.78;
      steps.forEach((x) => {
        steps.forEach((y) => {
          steps.forEach((z) => {
            nodes.push([x * scale, y * scale, z * scale]);
          });
        });
      });
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
          if (Math.abs(d - scale) < 0.01) {
            edges.push([i, j]);
          }
        }
      }
      return { nodes, edges };
    }

    const knot = buildTorusKnot(2, 3, 86, 12);
    const lattice = buildCubeLattice();

    // Pointer Drag Inertia
    canvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = dx * 0.008;
      velX = dy * 0.008;
      rotY += dx * 0.009;
      rotX += dy * 0.009;
    });
    canvas.addEventListener("pointerup", () => { dragging = false; });
    canvas.addEventListener("pointercancel", () => { dragging = false; });

    // Pause automatically when off-screen (zero CPU waste!)
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting;
      }, { threshold: 0.01 }).observe(canvas);
    }

    // Shape mode toggle
    document.querySelectorAll(".stage-toggle button").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".stage-toggle button").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        shapeMode = btn.dataset.shape;
      });
    });

    function rotatePoint(p, cx, sx, cy, sy) {
      const y1 = p[1] * cx - p[2] * sx;
      const z1 = p[1] * sx + p[2] * cx;
      const x2 = p[0] * cy + z1 * sy;
      const z2 = -p[0] * sy + z1 * cy;
      return [x2, y1, z2];
    }

    // Light direction (normalized warm studio key light from top-left-front)
    const lx = -0.42, ly = -0.56, lz = 0.71;

    function renderKnot(cx, sx, cy, sy, s, midX, midY) {
      const camZ = 4.2;
      const tVerts = knot.verts.map((v) => rotatePoint(v, cx, sx, cy, sy));
      const faces = [];

      for (let i = 0; i < knot.quads.length; i++) {
        const q = knot.quads[i];
        const a = tVerts[q[0]], b = tVerts[q[1]], c = tVerts[q[2]], d = tVerts[q[3]];
        const avgZ = (a[2] + b[2] + c[2] + d[2]) * 0.25;

        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
        const vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
        let nx = uy * vz - uz * vy;
        let ny = uz * vx - ux * vz;
        let nz = ux * vy - uy * vx;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;

        // Keep normals consistently facing outward toward viewer for smooth shading
        if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }

        const diff = Math.max(0, nx * lx + ny * ly + nz * lz);
        const rim = Math.pow(1 - Math.max(0, nz), 2.2) * 0.22;
        const spec = Math.pow(Math.max(0, diff), 14) * 0.35;

        faces.push({ a, b, c, d, avgZ, diff, rim, spec, accent: q[4] });
      }

      faces.sort((p, q) => p.avgZ - q.avgZ);

      for (let i = 0; i < faces.length; i++) {
        const f = faces[i];
        const proj = (pt) => {
          const k = camZ / (camZ - pt[2]);
          return [midX + pt[0] * s * k, midY + pt[1] * s * k];
        };
        const p1 = proj(f.a), p2 = proj(f.b), p3 = proj(f.c), p4 = proj(f.d);

        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.lineTo(p3[0], p3[1]);
        ctx.lineTo(p4[0], p4[1]);
        ctx.closePath();

        if (f.accent) {
          // Warm matte terracotta ceramic ribbon
          const r = Math.min(255, Math.round(145 + f.diff * 76 + f.spec * 45));
          const g = Math.min(255, Math.round(52 + f.diff * 36 + f.spec * 30));
          const b = Math.min(255, Math.round(28 + f.diff * 20 + f.spec * 20));
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.strokeStyle = `rgba(${Math.min(255, r + 10)},${Math.min(255, g + 8)},${Math.min(255, b + 6)},0.6)`;
        } else {
          // Smooth warm stone / graphite matte ceramic shading
          const shade = f.diff * 0.85 + f.rim + f.spec;
          const r = Math.min(255, Math.round(34 + shade * 168));
          const g = Math.min(255, Math.round(32 + shade * 160));
          const b = Math.min(255, Math.round(29 + shade * 146));
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.strokeStyle = `rgba(18, 18, 16, 0.14)`;
        }
        ctx.lineWidth = 0.55;
        ctx.fill();
        ctx.stroke();
      }
    }

    function renderLattice(cx, sx, cy, sy, s, midX, midY) {
      const camZ = 4.6;
      const tNodes = lattice.nodes.map((v) => rotatePoint(v, cx, sx, cy, sy));
      const proj = (pt) => {
        const k = camZ / (camZ - pt[2]);
        return [midX + pt[0] * s * k, midY + pt[1] * s * k, pt[2]];
      };
      const pNodes = tNodes.map(proj);

      // Draw edges sorted back-to-front
      const sortedEdges = lattice.edges.map(([i, j]) => ({
        a: pNodes[i],
        b: pNodes[j],
        z: (pNodes[i][2] + pNodes[j][2]) * 0.5
      })).sort((m, n) => m.z - n.z);

      sortedEdges.forEach((e) => {
        const alpha = Math.max(0.14, Math.min(0.9, (e.z + 1.4) / 2.8));
        ctx.beginPath();
        ctx.moveTo(e.a[0], e.a[1]);
        ctx.lineTo(e.b[0], e.b[1]);
        ctx.strokeStyle = `rgba(18, 18, 16, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 0.9 + alpha * 1.1;
        ctx.stroke();
      });

      // Draw vertex nodes with terracotta centerpiece highlight
      pNodes.forEach((pt, idx) => {
        const alpha = Math.max(0.25, Math.min(1, (pt[2] + 1.4) / 2.8));
        const r = 2.6 + alpha * 3.4;
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], r, 0, Math.PI * 2);
        ctx.fillStyle = idx === 13 ? "#c84b26" : idx % 4 === 0 ? "#c84b26" : `rgba(18,18,16,${alpha.toFixed(2)})`;
        ctx.fill();
      });
    }

    function frame() {
      if (inView) {
        if (!dragging && !reducedMotion) {
          const scrollDelta = scrollSpinTarget - scrollPrev;
          scrollPrev += scrollDelta * 0.1;
          rotY += velY + scrollDelta * 0.85;
          rotX += velX;
          velX *= 0.94;
          velY = velY * 0.97 + 0.0052 * 0.03;
        }

        ctx.clearRect(0, 0, width, height);

        const midX = width * 0.5;
        const midY = height * 0.5;
        const scale = Math.min(width, height) * (shapeMode === "knot" ? 0.305 : 0.36);

        // Subtle architectural shadow ellipse under the floating 3D sculpture
        const shadowGrad = ctx.createRadialGradient(midX, midY + scale * 1.38, 6, midX, midY + scale * 1.38, scale * 0.9);
        shadowGrad.addColorStop(0, "rgba(18, 18, 16, 0.16)");
        shadowGrad.addColorStop(1, "rgba(18, 18, 16, 0)");
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.ellipse(midX, midY + scale * 1.38, scale * 0.9, scale * 0.16, 0, 0, Math.PI * 2);
        ctx.fill();

        // Subtle hairline technical ring
        ctx.beginPath();
        ctx.arc(midX, midY, Math.min(width, height) * 0.44, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(18, 18, 16, 0.08)";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.stroke();
        ctx.setLineDash([]);

        const cx = Math.cos(rotX), sx = Math.sin(rotX);
        const cy = Math.cos(rotY), sy = Math.sin(rotY);

        if (shapeMode === "knot") renderKnot(cx, sx, cy, sy, scale, midX, midY);
        else renderLattice(cx, sx, cy, sy, scale, midX, midY);
      }
      requestAnimationFrame(frame);
    }

    frame();
  }

  /* ---------- Project Filter ---------- */
  const filterTabs = document.querySelectorAll(".filter-tab");
  const workRows = document.querySelectorAll(".work-row");
  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      filterTabs.forEach((t) => t.classList.remove("is-active"));
      tab.classList.add("is-active");
      const filter = tab.dataset.filter;
      workRows.forEach((row) => {
        const cats = row.dataset.category || "";
        row.classList.toggle("is-hidden", !(filter === "all" || cats.includes(filter)));
      });
    });
  });

  /* ---------- Project Detail Modal ---------- */
  const projects = {
    dispense: {
      kicker: "01 / Full-Stack Web Application",
      title: "Dispensial Deal — Parcel Delivery Platform",
      desc: "A full-stack web platform connecting customers and delivery drivers to streamline parcel booking, route-based driver discovery, and delivery tracking.",
      tech: "PHP · MySQL · HTML5 · CSS3 · JavaScript · Bootstrap",
      points: [
        "Built role-based registration and login flows for users, drivers, and administrators.",
        "Implemented route search matching, parcel booking workflows, delivery history, and feedback tracking.",
        "Structured with a relational MySQL backend and modular PHP handlers — source available on GitHub."
      ],
      link: "https://github.com/jay1661/Disepense-Deal",
      linkText: "View Repository on GitHub"
    },
    booking: {
      kicker: "02 / Custom Web Application",
      title: "Restaurant Reservation & Dynamic Pricing Engine",
      desc: "Custom-built table booking application engineered with conditional beverage add-ons and live pricing calculations inside WordPress.",
      tech: "WordPress · PHP · JavaScript · Custom Functions",
      points: [
        "Engineered custom booking logic supporting table selection and optional beverage packages.",
        "Implemented dynamic real-time price updates using custom WordPress functions and JavaScript state.",
        "Tuned for fast responsive interaction across desktop and mobile browsers."
      ],
      link: "https://docs.google.com/document/d/1o8GfMD9mc2aZ8fdUj2YWibUsKPA7UkrFSsMXaIl-q_Y/edit?tab=t.0",
      linkText: "View Portfolio Document"
    },
    emi: {
      kicker: "03 / E-Commerce Engineering",
      title: "Conditional EMI & Installment Checkout Engine",
      desc: "Custom checkout logic built on WooCommerce allowing rule-based installment pricing options and tailored payment gateway behavior.",
      tech: "WooCommerce · WordPress · PHP · Payment Gateways",
      points: [
        "Developed custom EMI/installment calculation rules tied to cart and product conditions.",
        "Customized WooCommerce backend administration, product filtering, and gateway flows.",
        "Delivered cross-browser verified checkout performance for production stores."
      ],
      link: "https://docs.google.com/document/d/1o8GfMD9mc2aZ8fdUj2YWibUsKPA7UkrFSsMXaIl-q_Y/edit?tab=t.0",
      linkText: "View Portfolio Document"
    },
    shopify: {
      kicker: "04 / E-Commerce Frontend",
      title: "Custom Shopify Storefront Architecture",
      desc: "Bespoke Shopify themes built in Liquid directly from Figma designs, focusing on fast load performance, responsive polish, and dynamic merchandising.",
      tech: "Shopify · Liquid · HTML5 · CSS3 · JavaScript · SEO",
      points: [
        "Authored custom Liquid sections and dynamic product features tailored to client brand systems.",
        "Optimized layout stability, asset loading, and semantic markup for Core Web Vitals and SEO.",
        "Integrated storefront events and forms smoothly with downstream email and CRM systems."
      ],
      link: "https://docs.google.com/document/d/1o8GfMD9mc2aZ8fdUj2YWibUsKPA7UkrFSsMXaIl-q_Y/edit?tab=t.0",
      linkText: "View Portfolio Document"
    },
    middleware: {
      kicker: "05 / Backend & Automation Engineering",
      title: "API Lead Routing & CRM Sync Middleware",
      desc: "Automated backend integration layer unifying multi-site form captures, phone normalization, field mapping, and real-time CRM synchronization.",
      tech: "REST APIs · Webhooks · Zoho CRM · GoHighLevel · Monday.com · Automation",
      points: [
        "Built reliable field mapping, phone formatting rules, and conditional routing logic across client sites.",
        "Connected WordPress and Shopify endpoints directly to CRM pipelines and internal tracking sheets.",
        "Eliminated manual lead entry and supported automated email campaign triggers."
      ],
      link: "https://docs.google.com/document/d/1o8GfMD9mc2aZ8fdUj2YWibUsKPA7UkrFSsMXaIl-q_Y/edit?tab=t.0",
      linkText: "View Portfolio Document"
    }
  };

  const modal = document.getElementById("projectModal");
  const mKicker = document.getElementById("mKicker");
  const mTitle = document.getElementById("mTitle");
  const mDesc = document.getElementById("mDesc");
  const mTech = document.getElementById("mTech");
  const mList = document.getElementById("mList");
  const mLink = document.getElementById("mLink");
  const mClose = document.getElementById("mClose");

  function openProject(key) {
    const p = projects[key];
    if (!p || !modal) return;
    mKicker.textContent = p.kicker;
    mTitle.textContent = p.title;
    mDesc.textContent = p.desc;
    mTech.textContent = p.tech;
    mList.innerHTML = p.points.map((pt) => `<li>${pt}</li>`).join("");
    mLink.href = p.link;
    mLink.textContent = p.linkText;
    modal.classList.add("is-open");
    document.body.classList.add("modal-open");
  }

  function closeProject() {
    if (!modal) return;
    modal.classList.remove("is-open");
    document.body.classList.remove("modal-open");
  }

  workRows.forEach((row) => row.addEventListener("click", () => openProject(row.dataset.project)));
  if (mClose) mClose.addEventListener("click", closeProject);
  if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) closeProject(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeProject(); });

  /* ---------- Toast & Copy ---------- */
  const toast = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-show"), 2300);
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(val);
        showToast(`Copied: ${val}`);
      } catch {
        showToast(val);
      }
    });
  });

  /* ---------- Inquiry Form (Email + WhatsApp) ---------- */
  const form = document.getElementById("inquiryForm");
  const waBtn = document.getElementById("waSendBtn");

  function payload() {
    return {
      name: document.getElementById("inName").value.trim() || "Client / Hiring Team",
      email: document.getElementById("inEmail").value.trim(),
      topic: document.getElementById("inTopic").value.trim() || "Engineering Inquiry",
      msg: document.getElementById("inMsg").value.trim() || "Hi Jay, I'd like to discuss a project or opportunity."
    };
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = payload();
      const body = `${d.msg}\n\n— ${d.name}${d.email ? ` (${d.email})` : ""}`;
      window.location.href = `mailto:mistryjay1661@gmail.com?subject=${encodeURIComponent(d.topic)}&body=${encodeURIComponent(body)}`;
      showToast("Opening email client...");
    });
  }

  if (waBtn) {
    waBtn.addEventListener("click", () => {
      const d = payload();
      const text = `Hi Jay, I'm ${d.name}.\nTopic: ${d.topic}\n\n${d.msg}`;
      window.open(`https://wa.me/918320132997?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      showToast("Opening WhatsApp...");
    });
  }
})();
