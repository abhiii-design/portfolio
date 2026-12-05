// Particle network for the hero background
(() => {
  const canvas = document.getElementById("particles");
  const ctx = canvas && canvas.getContext("2d");
  if (!ctx) return;

  const hero = canvas.parentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Tweak these to change the look
  const SETTINGS = {
    areaPerParticle: 11000, // lower = more particles
    maxParticles: 130,
    speed: 0.35,
    linkDistance: 130,
    mouseDistance: 180,
    color: "92, 200, 255",
  };

  let width = 0;
  let height = 0;
  let particles = [];
  let frameId = null;
  let lastTime = 0;
  let visible = true;
  const mouse = { x: null, y: null };

  const createParticle = () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * SETTINGS.speed * 2,
    vy: (Math.random() - 0.5) * SETTINGS.speed * 2,
    radius: Math.random() * 1.6 + 0.6,
  });

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = hero.clientWidth;
    height = hero.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    const count = Math.min(
      Math.round((width * height) / SETTINGS.areaPerParticle),
      SETTINGS.maxParticles
    );
    particles = Array.from({ length: count }, createParticle);
    draw();
  }

  function line(a, b, distance, maxDistance, strength) {
    ctx.strokeStyle = `rgba(${SETTINGS.color}, ${(1 - distance / maxDistance) * strength})`;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 1;

    particles.forEach((p, i) => {
      ctx.fillStyle = `rgba(${SETTINGS.color}, 0.7)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < SETTINGS.linkDistance) line(p, q, d, SETTINGS.linkDistance, 0.22);
      }

      if (mouse.x !== null) {
        const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (d < SETTINGS.mouseDistance) line(p, mouse, d, SETTINGS.mouseDistance, 0.55);
      }
    });
  }

  function animate(time) {
    // Scale movement by elapsed time so speed matches on any refresh rate
    const step = lastTime ? Math.min((time - lastTime) / 16.67, 3) : 1;
    lastTime = time;

    for (const p of particles) {
      p.x += p.vx * step;
      p.y += p.vy * step;
      if (p.x < 0 || p.x > width) {
        p.vx *= -1;
        p.x = Math.max(0, Math.min(width, p.x));
      }
      if (p.y < 0 || p.y > height) {
        p.vy *= -1;
        p.y = Math.max(0, Math.min(height, p.y));
      }
    }

    draw();
    frameId = requestAnimationFrame(animate);
  }

  // Run only when the hero is on screen and motion is allowed
  function updateAnimation() {
    const shouldRun = visible && !reducedMotion.matches;
    if (shouldRun && frameId === null) {
      lastTime = 0;
      frameId = requestAnimationFrame(animate);
    } else if (!shouldRun && frameId !== null) {
      cancelAnimationFrame(frameId);
      frameId = null;
    }
  }

  hero.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || reducedMotion.matches) return;
    const rect = canvas.getBoundingClientRect();
    mouse.x = event.clientX - rect.left;
    mouse.y = event.clientY - rect.top;
  });

  hero.addEventListener("pointerleave", () => {
    mouse.x = null;
    mouse.y = null;
  });

  new ResizeObserver(resize).observe(hero);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateAnimation();
  }).observe(hero);

  reducedMotion.addEventListener("change", () => {
    mouse.x = null;
    updateAnimation();
    draw();
  });

  updateAnimation();
})();

// My Work rows, video modal and scroll reveal (video details live in data.js)
(() => {
  const container = document.getElementById("work-rows");
  const modal = document.getElementById("video-modal");
  if (!container || !modal || typeof PORTFOLIO === "undefined") return;

  const modalTitle = document.getElementById("modal-title");
  const modalFrame = document.getElementById("modal-frame");
  const modalLink = document.getElementById("modal-link");

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  // Accepts a bare ID or any common YouTube link
  const getId = (value = "") => {
    const text = value.trim();
    const match = text.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/|studio\.youtube\.com\/video\/)([\w-]{11})/);
    if (match) return match[1];
    return /^[\w-]{11}$/.test(text) ? text : "";
  };

  function openVideo(video) {
    const id = getId(video.youtubeId);
    modalTitle.textContent = video.title;
    modalLink.hidden = !id;

    // YouTube needs a Referer header (error 153 without it), and browsers
    // only send one when the page is served over http or https
    const canEmbed = /^https?:$/.test(window.location.protocol);

    if (id && !canEmbed) {
      const note = el("p", "", "To play here, open this site through a web server (http or https), not as a local file.");
      note.style.padding = "1rem";
      modalFrame.replaceChildren(note);
      modalLink.href = `https://www.youtube.com/watch?v=${id}`;
    } else if (id) {
      const frame = el("iframe");
      frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      frame.title = video.title;
      frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      frame.allowFullscreen = true;
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      modalFrame.replaceChildren(frame);
      modalLink.href = `https://www.youtube.com/watch?v=${id}`;
    } else {
      modalFrame.replaceChildren(el("p", "", "Video coming soon."));
    }
    modal.showModal();
  }

  function createCard(video, index) {
    const card = el("button", "card");
    card.type = "button";
    card.setAttribute("aria-haspopup", "dialog");

    const media = el("span", "card__media");
    const art = el("span", "card__art");
    art.style.setProperty("--x", `${20 + (index % 4) * 20}%`);
    media.append(art);

    const id = getId(video.youtubeId);
    const source = video.thumbnail || (id && `https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
    if (source) {
      const image = el("img");
      image.alt = "";
      image.loading = "lazy";
      image.addEventListener("error", () => image.remove()); // fall back to placeholder
      image.src = source;
      media.append(image);
    }

    media.append(el("span", "card__play"));
    card.append(media, el("span", "card__title", video.title));
    card.addEventListener("click", () => openVideo(video));
    return card;
  }

  PORTFOLIO.forEach((category) => {
    const row = el("div", "row reveal");
    const header = el("div", "row__header");
    const controls = el("div", "row__controls");
    const track = el("div", "row__track");

    const [prev, next] = [-1, 1].map((direction) => {
      const button = el("button", "icon-btn", direction < 0 ? "‹" : "›");
      button.type = "button";
      button.setAttribute(
        "aria-label",
        `${direction < 0 ? "Previous" : "Next"} videos: ${category.heading}`
      );
      button.addEventListener("click", () => {
        track.scrollBy({ left: direction * track.clientWidth });
      });
      controls.append(button);
      return button;
    });

    // Smooth arrow scrolling, unless the visitor prefers reduced motion
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      track.style.scrollBehavior = "smooth";
    }

    const updateArrows = () => {
      const end = track.scrollWidth - track.clientWidth;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= end - 2;
      controls.hidden = end <= 2;
    };

    category.videos.forEach((video, i) => track.append(createCard(video, i)));
    header.append(el("h3", "row__title", category.heading), controls);
    row.append(header, track);
    container.append(row);

    track.addEventListener("scroll", updateArrows, { passive: true });
    new ResizeObserver(updateArrows).observe(track);
  });

  // Close on button or backdrop click (Esc is built into <dialog>)
  document.getElementById("modal-close").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (event) => {
    if (event.target !== modal) return;
    const box = modal.getBoundingClientRect();
    const inside =
      event.clientX >= box.left && event.clientX <= box.right &&
      event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) modal.close();
  });
  modal.addEventListener("close", () => modalFrame.replaceChildren()); // stops playback

  if ("IntersectionObserver" in window) {
    document.documentElement.classList.add("js-reveal");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1 });
    document.querySelectorAll(".reveal").forEach((node) => observer.observe(node));
  }
})();

// Portrait styling for the Reels row and its video popup
(() => {
  const modal = document.getElementById("video-modal");
  if (!modal || typeof PORTFOLIO === "undefined") return;

  document.querySelectorAll("#work-rows .row").forEach((row, i) => {
    if (!PORTFOLIO[i].portrait) return;
    row.classList.add("row--portrait");
    row.querySelectorAll(".card").forEach((card) => {
      card.addEventListener("click", () => modal.classList.add("modal--portrait"));
    });
  });

  // Reset when a landscape card is opened next
  document.querySelectorAll("#work-rows .card").forEach((card) => {
    card.addEventListener("click", () => {
      if (!card.closest(".row--portrait")) modal.classList.remove("modal--portrait");
    });
  });
})();

// Contact options (details live in config.js)
(() => {
  if (typeof CONTACT === "undefined") return;

  const links = {
    email: (value) =>
      `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(value)}`,
    whatsapp: (value) => `https://wa.me/${value.replace(/\D/g, "")}`,
  };

  // Fallback for browsers that block the Clipboard API
  function legacyCopy(text) {
    const field = document.createElement("textarea");
    field.value = text;
    document.body.append(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    return copied;
  }

  document.querySelectorAll("[data-contact]").forEach((card) => {
    const type = card.dataset.contact;
    const value = CONTACT[type].trim();
    const toggle = card.querySelector(".contact-card__toggle");
    const panel = card.querySelector(".contact-card__panel");
    const copy = card.querySelector("[data-copy]");
    const status = card.querySelector(".contact-card__status");
    let timer;

    card.querySelector(".contact-card__value").textContent = value;
    card.querySelector("[data-open]").href = links[type](value);

    toggle.addEventListener("click", () => {
      const open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      card.classList.toggle("is-open", open);
    });

    copy.addEventListener("click", async () => {
      let copied = true;
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        copied = legacyCopy(value);
        copy.focus();
      }
      status.textContent = copied
        ? "Copied to clipboard."
        : "Couldn't copy. Select the text above instead.";
      clearTimeout(timer);
      timer = setTimeout(() => (status.textContent = ""), 3000);
    });
  });
})();

// Sticky navigation and footer
(() => {
  const nav = document.getElementById("nav");
  if (!nav) return;

  const toggle = nav.querySelector(".nav__toggle");
  const links = [...nav.querySelectorAll(".nav__menu a")];
  const sections = links.map((link) => document.querySelector(link.hash));

  // Name follows the hero, so you only edit it there
  const name = document.getElementById("hero-name").textContent.trim();
  nav.querySelector(".nav__brand").textContent = name;
  document.getElementById("footer-name").textContent = name;
  document.getElementById("year").textContent = new Date().getFullYear();

  nav.classList.add("js-nav");

  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  }

  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("click", (event) => {
    if (!nav.contains(event.target)) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });

  // Solid background once scrolled, and highlight the current section
  function update() {
    nav.classList.toggle("is-scrolled", window.scrollY > 10);

    const marker = window.innerHeight * 0.4;
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    let current = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= marker) current = i;
    });
    if (atBottom) current = sections.length - 1;

    links.forEach((link, i) => {
      if (i === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();
