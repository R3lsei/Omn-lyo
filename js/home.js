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

/* =====================================================================
   Version 3 : fleurs, animaux, titres, pied de page
   ===================================================================== */
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

/* Fleurs : elles poussent avec le défilement, puis restent ouvertes */
(function gardens() {
  const gs = $$(".garden");
  if (!gs.length) return;
  if (reduced) { gs.forEach(g => g.style.setProperty("--g", 1)); return; }
  const best = new WeakMap();
  let tick = false;
  const grow = () => {
    gs.forEach(g => {
      if (!g.offsetParent) return;
      const r = g.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight * 0.75 + r.height * 0.4)));
      const v = Math.max(best.get(g) || 0, p);       // une fleur ouverte ne se referme pas
      if (v !== best.get(g)) { best.set(g, v); g.style.setProperty("--g", v.toFixed(3)); }
    });
    tick = false;
  };
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(grow); } }, { passive: true });
  addEventListener("resize", grow);
  grow();
})();

/* Titres de section : les mots montent un à un */
(function splitTitles() {
  if (!("IntersectionObserver" in window)) return;
  const titles = $$("main .display").filter(t => !t.closest(".rdv__head, .page__head"));
  titles.forEach(t => {
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.append(w); return; }
          const o = document.createElement("span"), inner = document.createElement("span");
          o.className = "wd"; o.style.setProperty("--wi", i++); inner.textContent = w; o.append(inner); frag.append(o);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== "svg") walk(n);
    });
    walk(t);
    t.classList.add("split");
  });
  const io3 = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io3.unobserve(e.target); }
  }), { threshold: 0.3 });
  titles.forEach(t => io3.observe(t));
  // filet de sécurité : rien ne reste caché si l'observateur ne se déclenche pas
  setTimeout(() => titles.forEach(t => { const r = t.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) t.classList.add("is-in"); }), 2500);
})();

/* Pied de page : le logo se construit pièce par pièce */
(function footerMark() {
  const m = document.querySelector(".footer__mark");
  if (!m) return;
  $$("path", m).forEach((p, i) => p.style.setProperty("--fi", i));
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { m.classList.add("is-in"); o.disconnect(); } }), { threshold: 0.3 }).observe(m);
})();

/* Le chat : il se cache quand on s'éloigne, revient, dit bonjour, tapote quand on vise le bouton */
(function catLife() {
  const peek = document.querySelector(".peek"), first = document.querySelector(".first");
  if (!peek || !first) return;
  let said = false;
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) {
      peek.classList.add("is-up");
      if (!said) { said = true; setTimeout(() => { first.classList.add("is-saying"); setTimeout(() => first.classList.remove("is-saying"), 2600); }, 1300); }
    } else peek.classList.remove("is-up");
  }), { threshold: 0.35 }).observe(first);
  const btn = first.querySelector(".btn");
  if (btn) {
    btn.addEventListener("pointerenter", () => first.classList.add("is-tapping"));
    btn.addEventListener("pointerleave", () => first.classList.remove("is-tapping"));
    btn.addEventListener("focus", () => first.classList.add("is-tapping"));
    btn.addEventListener("blur", () => first.classList.remove("is-tapping"));
  }
})();

/* L'oiseau : il regarde du côté de la souris et s'envole un instant si on le touche */
(function birdLife() {
  const bird = document.querySelector(".bird");
  if (!bird || reduced) return;
  const flutter = () => {
    if (bird.classList.contains("is-flutter")) return;
    bird.classList.add("is-flutter");
    setTimeout(() => bird.classList.remove("is-flutter"), 1400);
  };
  bird.addEventListener("pointerenter", flutter);
  bird.addEventListener("click", flutter);
  if (finePointer) addEventListener("pointermove", e => {
    const r = bird.getBoundingClientRect();
    bird.classList.toggle("is-left", e.clientX < r.left + r.width / 2 - 40);
  }, { passive: true });
})();

/* Boutons légèrement aimantés */
if (finePointer && !reduced) $$(".btn").forEach(b => {
  b.addEventListener("pointermove", e => {
    const r = b.getBoundingClientRect();
    b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.12}px ${(e.clientY - r.top - r.height / 2) * 0.22}px`;
  });
  b.addEventListener("pointerleave", () => (b.style.translate = ""));
});

/* Visuels des pôles : légère inclinaison sous la souris */
if (finePointer && !reduced) $$(".panel__stage, .pole__stage").forEach(st => {
  const art = st.querySelector(".art__in");
  if (!art) return;
  st.addEventListener("pointermove", e => {
    const r = st.getBoundingClientRect();
    art.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - .5) * 8}deg) rotateX(${-((e.clientY - r.top) / r.height - .5) * 8}deg)`;
  });
  st.addEventListener("pointerleave", () => (art.style.transform = ""));
});

/* Images inclinables et parallaxe (pages projet) */
if (finePointer && !reduced) $$("[data-tilt]").forEach(el => {
  const img = el.querySelector("img");
  el.addEventListener("pointermove", e => {
    const r = el.getBoundingClientRect();
    img.style.transform = `perspective(1000px) rotateY(${((e.clientX - r.left) / r.width - .5) * 10}deg) rotateX(${-((e.clientY - r.top) / r.height - .5) * 10}deg) scale(1.02)`;
  });
  el.addEventListener("pointerleave", () => (img.style.transform = ""));
});
if (!reduced) {
  const px = $$("[data-parallax]");
  if (px.length) {
    let t = false;
    const run = () => {
      px.forEach(img => {
        const r = img.parentElement.getBoundingClientRect();
        const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        img.style.translate = `0 ${Math.max(-1, Math.min(1, p)) * -4}%`;
      });
      t = false;
    };
    addEventListener("scroll", () => { if (!t) { t = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }
}
