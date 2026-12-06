/* OMNÉLYO — Worker Cloudflare
   Sert le site statique et enregistre les demandes de rendez-vous
   dans la base Notion « Rendez-vous Omnélyo ».
   Le jeton Notion n'est jamais dans le code : secret NOTION_TOKEN. */

const SUJETS = ["Communication", "Digital", "Intelligence artificielle", "Projet global ou à définir"];
const FORMATS = ["Visioconférence", "Téléphone"];
const ORIGINES = [
  "https://omnelyo.com",
  "https://www.omnelyo.com",
  "https://omn-lyo.jeumediaschool.workers.dev"
];
const MAX = { nom: 120, entreprise: 120, email: 160, telephone: 40, message: 4000 };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/rendez-vous") return rendezVous(request, env);

    const reponse = await env.ASSETS.fetch(request);
    if (reponse.status === 404) {
      const page = await env.ASSETS.fetch(new Request(new URL("/404.html", url).toString()));
      if (page.ok) return new Response(page.body, { status: 404, headers: page.headers });
    }
    return reponse;
  }
};

const json = (donnees, status = 200) =>
  new Response(JSON.stringify(donnees), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });

const texte = (valeur, max) => (typeof valeur === "string" ? valeur.trim().slice(0, max) : "");

async function rendezVous(request, env) {
  if (request.method !== "POST") return json({ ok: false, erreur: "methode" }, 405);

  const origine = request.headers.get("Origin");
  if (origine && !ORIGINES.includes(origine)) return json({ ok: false, erreur: "origine" }, 403);

  if (!env.NOTION_TOKEN) {
    console.log("NOTION_TOKEN absent : ajoutez le secret dans les paramètres du Worker.");
    return json({ ok: false, erreur: "configuration" }, 500);
  }

  let corps;
  try { corps = await request.json(); } catch { return json({ ok: false, erreur: "json" }, 400); }

  const nom = texte(corps.nom, MAX.nom);
  const email = texte(corps.email, MAX.email);
  const entreprise = texte(corps.entreprise, MAX.entreprise);
  const telephone = texte(corps.telephone, MAX.telephone);
  const message = texte(corps.message, MAX.message);
  const sujet = SUJETS.includes(corps.sujet) ? corps.sujet : null;
  const format = FORMATS.includes(corps.format) ? corps.format : null;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(corps.date || "") ? corps.date : null;
  const heure = /^\d{2}:\d{2}$/.test(corps.heure || "") ? corps.heure : null;

  if (!nom || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !sujet || !format || !date || !heure) {
    return json({ ok: false, erreur: "champs" }, 400);
  }

  const proprietes = {
    "Nom": { title: [{ text: { content: nom } }] },
    "E-mail": { email },
    "Sujet": { select: { name: sujet } },
    "Format": { select: { name: format } },
    "Statut": { select: { name: "À confirmer" } },
    "Rendez-vous": { date: { start: isoParis(date, heure) } }
  };
  if (entreprise) proprietes["Entreprise"] = { rich_text: [{ text: { content: entreprise } }] };
  if (telephone) proprietes["Téléphone"] = { phone_number: telephone };
  if (message) proprietes["Message"] = { rich_text: [{ text: { content: message } }] };

  // API Notion récente (data sources), repli sur l'ancienne si la version est refusée.
  let resultat = await creerPage(env, proprietes, "2025-09-03", {
    type: "data_source_id",
    data_source_id: env.NOTION_DATA_SOURCE_ID
  });
  if (!resultat.ok) {
    resultat = await creerPage(env, proprietes, "2022-06-28", { database_id: env.NOTION_DB_ID });
  }
  if (!resultat.ok) {
    console.log("Notion a refusé la demande :", resultat.status, resultat.detail);
    return json({ ok: false, erreur: "notion" }, 502);
  }
  await prevenir(env, resultat.id, `nouvelle demande de rendez-vous : ${nom}, le ${date.split("-").reverse().join("/")} à ${heure.replace(":", " h ")} (${format}). Contact : ${email}${telephone ? " · " + telephone : ""}`);
  return json({ ok: true });
}

/* Notification : un commentaire qui mentionne Hugo sur la fiche fait sonner Notion
   (téléphone, ordinateur, e-mail). Un échec ici n'empêche pas l'enregistrement. */
const HUGO = "368d872b-594c-81ce-a9d0-0002b5cfe092";
async function prevenir(env, pageId, texteNotif) {
  if (!pageId) return;
  try {
    const r = await fetch("https://api.notion.com/v1/comments", {
      method: "POST",
      headers: { authorization: `Bearer ${env.NOTION_TOKEN}`, "notion-version": "2022-06-28", "content-type": "application/json" },
      body: JSON.stringify({ parent: { page_id: pageId }, rich_text: [
        { type: "mention", mention: { user: { id: env.NOTION_USER_ID || HUGO } } },
        { type: "text", text: { content: " " + texteNotif } }
      ] })
    });
    if (!r.ok) console.log("Commentaire Notion refusé :", r.status, (await r.text()).slice(0, 300));
  } catch (erreur) { console.log("Commentaire Notion impossible :", String(erreur)); }
}

async function creerPage(env, properties, version, parent) {
  try {
    const reponse = await fetch("https://api.notion.com/v1/pages", {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.NOTION_TOKEN}`,
        "notion-version": version,
        "content-type": "application/json"
      },
      body: JSON.stringify({ parent, properties })
    });
    if (reponse.ok) { const page = await reponse.json().catch(() => ({})); return { ok: true, id: page.id }; }
    return { ok: false, status: reponse.status, detail: (await reponse.text()).slice(0, 400) };
  } catch (erreur) {
    return { ok: false, status: 0, detail: String(erreur) };
  }
}

/* Horodatage ISO 8601 à l'heure de Paris, heure d'été comprise. */
function isoParis(date, heure) {
  const brut = new Date(`${date}T${heure}:00Z`);
  let decalage = decalageParis(brut);
  decalage = decalageParis(new Date(brut.getTime() - decalage * 60000));
  const signe = decalage >= 0 ? "+" : "-";
  const absolu = Math.abs(decalage);
  const hh = String(Math.floor(absolu / 60)).padStart(2, "0");
  const mm = String(absolu % 60).padStart(2, "0");
  return `${date}T${heure}:00${signe}${hh}:${mm}`;
}

function decalageParis(instant) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Paris", hour12: false,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit"
  }).formatToParts(instant).reduce((acc, p) => (acc[p.type] = p.value, acc), {});
  const local = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour % 24, +parts.minute, +parts.second);
  return Math.round((local - instant.getTime()) / 60000);
}
