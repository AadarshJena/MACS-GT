// MACS@GT shared JavaScript (every page)

const root = document.documentElement;

// 1. Mobile menu
const nav = document.querySelector(".nav");
const toggle = document.querySelector(".nav-toggle");
const links = document.querySelector(".nav-links");
if (toggle && links) {
  toggle.addEventListener("click", () => {
    const isOpen = links.classList.toggle("open");
    nav.classList.toggle("menu-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) refreshGlass();
  });
}

// 2. Mark the current page in the nav
const currentPage = location.pathname.split("/").pop() || "index.html";
document.querySelectorAll(".nav-links a").forEach((a) => {
  if (a.getAttribute("href") === currentPage) {
    a.classList.add("active");
    a.setAttribute("aria-current", "page");
  }
});

// 3. Theme toggle. The initial theme is set by the inline script in <head>.
//    Transitions are suppressed for the swap so colors don't smear.
const themeBtn = document.querySelector(".theme-toggle");
if (themeBtn) {
  themeBtn.addEventListener("click", () => {
    const current = root.dataset.theme ||
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = current === "dark" ? "light" : "dark";
    root.classList.add("theme-switching");
    root.dataset.theme = next;
    getComputedStyle(root).opacity; // force a style flush
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
    try { localStorage.setItem("theme", next); } catch (e) {}
  });
}

// 4. Footer year
document.querySelectorAll(".year").forEach((el) => { el.textContent = new Date().getFullYear(); });

// 5. Scroll reveal: once, the first time an element enters view.
//    Siblings stagger 60ms apart (at most six). html.js is set in <head>, so no-JS shows everything.
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && reveals.length) {
  const groups = new Map();
  reveals.forEach((el) => {
    const i = groups.get(el.parentElement) || 0;
    el.style.setProperty("--d", `${Math.min(i, 5) * 60}ms`);
    groups.set(el.parentElement, i + 1);
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("in"));
}

// 6. Liquid glass refraction (Chromium only: it is the one engine that applies
//    SVG filters inside backdrop-filter). Each glass element gets a displacement
//    map built from its own size and corner radius: inside a bezel band along the
//    rim, the background is sampled from further out, so it bends like a lens.
//    Safari and Firefox keep the CSS blur + specular rim.
const isChromium = !!(navigator.userAgentData &&
  navigator.userAgentData.brands.some((b) => /Chromium/i.test(b.brand)));
const reduceTransparency = matchMedia("(prefers-reduced-transparency: reduce)").matches;
const GLASS = ".lg, .lg-frost, .btn:not(.hero .btn)";
let refreshGlass = () => {};

if (isChromium && !reduceTransparency) {
  const NS = "http://www.w3.org/2000/svg";
  const defs = document.createElementNS(NS, "svg");
  defs.setAttribute("aria-hidden", "true");
  defs.setAttribute("width", "0");
  defs.setAttribute("height", "0");
  defs.style.position = "absolute";
  document.body.appendChild(defs);

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  let counter = 0;
  const mapCache = new Map();   // identical sizes (most buttons) share one map

  function displacementMap(w, h, r, bezel) {
    const s = Math.min(1, 120 / Math.max(w, h));          // smooth gradients: build tiny, the filter stretches it
    const cw = Math.max(2, Math.round(w * s));
    const ch = Math.max(2, Math.round(h * s));
    canvas.width = cw; canvas.height = ch;
    const img = ctx.createImageData(cw, ch);
    const hw = w / 2, hh = h / 2, rr = Math.min(r, hw, hh);
    for (let py = 0; py < ch; py++) {
      for (let px = 0; px < cw; px++) {
        const x = (px + 0.5) / s, y = (py + 0.5) / s;
        const dx = x - hw, dy = y - hh;
        const qx = Math.abs(dx) - (hw - rr), qy = Math.abs(dy) - (hh - rr);
        const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
        const depth = -(Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - rr); // distance inside the edge
        let nx = 0, ny = 0;
        if (depth >= 0 && depth < bezel) {
          const t = 1 - depth / bezel;
          const k = t * t * (3 - 2 * t);                     // smooth falloff toward the centre
          if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; nx = qx / l; ny = qy / l; }
          else if (qx > qy) { nx = 1; } else { ny = 1; }
          nx *= Math.sign(dx) * k; ny *= Math.sign(dy) * k;
        }
        const o = (py * cw + px) * 4;
        img.data[o] = 128 + nx * 127;
        img.data[o + 1] = 128 + ny * 127;
        img.data[o + 2] = 128;
        img.data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas.toDataURL();
  }

  function build(el) {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    if (w < 4 || h < 4) return;
    if (el._lgSize === `${w}x${h}`) return;
    el._lgSize = `${w}x${h}`;
    const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    const pill = r >= h / 2;
    const bezel = pill ? h * 0.42 : Math.min(34, Math.min(w, h) * 0.22);
    const scale = pill ? Math.min(30, h * 0.6) : Math.min(70, bezel * 2);

    let id = el.dataset.lgId;
    if (!id) { id = `lg-${counter++}`; el.dataset.lgId = id; }
    let filter = defs.querySelector(`#${id}`);
    if (!filter) {
      filter = document.createElementNS(NS, "filter");
      filter.id = id;
      filter.setAttribute("filterUnits", "userSpaceOnUse");
      filter.setAttribute("primitiveUnits", "userSpaceOnUse");
      filter.setAttribute("color-interpolation-filters", "sRGB");
      filter.setAttribute("x", "0"); filter.setAttribute("y", "0");
      const feImage = document.createElementNS(NS, "feImage");
      feImage.setAttribute("x", "0"); feImage.setAttribute("y", "0");
      feImage.setAttribute("preserveAspectRatio", "none");
      feImage.setAttribute("result", "map");
      const disp = document.createElementNS(NS, "feDisplacementMap");
      disp.setAttribute("in", "SourceGraphic");
      disp.setAttribute("in2", "map");
      disp.setAttribute("xChannelSelector", "R");
      disp.setAttribute("yChannelSelector", "G");
      filter.append(feImage, disp);
      defs.appendChild(filter);
    }
    filter.setAttribute("width", w); filter.setAttribute("height", h);
    const feImage = filter.querySelector("feImage");
    feImage.setAttribute("width", w); feImage.setAttribute("height", h);
    const key = `${w}x${h}r${r}`;
    if (!mapCache.has(key)) mapCache.set(key, displacementMap(w, h, r, bezel));
    feImage.setAttribute("href", mapCache.get(key));
    filter.querySelector("feDisplacementMap").setAttribute("scale", scale.toFixed(1));
    el.style.setProperty("--lg-refract", `url(#${id})`);
  }

  // Build off the critical path: one element per idle slice, never during first paint
  const queue = new Set();
  const idle = window.requestIdleCallback || ((cb) => setTimeout(() => cb({ timeRemaining: () => 8 }), 50));
  let scheduled = false;
  const pump = (deadline) => {
    for (const el of queue) {
      if (deadline.timeRemaining() < 4) break;
      queue.delete(el); build(el);
    }
    scheduled = false;
    if (queue.size) { scheduled = true; idle(pump); }
  };
  const enqueue = (el) => { queue.add(el); if (!scheduled) { scheduled = true; idle(pump); } };
  const ro = new ResizeObserver((entries) => entries.forEach((e) => enqueue(e.target)));
  addEventListener("load", () => document.querySelectorAll(GLASS).forEach((el) => ro.observe(el)), { once: true });
  refreshGlass = () => requestAnimationFrame(() => document.querySelectorAll(GLASS).forEach(build));
}
