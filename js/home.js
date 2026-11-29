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
  const cl = v => Math.max(0, Math.min(1, v));
  const smooth = q => q * q * (3 - 2 * q);
  let base = null, cur = 0, last = 0, visible = true, raf = 0;
  const target = () => cl(-hero.getBoundingClientRect().top / (hero.offsetHeight - innerHeight));
  const measure = () => {
    zoom.style.transform = "none";
    const z = zoom.getBoundingClientRect(), st = stage.getBoundingClientRect();
    base = { hx: z.left - st.left + z.width * .0633, hy: z.top - st.top + z.height * .586, cx: st.width / 2, cy: st.height / 2, r: z.width * .036, d: Math.hypot(st.width, st.height) / 2 };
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

/* 2. Étiquettes de prestations accrochées au fil */
if (!reduced) $$(".pole2__tags li").forEach((li, i) => Swing.add({ el: li, rest: [-2, 1.5, -1, 2.5, -1.5, 1][i % 6], gain: 1.5, max: 30, K: 26, C: 2.6, apply: a => (li.style.transform = `rotate(${a.toFixed(2)}deg)`) }));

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
