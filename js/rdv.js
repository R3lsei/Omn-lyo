/* OMNÉLYO — prise de rendez-vous
   À PERSONNALISER : adresse, envoi du formulaire, créneaux et durée sont dans CONFIG. */
(function () {
const CONFIG = {
  email: "hugo.seiler23@gmail.com",   // adresse affichée sur le site et utilisée en secours
  // Les demandes sont envoyées par FormSubmit (formsubmit.co) vers cette boîte.
  // Après activation, FormSubmit fournit un identifiant aléatoire : remplacez
  // l'adresse e-mail ci-dessous par cet identifiant pour la masquer dans le code.
  formEndpoint: "https://formsubmit.co/ajax/hugo.seiler23@gmail.com",
  // Enregistrement dans la base Notion « Rendez-vous Omnélyo » (Worker Cloudflare).
  apiEndpoint: "/api/rendez-vous",
  slots: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00"],
  daysAhead: 15,                       // nombre de jours ouvrés proposés
  duration: "30 minutes"
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Valeurs de configuration dans la page ---------- */
$$("[data-cfg='email']").forEach(el => {
  el.textContent = CONFIG.email;
  if (el.tagName === "A") el.href = "mailto:" + CONFIG.email;
});
$$("[data-cfg='duration']").forEach(el => (el.textContent = CONFIG.duration));
$$("[data-year]").forEach(el => (el.textContent = new Date().getFullYear()));

/* ---------- Prise de rendez-vous ---------- */
(function booking() {
  const form = $("#rdv-form");
  if (!form) return;
  const steps = $$(".bstep", form), stepper = $$(".stepper li");
  const error = $("#rdv-error"), daysEl = $("#rdv-days"), slotsEl = $("#rdv-slots");
  const state = { step: 0, day: null, slot: null, dayIso: null, slotTime: null };
  const fmtLong = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const fmtDay = new Intl.DateTimeFormat("fr-FR", { weekday: "short" });
  const fmtMonth = new Intl.DateTimeFormat("fr-FR", { month: "short" });

  // Jours ouvrés à venir (à partir de demain)
  const d = new Date(); d.setHours(0, 0, 0, 0);
  let made = 0;
  while (made < CONFIG.daysAhead) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    const b = document.createElement("button");
    b.type = "button"; b.className = "day"; b.setAttribute("aria-pressed", "false");
    b.dataset.label = fmtLong.format(d);
    b.dataset.iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    b.innerHTML = `<small>${fmtDay.format(d).replace(".", "")}</small><b>${d.getDate()}</b><small>${fmtMonth.format(d).replace(".", "")}</small>`;
    daysEl.appendChild(b); made++;
  }
  CONFIG.slots.forEach(s => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "slot"; b.setAttribute("aria-pressed", "false");
    b.textContent = s.replace(":", " h "); b.dataset.label = s.replace(":", " h "); b.dataset.time = s;
    slotsEl.appendChild(b);
  });
  function pick(container, key, brutKey, attr) {
    container.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      $$("button", container).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      state[key] = b.dataset.label; state[brutKey] = b.dataset[attr] || null; recap(); error.textContent = "";
    });
  }
  pick(daysEl, "day", "dayIso", "iso"); pick(slotsEl, "slot", "slotTime", "time");

  const val = name => (new FormData(form).get(name) || "").toString().trim();
  function recap() {
    $("#recap-besoin").textContent = val("besoin") || "À choisir";
    $("#recap-format").textContent = val("format") || "À choisir";
    $("#recap-date").textContent = state.day ? `${state.day}${state.slot ? " à " + state.slot : ""}` : "À choisir";
  }
  form.addEventListener("change", recap);

  function show(i) {
    state.step = i;
    steps.forEach((s, k) => s.classList.toggle("is-current", k === i));
    stepper.forEach((s, k) => { s.classList.toggle("is-on", k === i); s.classList.toggle("is-done", k < i); });
    error.textContent = "";
    const top = form.getBoundingClientRect().top + scrollY - 110;
    if (scrollY > top) window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }
  function check(i) {
    if (i === 0 && !val("besoin")) return "Choisissez le sujet du rendez-vous pour continuer.";
    if (i === 0 && !val("format")) return "Choisissez visio ou téléphone pour continuer.";
    if (i === 1 && !state.day) return "Choisissez une date.";
    if (i === 1 && !state.slot) return "Choisissez un horaire.";
    if (i === 2) {
      if (!val("nom")) return "Indiquez votre nom.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val("email"))) return "Indiquez une adresse e-mail valide, par exemple prenom@entreprise.fr.";
      if (!$("#rdv-consent").checked) return "Cochez la case de consentement pour envoyer votre demande.";
    }
    return "";
  }
  form.addEventListener("click", e => {
    const next = e.target.closest("[data-next]"), prev = e.target.closest("[data-prev]");
    if (next) { const msg = check(state.step); if (msg) { error.textContent = msg; return; } show(state.step + 1); }
    if (prev) show(state.step - 1);
  });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const msg = check(2); if (msg) { error.textContent = msg; return; }
    const lines = [
      "Demande de rendez-vous — OMNÉLYO",
      "",
      "Sujet : " + val("besoin"),
      "Format : " + val("format"),
      "Créneau souhaité : " + state.day + " à " + state.slot,
      "",
      "Nom : " + val("nom"),
      "Entreprise : " + (val("entreprise") || "non précisée"),
      "E-mail : " + val("email"),
      "Téléphone : " + (val("telephone") || "non précisé"),
      "",
      "Projet : " + (val("message") || "à préciser lors de l'échange")
    ];
    const text = lines.join("\n");
    const btn = form.querySelector("button[type=submit]"); btn.disabled = true; btn.style.opacity = ".6";

    const envoiMail = async () => {
      if (!CONFIG.formEndpoint) return false;
      try {
        const r = await fetch(CONFIG.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({
          _subject: "Demande de rendez-vous — " + val("nom"), _template: "table", _captcha: "false", _replyto: val("email"),
          Sujet: val("besoin"), Format: val("format"), "Créneau souhaité": state.day + " à " + state.slot,
          Nom: val("nom"), Entreprise: val("entreprise") || "non précisée", email: val("email"),
          "Téléphone": val("telephone") || "non précisé", Projet: val("message") || "à préciser lors de l'échange"
        }) });
        const data = await r.json().catch(() => ({}));
        return r.ok && String(data.success) === "true";
      } catch (_) { return false; }
    };

    const envoiNotion = async () => {
      if (!CONFIG.apiEndpoint || !state.dayIso || !state.slotTime) return false;
      try {
        const r = await fetch(CONFIG.apiEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
          nom: val("nom"), email: val("email"), entreprise: val("entreprise"), telephone: val("telephone"),
          message: val("message"), sujet: val("besoin"), format: val("format"),
          date: state.dayIso, heure: state.slotTime
        }) });
        const data = await r.json().catch(() => ({}));
        return r.ok && data.ok === true;
      } catch (_) { return false; }
    };

    const [parMail, parNotion] = await Promise.all([envoiMail(), envoiNotion()]);
    const sent = parMail || parNotion;
    btn.disabled = false; btn.style.opacity = "";
    $("#done-title").textContent = sent ? "Votre demande est envoyée." : "Votre demande est prête.";
    $("#done-text").textContent = sent
      ? "Je l'ai bien reçue. Le créneau vous sera confirmé par e-mail."
      : "L'envoi automatique n'a pas abouti. Envoyez-la depuis votre messagerie, ou copiez-la et écrivez-moi à l'adresse ci-dessous.";
    $("#done-body").textContent = text;
    $("#done-mail").href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Demande de rendez-vous — " + val("nom"))}&body=${encodeURIComponent(text)}`;
    // Demande bien reçue : écrire par e-mail reste possible, mais facultatif
    $("#done-mail").textContent = sent ? "M'écrire aussi par e-mail (facultatif)" : "Ouvrir dans ma messagerie";
    $("#done-mail").classList.toggle("btn--ghost", sent);
    $("#done-copy").hidden = sent;
    stepper.forEach(s => { s.classList.remove("is-on"); s.classList.add("is-done"); });
    steps.forEach(s => s.classList.remove("is-current"));
    $("#rdv-done").classList.add("is-current");
  });

  $("#done-copy").addEventListener("click", async e => {
    try { await navigator.clipboard.writeText($("#done-body").textContent); e.currentTarget.firstChild.textContent = "Demande copiée "; }
    catch (_) { e.currentTarget.firstChild.textContent = "Copie impossible, sélectionnez le texte "; }
  });
  recap();
})();
})();
