(() => {
  document.documentElement.classList.add("js");

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Footer year ---------- */
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Sticky nav shadow ---------- */
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const toggle = $("#navToggle");
  const links = $("#navLinks");
  const setMenu = (open) => {
    links.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.addEventListener("click", () => setMenu(!links.classList.contains("is-open")));
  $$("a", links).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

  /* ---------- Gauge: ticks, numbers, animation ---------- */
  const svgNS = "http://www.w3.org/2000/svg";
  const ticks = $("#gaugeTicks");
  const CX = 150, CY = 150, START = -135, SWEEP = 270;
  const polar = (r, deg) => {
    const a = (deg * Math.PI) / 180;
    return [CX + r * Math.sin(a), CY - r * Math.cos(a)];
  };
  for (let i = 0; i <= 40; i++) {
    const major = i % 5 === 0;
    const deg = START + (SWEEP * i) / 40;
    const [x1, y1] = polar(major ? 106 : 111, deg);
    const [x2, y2] = polar(118, deg);
    const l = document.createElementNS(svgNS, "line");
    l.setAttribute("x1", x1); l.setAttribute("y1", y1);
    l.setAttribute("x2", x2); l.setAttribute("y2", y2);
    l.setAttribute("stroke", "#1a2a37");
    l.setAttribute("stroke-width", major ? 2 : 1);
    l.setAttribute("stroke-linecap", "round");
    ticks.appendChild(l);
    if (major) {
      const [tx, ty] = polar(88, deg);
      const t = document.createElementNS(svgNS, "text");
      t.setAttribute("x", tx); t.setAttribute("y", ty + 5);
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("class", "g-num");
      t.textContent = (i / 5) * 2.5;
      ticks.appendChild(t);
    }
  }

  const needle = $("#needle");
  const arc = $("#gaugeArc");
  const level = 0.62; // 12.4 of 20 units
  const runGauge = () => {
    needle.style.transform = `rotate(${START + SWEEP * level}deg)`;
    arc.style.strokeDashoffset = String(100 - level * 100);
  };
  setTimeout(runGauge, 450);

  /* ---------- Scroll reveal ---------- */
  const reveals = $$(".reveal");
  // stagger siblings inside grids
  $$(".steps, .bento, .audience, .faq__list").forEach((g) =>
    $$(".reveal", g).forEach((el, i) => el.style.setProperty("--d", `${i * 0.08}s`))
  );
  $$(".hero__copy .reveal").forEach((el, i) => el.style.setProperty("--d", `${i * 0.09}s`));

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in-view"); io.unobserve(e.target); }
      }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in-view"));
  }

  /* ---------- Count-up for hero number ---------- */
  $$("[data-count]").forEach((el) => {
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || "0", 10);
    const dur = 1800, t0 = performance.now() + 450;
    const step = (now) => {
      const p = Math.min(Math.max((now - t0) / dur, 0), 1);
      el.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  /* ---------- Product tabs ---------- */
  const captions = {
    dashboard: "Remaining units, today's usage and wallet balance, with recent activity and transactions below.",
    usage: "Usage trends, smart insights and a day-by-day log so you always know where your gas goes.",
    wallet: "Manage your funds, add money and pay for gas easily, with a full transaction history.",
    leak: "If unusual activity is detected, the gas is shut off and you're alerted immediately.",
  };
  const tabs = $$(".tab");
  const shots = $$(".shot");
  const caption = $("#showcaseCaption");
  const select = (name) => {
    tabs.forEach((t) => {
      const on = t.dataset.tab === name;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
    });
    shots.forEach((s) => s.classList.toggle("is-active", s.dataset.panel === name));
    caption.textContent = captions[name];
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t.dataset.tab));
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      n.focus(); select(n.dataset.tab);
    });
  });

  /* ---------- FAQ: one open at a time ---------- */
  const items = $$(".faq__list details");
  items.forEach((d) =>
    d.addEventListener("toggle", () => {
      if (d.open) items.forEach((o) => o !== d && (o.open = false));
    })
  );
})();
