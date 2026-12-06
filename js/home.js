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

/* Ouverture : en défilant, on avance dans le mot et on traverse le « O » */
(function tunnel() {
  const hero = document.querySelector(".hero"), zoom = document.querySelector(".hero__zoom");
  if (!hero || !zoom || reduced) return;
  const stage = hero.querySelector(".hero__stage");
  stage.querySelectorAll(".hero__tag, .hero__down").forEach(el => el.classList.add("hero__fade"));
  hero.classList.add("is-tunnel");
  // point visé : le creux du premier O de « OMNÉLYO » (x 17.5 / 236.65, y 23.5 / 39 dans le dessin)
  const HX = 17.5 / 236.65, HY = 23.5 / 39;
  const cl = v => Math.max(0, Math.min(1, v));
  const smooth = q => q * q * (3 - 2 * q);
  let base = null, cur = 0, last = 0, visible = true, raf = 0;
  const target = () => cl(-hero.getBoundingClientRect().top / (hero.offsetHeight - innerHeight));
  const measure = () => {
    zoom.style.transform = "none";
    const z = zoom.getBoundingClientRect(), st = stage.getBoundingClientRect();
    base = { hx: z.left - st.left + z.width * HX, hy: z.top - st.top + z.height * HY, cx: st.width / 2, cy: st.height / 2, r: z.width * .036, d: Math.hypot(st.width, st.height) / 2 };
    cur = target(); apply(cur);
  };
  function apply(p) {
    const z = cl(p / .96), e = smooth(z);
    const s = Math.pow(base.d / base.r * 1.5, Math.pow(z, 1.35));
    zoom.style.transform = `translate3d(${((base.cx - base.hx) * e).toFixed(2)}px, ${((base.cy - base.hy) * e).toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
    hero.style.setProperty("--fade", (1 - cl(p * 6)).toFixed(3));
  }
  function loop(now) {
    raf = 0;
    const dt = Math.min(64, now - (last || now)); last = now;
    const t = target();
    cur += (t - cur) * (1 - Math.pow(1 - .14, dt / 16.7));   // amorti indépendant de la fréquence d'écran
    if (Math.abs(t - cur) < .0004) cur = t;
    if (base) apply(cur);
    if (visible) raf = requestAnimationFrame(loop);
  }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) { last = 0; raf = requestAnimationFrame(loop); } }).observe(hero);
  addEventListener("resize", measure);
  addEventListener("load", measure);
  measure();
})();

/* Menu déroulant */
(function menu() {
  const m = document.querySelector(".menu"); if (!m) return;
  const btn = m.querySelector(".menu__btn"), panel = m.querySelector(".menu__panel");
  const set = open => {
    m.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open);
    panel.toggleAttribute("inert", !open);
    if (open) setTimeout(() => panel.querySelector("a").focus({ preventScroll: true }), 80);
  };
  set(false);
  btn.addEventListener("click", () => set(!m.classList.contains("is-open")));
  panel.addEventListener("click", e => { if (e.target.closest("a")) set(false); });
  document.addEventListener("click", e => { if (!m.contains(e.target)) set(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && m.classList.contains("is-open")) { set(false); btn.focus(); } });
})();

/* Menu : physique des pancartes (pendules amortis, en chaîne). La souris ou le doigt les pousse */
(function signsPhysics() {
  const m = document.querySelector(".menu"); if (!m || reduced) return;
  const panel = m.querySelector(".menu__panel");
  const els = [...m.querySelectorAll(".sign")];
  const S = els.map(el => ({ el, rest: parseFloat(el.style.getPropertyValue("--r")) || 0, a: 0, v: 0 }));
  S.forEach(s => { s.a = s.rest; });
  let raf = 0, last = 0, px = null, py = null, pt = 0;
  const K = 34, C = 3.6, COUPLE = .45;          // raideur, amorti, transmission vers la pancarte du dessous
  const render = () => S.forEach(s => { s.el.style.transform = `rotate(${s.a.toFixed(3)}deg)`; });
  function step(now) {
    const dt = Math.min(.033, (now - (last || now)) / 1000) || .016; last = now;
    let energy = 0;
    S.forEach((s, i) => {
      const acc = -K * (s.a - s.rest) - C * s.v;
      s.v += acc * dt;
      if (i > 0) s.v -= S[i - 1].dv * COUPLE;   // la pancarte du dessus entraîne celle du dessous, en sens inverse
      s.dv = acc * dt;
      s.a += s.v * dt;
      if (Math.abs(s.a - s.rest) > 22) s.v *= .8;
      energy += Math.abs(s.v) + Math.abs(s.a - s.rest);
    });
    render();
    raf = energy > .02 && m.classList.contains("is-open") ? requestAnimationFrame(step) : 0;
  }
  const kick = () => { if (!raf) { last = 0; raf = requestAnimationFrame(step); } };
  // à l'ouverture : la chaîne arrive en se balançant
  new MutationObserver(() => {
    if (!m.classList.contains("is-open")) return;
    S.forEach((s, i) => { s.a = s.rest; s.v = (i % 2 ? -1 : 1) * (70 + i * 25); s.dv = 0; });
    setTimeout(kick, 420);
  }).observe(m, { attributes: true, attributeFilter: ["class"] });
  // la souris ou le doigt pousse les pancartes et leurs ficelles
  panel.addEventListener("pointermove", e => {
    const now = performance.now();
    if (px !== null && now - pt < 80) {
      const vx = (e.clientX - px) / Math.max(8, now - pt) * 16;      // pixels par image
      S.forEach(s => {
        const r = s.el.getBoundingClientRect(), str = s.el === els[0] ? r.top : 34;
        const top = r.top - str;
        if (e.clientX > r.left - 14 && e.clientX < r.right + 14 && e.clientY > top && e.clientY < r.bottom + 6) {
          const lever = (e.clientY - top) / (r.bottom - top);                 // plus on touche bas, plus ça tourne
          s.v += vx * (.5 + lever * 1.3);
        }
      });
      kick();
    }
    px = e.clientX; py = e.clientY; pt = now;
  }, { passive: true });
  panel.addEventListener("pointerleave", () => { px = null; });
  render();
})();

/* ===== Moteur physique commun : des objets suspendus qui se balancent quand on les bouscule ===== */
const Swing = (() => {
  const bodies = []; let raf = 0, last = 0, px = null, py = null, pt = 0;
  function step(now) {
    const dt = Math.min(.033, (now - (last || now)) / 1000) || .016; last = now;
    let awake = false;
    for (const b of bodies) {
      if (b.sleep) continue;
      const acc = -b.K * (b.a - b.rest) - b.C * b.v;
      b.v += acc * dt; b.a += b.v * dt;
      if (Math.abs(b.a - b.rest) > b.max) b.v *= .8;
      b.apply(b.a);
      if (Math.abs(b.v) + Math.abs(b.a - b.rest) < .02) { b.a = b.rest; b.v = 0; b.apply(b.a); b.sleep = true; } else awake = true;
    }
    raf = awake ? requestAnimationFrame(step) : 0;
  }
  const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(step); } };
  function poke(b, imp) { b.v += imp; b.sleep = false; if (b.onPoke) b.onPoke(imp); wake(); }
  function add(b) {
    Object.assign(b, { K: 30, C: 3.2, max: 24, gain: 1, rest: 0, ...b, v: 0, sleep: true });
    b.a = b.rest; b.apply(b.a); bodies.push(b);
  }
  if (!reduced) addEventListener("pointermove", e => {
    const now = performance.now();
    if (px !== null && now - pt < 80) {
      const vx = (e.clientX - px) / Math.max(8, now - pt) * 16;
      if (Math.abs(vx) > .3) for (const b of bodies) {
        const r = b.el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        const pad = b.pad || 6;
        if (e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad) {
          const lever = b.fromBottom ? (r.bottom - e.clientY) / r.height : (e.clientY - r.top) / r.height;
          poke(b, vx * b.gain * (.4 + Math.max(0, lever)));
        }
      }
    }
    px = e.clientX; py = e.clientY; pt = now;
  }, { passive: true });
  return { add, poke };
})();


/* 5. Cartes projets punaisées : elles pivotent sous la souris et se décrochent au clic */
$$(".pc[data-pin]").forEach((pc, i) => {
  const img = pc.querySelector(".pc__img");
  if (!reduced) Swing.add({ el: img, rest: i % 2 ? 1.2 : -1.2, gain: .28, max: 7, K: 24, C: 2.8, apply: a => (img.style.transform = `rotate(${a.toFixed(2)}deg)`) });
  pc.addEventListener("click", e => {
    if (reduced || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); pc.classList.add("is-drop");
    setTimeout(() => { location.href = pc.href; }, 620);
  });
});
addEventListener("pageshow", () => $$(".pc.is-drop").forEach(pc => pc.classList.remove("is-drop")));

/* 3. Fleurs qu'on bouscule : les tiges plient puis se redressent, un pétale peut tomber */
if (!reduced) $$(".garden .fl").forEach(fl => {
  const m = (fl.querySelector(".fl__stem").getAttribute("d") || "").match(/M\s*([\d.]+)\s+([\d.]+)/);
  if (!m) return;
  fl.style.transformBox = "view-box"; fl.style.transformOrigin = `${m[1]}px ${m[2]}px`;
  let lastDrop = 0;
  Swing.add({ el: fl, fromBottom: true, pad: 4, gain: .9, max: 22, K: 20, C: 2.2, apply: a => (fl.style.transform = `rotate(${a.toFixed(2)}deg)`),
    onPoke: imp => {
      const now = performance.now();
      if (Math.abs(imp) < 9 || now - lastDrop < 1400) return;
      const petal = fl.querySelector(".fl__petal"), heart = fl.querySelector(".fl__heart");
      if (!petal || !heart) return;
      lastDrop = now;
      const r = heart.getBoundingClientRect(), d = Math.sign(imp) || 1, el = document.createElement("i");
      el.className = "petal-fall";
      el.style.cssText = `left:${r.left + r.width / 2 - 7}px;top:${r.top}px;background:${petal.getAttribute("fill")};--dx1:${d * 26}px;--dx2:${d * -8}px;--dx3:${d * 30}px`;
      document.body.appendChild(el); setTimeout(() => el.remove(), 2500);
    } });
});

/* 4. Boutons élastiques : ils s'étirent vers la souris puis claquent en revenant */
if (finePointer && !reduced) $$(".btn").forEach(b => {
  const st = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, raf: 0, last: 0 };
  const tick = now => {
    const dt = Math.min(.033, (now - (st.last || now)) / 1000) || .016; st.last = now;
    const K = 170, C = 11;
    st.vx += (-K * (st.x - st.tx) - C * st.vx) * dt; st.vy += (-K * (st.y - st.ty) - C * st.vy) * dt;
    st.x += st.vx * dt; st.y += st.vy * dt;
    const sp = Math.min(.14, Math.hypot(st.vx, st.vy) / 4000), ang = Math.atan2(st.vy, st.vx);
    const sx = 1 + sp * Math.abs(Math.cos(ang)) - sp * .5 * Math.abs(Math.sin(ang)), sy = 1 + sp * Math.abs(Math.sin(ang)) - sp * .5 * Math.abs(Math.cos(ang));
    b.style.translate = `${st.x.toFixed(2)}px ${st.y.toFixed(2)}px`; b.style.scale = `${sx.toFixed(3)} ${sy.toFixed(3)}`;
    const moving = Math.abs(st.vx) + Math.abs(st.vy) + Math.abs(st.x - st.tx) + Math.abs(st.y - st.ty) > .05;
    st.raf = moving ? requestAnimationFrame(tick) : 0;
    if (!moving) { b.style.translate = st.tx || st.ty ? b.style.translate : ""; b.style.scale = ""; }
  };
  const go = () => { if (!st.raf) { st.last = 0; st.raf = requestAnimationFrame(tick); } };
  addEventListener("pointermove", e => {
    const r = b.getBoundingClientRect(), cx = r.left + r.width / 2 - st.x, cy = r.top + r.height / 2 - st.y;
    const dx = e.clientX - cx, dy = e.clientY - cy;
    const near = Math.abs(dx) < r.width / 2 + 50 && Math.abs(dy) < r.height / 2 + 40;
    const nx = near ? Math.max(-26, Math.min(26, dx * .3)) : 0, ny = near ? Math.max(-16, Math.min(16, dy * .4)) : 0;
    if (nx !== st.tx || ny !== st.ty) { st.tx = nx; st.ty = ny; go(); }
  }, { passive: true });
});

/* 1. Le chat : on le caresse avec des allers-retours, il ferme les yeux et ronronne */
(function petCat() {
  const cat = document.querySelector(".cat"), first = document.querySelector(".first");
  if (!cat || !first) return;
  let lastX = null, dir = 0, flips = [], timer = 0;
  const purr = () => { first.classList.add("is-purring"); clearTimeout(timer); timer = setTimeout(() => first.classList.remove("is-purring"), 1800); };
  cat.addEventListener("pointermove", e => {
    if (lastX !== null) {
      const d = Math.sign(e.clientX - lastX);
      if (d && d !== dir) { if (dir) flips.push(performance.now()); dir = d; }
      const now = performance.now(); flips = flips.filter(t => now - t < 1200);
      if (flips.length >= 3 || first.classList.contains("is-purring")) purr();
    }
    lastX = e.clientX;
  });
  cat.addEventListener("pointerleave", () => { lastX = null; flips = []; });
  cat.addEventListener("click", purr);
})();

/* 6. L'escargot timide : au toucher il rentre dans sa coquille, puis ressort prudemment */
(function shySnail() {
  const sn = document.querySelector(".snail"), walk = sn && sn.querySelector(".snail__walk");
  if (!walk) return;
  let t1 = 0, t2 = 0;
  walk.addEventListener("click", () => {
    clearTimeout(t1); clearTimeout(t2);
    sn.classList.remove("is-peeking"); sn.classList.add("is-shy");
    t1 = setTimeout(() => { sn.classList.add("is-peeking"); }, 2600);                       // les antennes pointent d'abord
    t2 = setTimeout(() => { sn.classList.remove("is-shy", "is-peeking"); }, 4200);           // puis il repart
  });
})();

/* ===== Surprises des pages pôles ===== */
(function poleSurprises() {
  const art = document.querySelector(".ph__art[data-surprise]"); if (!art) return;
  const kind = art.dataset.surprise, svg = art.querySelector("svg");
  const played = () => art.classList.add("is-played");
  const local = e => { const r = art.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r]; };

  // Communication : la bulle se met à parler
  if (kind === "talk") {
    const words = ["Bonjour !", "Clair.", "Net.", "Juste.", "À vous !"];
    const big = svg.querySelector(".il-com__big");
    const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
    t.setAttribute("class", "il-say"); t.setAttribute("x", "95"); t.setAttribute("y", "75"); t.setAttribute("text-anchor", "middle");
    big.appendChild(t);
    let i = 0, timer = 0;
    art.addEventListener("click", () => {
      played(); t.textContent = words[i++ % words.length];
      art.classList.remove("is-talking"); void art.offsetWidth; art.classList.add("is-talking");
      clearTimeout(timer); timer = setTimeout(() => art.classList.remove("is-talking"), 1700);
    });
  }

  // Digital : une gerbe de réactions qui retombe avec la gravité
  if (kind === "likes") {
    const shapes = [
      '<svg viewBox="0 0 24 22" width="30"><path d="M12 21 C5 16 1 12 1 7 A5.5 5.5 0 0 1 12 4.5 A5.5 5.5 0 0 1 23 7 C23 12 19 16 12 21 Z" fill="#F4F0EA"/></svg>',
      '<svg viewBox="0 0 24 22" width="26"><path d="M12 21 C5 16 1 12 1 7 A5.5 5.5 0 0 1 12 4.5 A5.5 5.5 0 0 1 23 7 C23 12 19 16 12 21 Z" fill="#E0307E"/></svg>',
      '<svg viewBox="0 0 24 24" width="28"><circle cx="12" cy="12" r="11" fill="#FFC24B"/><path d="M7 12.5 L10.5 16 L17 8.5" fill="none" stroke="#0E0C22" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      '<svg viewBox="0 0 26 24" width="28"><path d="M2 11 H7 V22 H2 Z M9 11 L13 2 C15 2 16 3.5 15.5 6 L14.8 9 H22 C23.5 9 24.5 10.5 24 12 L21.5 20.5 C21 21.5 20 22 19 22 H9 Z" fill="#F4F0EA"/></svg>'
    ];
    const parts = []; let raf = 0, last = 0;
    const step = now => {
      const dt = Math.min(.033, (now - (last || now)) / 1000) || .016; last = now;
      const H = art.clientHeight;
      for (let k = parts.length - 1; k >= 0; k--) {
        const p = parts[k];
        p.vy += 900 * dt; p.vx *= .995; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.life -= dt;
        if (p.y > H - 24 && p.vy > 0) { p.y = H - 24; p.vy *= -.42; p.vx *= .7; p.vr *= .6; }
        p.el.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg) scale(${Math.min(1, p.life * 2)})`;
        if (p.life <= 0) { p.el.remove(); parts.splice(k, 1); }
      }
      raf = parts.length ? requestAnimationFrame(step) : 0;
    };
    art.addEventListener("click", e => {
      played();
      const [x0, , r] = local(e);
      const phone = svg.querySelector(".il-dig__phone").getBoundingClientRect();
      const ox = phone.left - r.left + phone.width / 2, oy = phone.top - r.top + phone.height * .3;
      const n = reduced ? 0 : 16;
      for (let k = 0; k < n; k++) {
        const el = document.createElement("span"); el.className = "ph__fx"; el.innerHTML = shapes[k % shapes.length]; art.appendChild(el);
        const a = -Math.PI / 2 + (Math.random() - .5) * 1.9, sp = 420 + Math.random() * 420;
        parts.push({ el, x: ox - 14, y: oy - 14, vx: Math.cos(a) * sp + (x0 - ox) * .4, vy: Math.sin(a) * sp, r: Math.random() * 40 - 20, vr: (Math.random() - .5) * 400, life: 2.2 + Math.random() * .8 });
      }
      if (!raf) { last = 0; raf = requestAnimationFrame(step); }
    });
  }

  // IA : les étoiles sont attirées par la souris, un clic en fait naître une
  if (kind === "stars") {
    const stars = [...svg.querySelectorAll(".il-star, .il-cursor")].map((inner, i) => {
      const el = document.createElementNS("http://www.w3.org/2000/svg", "g");   // calque qui porte l'attraction, le scintillement reste dessous
      inner.parentNode.insertBefore(el, inner); el.appendChild(inner);
      return { el, x: 0, y: 0, vx: 0, vy: 0, w: [1, .7, 1.3, .5][i] || 1 };
    });
    let tx = null, ty = null, raf = 0, last = 0;
    const toSvg = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 200, (e.clientY - r.top) / r.height * 150]; };
    const step = now => {
      const dt = Math.min(.033, (now - (last || now)) / 1000) || .016; last = now;
      let moving = false;
      for (const s of stars) {
        const b = s.c || (s.c = (() => { const bb = s.el.getBBox(); return [bb.x + bb.width / 2, bb.y + bb.height / 2]; })());
        let gx = 0, gy = 0;
        if (tx !== null) { const dx = tx - b[0], dy = ty - b[1], d = Math.hypot(dx, dy) || 1, pull = Math.min(28, 2400 / (d + 40)) * s.w; gx = dx / d * pull; gy = dy / d * pull; }
        s.vx += (-60 * (s.x - gx) - 9 * s.vx) * dt; s.vy += (-60 * (s.y - gy) - 9 * s.vy) * dt;
        s.x += s.vx * dt; s.y += s.vy * dt;
        s.el.setAttribute("transform", `translate(${s.x.toFixed(2)} ${s.y.toFixed(2)})`);
        if (Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(s.x - gx) + Math.abs(s.y - gy) > .05) moving = true;
      }
      raf = moving ? requestAnimationFrame(step) : 0;
    };
    const go = () => { if (!raf && !reduced) { last = 0; raf = requestAnimationFrame(step); } };
    art.addEventListener("pointermove", e => { [tx, ty] = toSvg(e); go(); });
    art.addEventListener("pointerleave", () => { tx = ty = null; go(); });
    art.addEventListener("click", e => {
      played(); const [x, y] = local(e);
      for (let k = 0; k < 3; k++) {
        const sp = document.createElement("i"); sp.className = "sparkle";
        sp.style.left = x + (k ? (Math.random() - .5) * 60 : 0) + "px"; sp.style.top = y + (k ? (Math.random() - .5) * 60 : 0) + "px";
        sp.style.animationDelay = k * .08 + "s"; if (k) sp.style.transform = "scale(.6)";
        art.appendChild(sp); setTimeout(() => sp.remove(), 1400);
      }
    });
  }
})();

/* ===== Surprises des autres pages ===== */
/* Rendez-vous : l'oiseau sautille d'étape en étape */
(function rdvBird() {
  const bird = document.querySelector(".rdv-bird"), steps = [...document.querySelectorAll(".stepper li")];
  if (!bird || !steps.length) return;
  const host = bird.offsetParent || bird.parentElement;
  let cur = -1;
  const place = hop => {
    let i = steps.findIndex(s => s.classList.contains("is-on")); const done = i < 0;
    if (done) i = steps.length - 1;
    const li = steps[i], h = host.getBoundingClientRect(), r = li.getBoundingClientRect();
    const x = r.left - h.left + (done ? r.width - 50 : 6), y = r.top - h.top - 46;
    if (hop && i !== cur) { bird.classList.toggle("is-flip", i < cur); bird.classList.remove("is-hop"); void bird.offsetWidth; bird.classList.add("is-hop"); }
    bird.style.transform = `translate(${x}px, ${y}px)`;
    bird.classList.toggle("is-happy", done);
    cur = i;
  };
  place(false);
  addEventListener("resize", () => place(false));
  new MutationObserver(() => place(!reduced)).observe(document.querySelector(".stepper"), { subtree: true, attributes: true, attributeFilter: ["class"] });
})();

/* À propos : on tamponne la carte d'identité */
(function stampCard() {
  const card = document.querySelector("[data-stamp]"); if (!card) return;
  const svg = '<svg viewBox="0 0 120 120" aria-hidden="true"><defs><path id="st-c" d="M60 60 m-41 0 a41 41 0 1 1 82 0 a41 41 0 1 1 -82 0"/></defs><circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="60" r="29" fill="none" stroke="currentColor" stroke-width="2.5"/><text font-family="Big Shoulders Display, sans-serif" font-weight="900" font-size="15" fill="currentColor"><textPath href="#st-c" textLength="252" lengthAdjust="spacing">AGENCE OMNÉLYO · RENNES ·</textPath></text><path d="M48 60 l8 8 l16 -18" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const colors = ["var(--magenta)", "var(--violet)", "var(--sun)"]; let n = 0;
  card.addEventListener("click", e => {
    if (e.target.closest("a")) return;
    const r = card.getBoundingClientRect(), st = document.createElement("span");
    st.className = "stamp"; st.innerHTML = svg;
    st.style.left = e.clientX - r.left + "px"; st.style.top = e.clientY - r.top + "px";
    st.style.setProperty("--r", (Math.random() * 40 - 20).toFixed(1) + "deg"); st.style.color = colors[n++ % colors.length];
    card.appendChild(st); setTimeout(() => st.remove(), 4600);
    const all = card.querySelectorAll(".stamp"); if (all.length > 4) all[0].remove();
    card.classList.remove("is-thud"); void card.offsetWidth; card.classList.add("is-thud");
  });
})();

/* Mini-Entreprises : l'affiche punaisée se balance */
$$("[data-pinned]").forEach(fig => {
  const img = fig.querySelector("img");
  const wide = fig.classList.contains("case__cover");      // visuel large : balancement plus discret
  if (img && !reduced) Swing.add({ el: img, rest: wide ? -.6 : -1.4, gain: wide ? .07 : .17, max: wide ? 3 : 6, K: 22, C: 2.4, apply: a => (img.style.transform = `rotate(${a.toFixed(2)}deg)`) });
});

/* La Solidaire de Brest : confettis pour les 10 ans */
(function confetti() {
  const fig = document.querySelector("[data-confetti]"); if (!fig || reduced) return;
  const cols = ["#F4C400", "#FFC24B", "#1B3C9E", "#F4F0EA", "#E0307E"];
  const parts = []; let raf = 0, last = 0;
  const step = now => {
    const dt = Math.min(.033, (now - (last || now)) / 1000) || .016; last = now;
    for (let k = parts.length - 1; k >= 0; k--) {
      const p = parts[k];
      p.vy += 760 * dt; p.vx *= .985; p.vy *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.flip += p.vf * dt; p.life -= dt;
      p.el.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg) scaleY(${Math.cos(p.flip).toFixed(2)})`;
      p.el.style.opacity = Math.min(1, p.life * 1.5);
      if (p.life <= 0 || p.y > innerHeight + 40) { p.el.remove(); parts.splice(k, 1); }
    }
    raf = parts.length ? requestAnimationFrame(step) : 0;
  };
  fig.addEventListener("click", e => {
    for (let k = 0; k < 70; k++) {
      const el = document.createElement("i"); el.className = "confetti";
      const w = 6 + Math.random() * 8;
      el.style.cssText = `width:${w}px;height:${w * (k % 3 ? .45 : 1)}px;background:${cols[k % cols.length]};border-radius:${k % 3 ? 2 : 50}%`;
      document.body.appendChild(el);
      const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, sp = 380 + Math.random() * 520;
      parts.push({ el, x: e.clientX, y: e.clientY, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: Math.random() * 360, vr: (Math.random() - .5) * 720, flip: 0, vf: 4 + Math.random() * 8, life: 2.4 + Math.random() });
    }
    if (!raf) { last = 0; raf = requestAnimationFrame(step); }
  });
})();

/* Projets : les fiches « pourquoi » en carrousel, comme un paquet d'autocollants */
(function deck() {
  $$(".case__block .why").forEach(ol => {
    const items = [...ol.children], n = items.length; if (n < 2) return;
    const car = document.createElement("div"); car.className = "car"; car.setAttribute("role", "region"); car.setAttribute("aria-roledescription", "carrousel"); car.setAttribute("aria-label", "Le pourquoi de chaque élément");
    const deckEl = document.createElement("div"); deckEl.className = "car__deck";
    ol.parentElement.insertBefore(car, ol); deckEl.appendChild(ol); car.appendChild(deckEl);
    const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const nav = document.createElement("div"); nav.className = "car__nav";
    const birdSign = `<svg viewBox="0 0 120 112" aria-hidden="true"><rect x="56" y="58" width="8" height="52" rx="3" fill="#F4F0EA" opacity=".85"/><g class="nb__sign"><rect x="10" y="40" width="100" height="40" rx="9" fill="#FFC24B"/><rect x="10" y="40" width="100" height="40" rx="9" fill="none" stroke="#0E0C22" stroke-width="2.5" opacity=".18"/><circle cx="20" cy="50" r="2.2" fill="#0E0C22" opacity=".35"/><circle cx="100" cy="50" r="2.2" fill="#0E0C22" opacity=".35"/><path d="M36 60 H82 M69 48 L82 60 L69 72" fill="none" stroke="#0E0C22" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(52 -3.5) scale(.56)"><g class="nb__bird"><g><path d="M14 44 L0 36 L4 50 Z" fill="#E0307E"/><path d="M14 46 C14 26 30 14 50 16 C66 17 76 28 76 42 C76 60 60 70 42 68 C30 67 20 60 14 46 Z" fill="#7A6CF0"/><path d="M30 50 C36 62 56 64 66 52 C60 58 40 60 30 50 Z" fill="#F4F0EA"/><g class="nb__wing"><path d="M24 44 C30 34 48 34 54 46 C46 44 34 48 24 44 Z" fill="#E0307E"/></g><g class="nb__head"><g class="nb__eye"><circle cx="62" cy="30" r="3.8" fill="#0E0C22"/><circle cx="63.2" cy="28.8" r="1.2" fill="#fff"/></g><path class="nb__shut" d="M57.5 31 Q62 34.5 66.5 31" fill="none" stroke="#0E0C22" stroke-width="2.4" stroke-linecap="round"/><path d="M74 31 L88 34 L74 38 Z" fill="#FFC24B"/></g></g><path d="M40 68 L38 78 M52 68 L54 78" stroke="#FFC24B" stroke-width="3.4" stroke-linecap="round"/></g></g><g class="nb__z"><text x="102" y="8" font-family="Caveat, cursive" font-weight="700" font-size="20" fill="#F4F0EA">z</text></g></svg>`;
    nav.innerHTML = `<button class="nb prev" type="button" aria-label="Fiche précédente">${birdSign}</button>
      <div class="car__mid"><span class="car__count" aria-live="polite"></span><span class="car__dots">${items.map((_, k) => `<button type="button" aria-label="Fiche ${k + 1}"></button>`).join("")}</span><span class="car__hint" aria-hidden="true">la suite →</span></div>
      <button class="nb next" type="button" aria-label="Fiche suivante">${birdSign}</button>`;
    car.appendChild(nav);
    const prev = nav.querySelector(".nb.prev"), next = nav.querySelector(".nb.next"), count = nav.querySelector(".car__count"), dots = [...nav.querySelectorAll(".car__dots button")];
    let cur = 0;
    const fit = () => { let h = 0; items.forEach(li => { li.style.position = "relative"; h = Math.max(h, li.offsetHeight); li.style.position = ""; }); ol.style.height = h + "px"; deckEl.style.setProperty("--ch", h + "px"); };
    const show = (k, user) => {
      cur = Math.max(0, Math.min(n - 1, k));
      items.forEach((li, i) => {
        li.classList.remove("is-cur", "is-n1", "is-n2", "is-far", "is-gone");
        li.classList.add(i < cur ? "is-gone" : i === cur ? "is-cur" : i === cur + 1 ? "is-n1" : i === cur + 2 ? "is-n2" : "is-far");
        li.toggleAttribute("inert", i !== cur); li.setAttribute("aria-hidden", i !== cur);
      });
      count.textContent = `n°${cur + 1} / ${n}`;
      dots.forEach((d, i) => d.classList.toggle("on", i === cur));
      prev.disabled = cur === 0; next.disabled = cur === n - 1;
      if (user) car.classList.add("is-used");
    };
    const peck = b => { b.classList.remove("is-peck"); void b.offsetWidth; b.classList.add("is-peck"); };
    prev.addEventListener("click", () => { peck(prev); show(cur - 1, true); });
    next.addEventListener("click", () => { peck(next); show(cur + 1, true); });
    dots.forEach((d, i) => d.addEventListener("click", () => show(i, true)));
    car.addEventListener("keydown", e => { if (e.key === "ArrowRight") { show(cur + 1, true); e.preventDefault(); } if (e.key === "ArrowLeft") { show(cur - 1, true); e.preventDefault(); } });
    let x0 = null;
    deckEl.addEventListener("pointerdown", e => { x0 = e.clientX; });
    deckEl.addEventListener("pointerup", e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 45) show(cur + (dx < 0 ? 1 : -1), true); });
    fit(); show(0);
    addEventListener("resize", fit); addEventListener("load", fit);
    if (document.fonts) document.fonts.ready.then(fit);
  });
})();

/* Études de cas : la fiche épinglée bouge au passage de la souris */
$$(".case__tag").forEach(tag => {
  if (!reduced) Swing.add({ el: tag, rest: 2, gain: .06, max: 4, K: 20, C: 2.4, apply: a => (tag.style.rotate = `${a.toFixed(2)}deg`) });
});

/* La Solidaire : l'animation se lance dès qu'on arrive dessus */
$$("[data-film]").forEach(fig => {
  const v = fig.querySelector("video"), btn = fig.querySelector(".film__sound"), lb = btn.querySelector(".film__lb");
  let paused = false;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !paused) v.play().catch(() => {}); else v.pause();
  }, { threshold: .35 }).observe(v);
  v.addEventListener("click", () => { paused = !v.paused; paused ? v.pause() : v.play().catch(() => {}); });
  btn.addEventListener("click", () => {
    v.muted = !v.muted; btn.setAttribute("aria-pressed", String(!v.muted));
    lb.textContent = v.muted ? "Activer le son" : "Couper le son";
    if (!v.muted) { if (v.currentTime > 1) v.currentTime = 0; paused = false; v.play().catch(() => {}); }
  });
});

/* Trois pôles : sur écran tactile, la carte au centre de l'écran reprend ses couleurs */
(function polesLit() {
  if (!matchMedia("(hover: none) and (pointer: coarse)").matches) return;
  const cards = [...document.querySelectorAll(".pole2 > a, .projects .pc")];
  if (!cards.length) return;
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("is-lit", e.isIntersecting)), { rootMargin: "-38% 0px -38% 0px" });
  cards.forEach(c => io.observe(c));
})();

/* Prestations des pôles : la ligne qui passe au milieu de l'écran s'allume, pour suivre sa lecture */
(function ppLit() {
  const rows = [...document.querySelectorAll(".pp__card")];
  if (!rows.length) return;
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("is-on", e.isIntersecting)), { rootMargin: "-42% 0px -42% 0px" });
  rows.forEach(r => io.observe(r));
})();

/* Étude de cas : l'affiche annotée, le repère et son explication s'allument ensemble */
(function annot() {
  const pts = [...document.querySelectorAll(".an__pt")], lis = [...document.querySelectorAll(".an__list li")];
  if (!pts.length) return;
  const hot = k => { pts.forEach(p => p.classList.toggle("is-hot", p.dataset.k === k)); lis.forEach(l => l.classList.toggle("is-hot", l.dataset.k === k)); };
  lis.forEach(l => { l.addEventListener("mouseenter", () => hot(l.dataset.k)); l.addEventListener("focus", () => hot(l.dataset.k)); });
  pts.forEach(p => { p.addEventListener("mouseenter", () => hot(p.dataset.k)); p.addEventListener("click", () => { hot(p.dataset.k); const l = lis.find(x => x.dataset.k === p.dataset.k); if (l && innerWidth < 900) l.scrollIntoView({ behavior: "smooth", block: "center" }); }); });
  document.querySelector(".an").addEventListener("mouseleave", () => hot(null));
})();
