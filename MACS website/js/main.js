// MACS@GT shared JavaScript (every page)

const root = document.documentElement;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

// 1. Mobile menu
const nav = document.querySelector(".nav");
const toggle = document.querySelector(".nav-toggle");
const links = document.querySelector(".nav-links");
if (toggle && links) {
  const setMenu = (open) => {
    links.classList.toggle("open", open);
    nav.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  const isOpen = () => links.classList.contains("open");
  // The list comes before the button in the DOM, so opening moves focus into it;
  // otherwise Tab would skip the open menu and land in <main>.
  toggle.addEventListener("click", () => {
    setMenu(!isOpen());
    if (isOpen()) links.querySelector("a")?.focus();
  });
  // Escape closes and returns focus to the button
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen()) { setMenu(false); toggle.focus(); }
  });
  // Tabbing out of the nav closes it. Only when focus lands on a real element outside:
  // Safari doesn't focus buttons on click, so a null target there is left to the tap handler.
  nav.addEventListener("focusout", (e) => {
    if (isOpen() && e.relatedTarget && !nav.contains(e.relatedTarget)) setMenu(false);
  });
  // A tap outside closes it (pointerdown: iOS doesn't send click from non-interactive elements)
  document.addEventListener("pointerdown", (e) => {
    if (isOpen() && !nav.contains(e.target)) setMenu(false);
  });
  // Widening to the desktop layout resets the menu state
  matchMedia("(min-width: 721px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });
}

// 2. Mark the current page in the nav (GitHub Pages also serves pages without ".html")
const pageName = (path) => (path.split("/").pop() || "index.html").replace(/\.html$/, "");
const currentPage = pageName(location.pathname);
document.querySelectorAll(".nav-links a").forEach((a) => {
  if (pageName(a.getAttribute("href")) === currentPage) {
    a.classList.add("active");
    a.setAttribute("aria-current", "page");
    // The underline is its own element so a view transition can slide it to the next page
    if (!a.classList.contains("btn")) a.insertAdjacentHTML("beforeend", '<span class="nav-mark" aria-hidden="true"></span>');
  }
});

// 3. Theme toggle. The initial theme is set by the inline script in <head>.
//    Transitions are suppressed for the swap so colors don't smear.
//    The button's aria-pressed and the browser's theme-color follow the active theme.
const themeBtn = document.querySelector(".theme-toggle");
const prefersDark = matchMedia("(prefers-color-scheme: dark)");
const activeTheme = () => root.dataset.theme || (prefersDark.matches ? "dark" : "light");
const PAGE_BG = { light: "#F5F7FB", dark: "#071530" };   // matches --bg
const syncThemeUI = () => {
  const chosen = root.dataset.theme;   // unset = follow the OS, so each meta keeps its own media colour
  if (themeBtn) themeBtn.setAttribute("aria-pressed", String(activeTheme() === "dark"));
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    const own = (m.getAttribute("media") || "").includes("dark") ? "dark" : "light";
    m.setAttribute("content", PAGE_BG[chosen || own]);
  });
};
syncThemeUI();
prefersDark.addEventListener("change", syncThemeUI);
// Home only: the hidden theme's painting is lazy, so it isn't downloaded until it might be needed.
// Hovering, focusing or pressing the toggle starts it; a switch waits up to 400ms for it, so the
// reveal doesn't uncover an empty sky (on a slow line the painting fades in after that instead).
const sceneImgs = (theme) => [...document.querySelectorAll(`.scene-${theme === "dark" ? "night" : "day"} img`)];
const warmScene = (theme) => sceneImgs(theme).forEach((img) => { img.loading = "eager"; });
const sceneReady = (theme) => Promise.race([
  Promise.all(sceneImgs(theme).map((img) => img.decode().catch(() => {}))),
  new Promise((done) => setTimeout(done, 400)),
]);
if (themeBtn) {
  const warmOther = () => warmScene(activeTheme() === "dark" ? "light" : "dark");
  ["pointerenter", "focus", "pointerdown"].forEach((type) => themeBtn.addEventListener(type, warmOther, { passive: true }));
  let waiting = false;   // ignore repeat clicks while the painting arrives
  themeBtn.addEventListener("click", async () => {
    if (waiting) return;
    const next = activeTheme() === "dark" ? "light" : "dark";
    warmScene(next);
    waiting = true;
    await sceneReady(next);
    waiting = false;
    const apply = () => {
      root.classList.add("theme-switching");
      root.dataset.theme = next;
      getComputedStyle(root).opacity; // force a style flush
      try { localStorage.setItem("theme", next); } catch (e) {}
      syncThemeUI();
    };
    const settle = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
    if (!document.startViewTransition || reduceMotion.matches) { apply(); settle(); return; }
    // The new theme spreads out from the toggle as a growing circle
    const r = themeBtn.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add("vt-theme");
    const vt = document.startViewTransition(apply);
    vt.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 620, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" }
      );
    }).catch(() => {});
    vt.finished.finally(() => { root.classList.remove("vt-theme"); settle(); });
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
  }, { rootMargin: "0px 0px -40px 0px", threshold: 0 });   // threshold 0: very tall panels still reveal
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("in"));
}

// 6. Tabs ([data-tabs]). The markup ships as plain stacked sections with the tab bar hidden,
//    so without JS everything stays readable. Here they become an ARIA tab set:
//    arrow keys and Home/End move between tabs, Tab moves into the open panel,
//    and a link to a panel (or to anything inside one) opens it.
document.querySelectorAll("[data-tabs]").forEach((tabs) => {
  const list = tabs.querySelector("[data-tab-list]");
  if (!list) return;
  const buttons = [...list.querySelectorAll("[data-tab]")];
  const panels = buttons.map((b) => document.getElementById(b.dataset.tab));
  if (!buttons.length || panels.some((p) => !p)) return;

  list.setAttribute("role", "tablist");
  list.setAttribute("aria-label", list.dataset.label || "Sections");
  buttons.forEach((b, i) => {
    b.id = `tab-${panels[i].id}`;
    b.setAttribute("role", "tab");
    b.setAttribute("aria-controls", panels[i].id);
    panels[i].setAttribute("role", "tabpanel");
    panels[i].setAttribute("aria-labelledby", b.id);
    panels[i].tabIndex = 0;
  });
  // Order for the lists that follow a panel in (CSS staggers them by --i)
  panels.forEach((p) => p.querySelectorAll(".item, .board-list li, .mini-month td a")
    .forEach((el, k) => el.style.setProperty("--i", k)));

  // The gold pill: a copy of the labels in on-accent ink, clipped to the selected tab.
  // Moving the clip slides the pill, and each label turns dark exactly as the pill covers it.
  const ink = document.createElement("div");
  ink.className = "tab-ink is-still";
  ink.setAttribute("aria-hidden", "true");
  buttons.forEach((b) => {
    const label = document.createElement("span");
    label.className = "tab";
    label.textContent = b.textContent;
    ink.append(label);
  });
  list.append(ink);
  list.classList.add("has-ink");

  let current = -1;
  const place = (animate) => {
    const b = buttons[current];
    if (!b || list.hidden) return;
    const right = list.clientWidth - b.offsetLeft - b.offsetWidth;
    const bottom = list.clientHeight - b.offsetTop - b.offsetHeight;
    ink.classList.toggle("is-still", !animate);
    ink.style.clipPath = `inset(${b.offsetTop}px ${right}px ${bottom}px ${b.offsetLeft}px round 999px)`;
  };

  const select = (index, focus, animate) => {
    if (animate && index !== current) {
      panels.forEach((p) => p.removeAttribute("data-enter"));
      panels[index].dataset.enter = index > current ? "next" : "prev";
    }
    buttons.forEach((b, i) => {
      const on = i === index;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;
    });
    current = index;
    place(animate);
    if (focus) buttons[index].focus();
  };
  list.addEventListener("click", (e) => {
    const b = e.target.closest("[role='tab']");
    if (b) select(buttons.indexOf(b), false, true);
  });
  list.addEventListener("keydown", (e) => {
    const i = buttons.indexOf(document.activeElement);
    if (i < 0) return;
    const n = buttons.length;
    const next = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select(next, true, true);
  });
  const openFromHash = (scroll) => {
    let target = null;
    try { target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) {}
    let i = target ? panels.findIndex((p) => p.contains(target)) : -1;
    if (i < 0 && target) i = buttons.indexOf(target);
    if (i < 0) return false;
    select(i, false, scroll);
    // A link to a panel shows the tab bar too; a link deeper inside scrolls to that element
    if (scroll) (target === panels[i] || target === buttons[i] ? list : target).scrollIntoView({ block: "start" });
    return true;
  };
  if (!openFromHash(false)) select(0, false, false);
  addEventListener("hashchange", () => openFromHash(true));
  list.hidden = false;
  tabs.classList.add("is-ready");
  place(false);
  // Keep the pill on its tab when the font loads or the tabs rewrap
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(() => place(false));
    ro.observe(list);
    buttons.forEach((b) => ro.observe(b));
  }
});

// 7. Hero attractor: pause the comets while the hero is off screen
const heroArt = document.querySelector(".hero-art");
if (heroArt && "IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => heroArt.classList.toggle("paused", !entry.isIntersecting)).observe(heroArt);
}
