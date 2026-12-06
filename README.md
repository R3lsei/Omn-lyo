# Agence Omnélyo — site officiel

Code source du site **[omnelyo.com](https://omnelyo.com/)**, le site d'**Agence Omnélyo**, agence de communication, digital et intelligence artificielle basée à Rennes (Bretagne), fondée par Hugo Seiler.

- [Communication](https://omnelyo.com/communication/) · [Digital](https://omnelyo.com/digital/) · [Intelligence artificielle](https://omnelyo.com/intelligence-artificielle/)
- [À propos](https://omnelyo.com/a-propos/) · [Prendre rendez-vous](https://omnelyo.com/rendez-vous/)

## Notes techniques

Site statique (HTML, CSS, JavaScript, sans dépendance), en ligne sur https://omnelyo.com/.

Il est servi par un Worker Cloudflare (`omn-lyo`), déployé automatiquement à chaque push sur `main` :

- `wrangler.jsonc` : configuration du Worker et des fichiers statiques (`.assetsignore` liste ce qui n'est pas publié).
- `src/index.js` : sert les pages du site et expose `POST /api/rendez-vous`, qui enregistre chaque demande dans la base Notion « Rendez-vous Omnélyo » (statut « À confirmer », horaire à l'heure de Paris).
- Le jeton Notion n'est pas dans le dépôt : c'est le secret `NOTION_TOKEN`, à créer dans Cloudflare (Worker `omn-lyo` > Paramètres > Variables d'exécution et secrets). L'intégration Notion doit aussi être connectée à la base. Sans ce secret, le formulaire bascule sur l'envoi par e-mail.

## Pages

- `/` accueil
- `/communication/`, `/digital/`, `/intelligence-artificielle/` : les trois pôles
- `/rendez-vous/` : prise de rendez-vous
- `/mentions-legales/`, `/cgu/`, `/cgv/`, `/confidentialite/`, `/cookies/`
- `404.html`, `sitemap.xml`, `robots.txt`, `vercel.json`

L'en-tête et le pied de page sont répétés dans chaque page : une modification du menu ou du pied de page doit être reportée partout.

Styles : `css/home.css` (commun à toutes les pages), `css/pages.css` (pôles, pages légales, 404), `css/rdv.css` (rendez-vous), `css/art.css` (visuels animés), `css/mask.css` (lettres du haut de l'accueil).

## À personnaliser

- `js/rdv.js`, bloc `CONFIG` : adresse de contact, créneaux, durée du rendez-vous, adresse d'envoi du formulaire.
- Pages légales : champs surlignés en jaune (statut, SIRET, adresse, hébergeur, TVA, médiateur).

## Référencement

Chaque page a son titre, sa description, son adresse canonique et ses données structurées (schema.org). Après une mise en ligne : déclarer `https://omnelyo.com/sitemap.xml` dans Google Search Console.
