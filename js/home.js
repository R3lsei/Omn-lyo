/* OMNÉLYO — nouvelle direction (aperçu) */
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* En-tête qui se densifie au défilement */
const header = document.querySelector(".header");
const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 30);
addEventListener("scroll", onScroll, { passive: true }); onScroll();

/* Apparitions */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
}), { threshold: 0.15 });
$$(".reveal").forEach(el => io.observe(el));

/* Manifeste : les mots s'allument au fil de la lecture */
$$("[data-words]").forEach(el => {
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(t => {
        if (!t) return;
        if (/^\s+$/.test(t)) { frag.append(t); return; }
        const s = document.createElement("span"); s.className = "w"; s.textContent = t; frag.append(s);
      });
      n.replaceWith(frag);
    } else walk(n);
  });
  walk(el);
  const words = $$(".w", el);
  const light = () => {
    const r = el.getBoundingClientRect();
    const p = (innerHeight * 0.8 - r.top) / (r.height + innerHeight * 0.3);
    const n = reduced ? words.length : Math.round(Math.max(0, Math.min(1, p)) * words.length);
    words.forEach((w, i) => w.classList.toggle("on", i < n));
  };
  addEventListener("scroll", light, { passive: true }); light();
});

/* Héros : rubans aux couleurs du logo, visibles à travers les lettres */
(function ribbons() {
  const c = document.getElementById("ribbons"); if (!c) return;
  const ctx = c.getContext("2d");
  const defs = [
    { col: "#E0307E", off: .05, amp: .38, th: .62, sp: .22, ph: 0 },
    { col: "#5B4CE0", off: .55, amp: .32, th: .5, sp: .17, ph: 1.9 },
    { col: "#F4F0EA", off: .32, amp: .45, th: .16, sp: .28, ph: 3.2 },
    { col: "#A2185B", off: .85, amp: .3, th: .3, sp: .2, ph: 4.4 },
  ];
  let w = 0, h = 0, run = false, mx = .5;
  const size = () => { const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); w = r.width; h = r.height; c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  function draw(now) {
    const t = now / 1000;
    ctx.fillStyle = "#17143A"; ctx.fillRect(0, 0, w, h);
    for (const r of defs) {
      ctx.beginPath();
      const top = [], bot = [];
      for (let x = -20; x <= w + 20; x += 14) {
        const u = x / w;
        const y = h * (r.off + Math.sin(u * 4.2 + t * r.sp + r.ph + (mx - .5) * 1.2) * r.amp * .5 + (u - .5) * -.5);
        const th = h * r.th * (.45 + .55 * Math.abs(Math.sin(u * 2.6 + t * r.sp * .7 + r.ph)));
        top.push([x, y - th / 2]); bot.push([x, y + th / 2]);
      }
      ctx.moveTo(...top[0]); top.forEach(p => ctx.lineTo(...p));
      for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(...bot[i]);
      ctx.closePath(); ctx.fillStyle = r.col; ctx.fill();
    }
    if (run && !reduced) requestAnimationFrame(draw);
  }
  size(); addEventListener("resize", () => { size(); if (reduced) draw(4000); });
  addEventListener("pointermove", e => { mx = e.clientX / innerWidth; }, { passive: true });
  if (reduced) { draw(4000); return; }
  new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !run) { run = true; requestAnimationFrame(draw); } else if (!v) run = false; }).observe(c);
})();

/* Soulignements dessinés, chat qui passe la tête, chiffres */
const io2 = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target;
  if (el.classList.contains("hl")) setTimeout(() => el.classList.add("is-drawn"), 500);
  if (el.classList.contains("peek")) setTimeout(() => el.classList.add("is-up"), 300);
  el.classList.add("is-in"); io2.unobserve(el);
}), { threshold: 0.6 });
$$(".hl, .peek, .reasons li, .panel").forEach(el => io2.observe(el));

/* Le chat suit la souris des yeux */
const cat = document.querySelector(".cat");
if (cat && !reduced) {
  const pupils = $$(".cat__pupil", cat), head = cat.querySelector(".cat__head");
  addEventListener("pointermove", e => {
    const r = cat.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / innerWidth, dy = (e.clientY - (r.top + r.height / 2)) / innerHeight;
    pupils.forEach(p => (p.style.transform = `translate(${Math.max(-1, Math.min(1, dx * 3)) * 4}px, ${Math.max(-1, Math.min(1, dy * 3)) * 4}px)`));
    head.style.transform = `rotate(${Math.max(-1, Math.min(1, dx * 2)) * 6}deg)`;
  }, { passive: true });
}

/* Parallaxe douce des visuels de pôles */
if (!reduced) {
  const arts = $$(".panel__stage .art");
  let tick = false;
  const par = () => {
    arts.forEach(a => {
      const r = a.parentElement.getBoundingClientRect();
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      a.style.translate = `0 ${p * -60}px`;
    });
    tick = false;
  };
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(par); } }, { passive: true });
  par();
}
