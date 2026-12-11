# Site officiel — Mohamed Vessah · Massangam 2027

Next.js 15 (App Router) + Payload CMS 3 (admin intégré sur `/admin`) + Tailwind v4 + GSAP + Motion + Lenis.
Une seule application à déployer : le site public **et** le panneau d'administration. Site **bilingue FR / EN**.

```
src/
  app/(site)/[locale]/  pages publiques, sous /fr et /en (accueil, parcours, actions-citoyennes, municipales-2027,
                        actualites, mediatheque, documents-officiels, rejoindre, mentions, confidentialité)
  i18n/                 fr.ts / en.ts : tous les textes fixes de l'interface (nav, titres, formulaire…)
  app/(payload)/     admin Payload + API REST (/admin, /api)
  collections/       Articles, Realisations, Media, Albums, Documents, Messages, Users
  globals/           Site (réglages, chiffres, réseaux), Programme (axes du programme)
  components/        Header (pills verre dépoli + menu plein écran GSAP), motion/ (Preloader, PageTransition, SmoothScroll), Reveal/Words, formulaires…
  lib/               data.ts (requêtes cachées), actions.ts (formulaire sécurisé), security.ts, ratelimit.ts
  middleware.ts      garde-fou /admin et /api (brute force, API publique en lecture seule)
public/images/       assets de la designer, convertis en WebP (1,5 Mo au lieu de 20 Mo)
scripts/seed.ts      premier admin + contenu de démarrage (textes de la maquette)
```

## Démarrer en local (Windows, PowerShell, dans le dossier du projet)

```powershell
cd D:\vessah\vessah-site
copy .env.example .env          # puis éditer PAYLOAD_SECRET (longue chaîne aléatoire)
npm install
npm run seed                    # crée vessah.db (SQLite), l'admin et le contenu de démarrage
npm run dev                     # http://localhost:3000  — admin : http://localhost:3000/admin
```

Identifiants de l'admin : `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` du `.env` (changez le mot de passe dès la première connexion, menu « Utilisateurs »).

## Bilingue

- URLs : `/fr/...` (défaut) et `/en/...`. `/` et les anciennes URLs sans préfixe sont réécrites vers `/fr`.
- Textes fixes de l'interface : `src/i18n/fr.ts` et `en.ts`.
- Contenu CMS : les champs texte des articles, réalisations, albums, documents, réglages et programme sont **localisés** ; dans l'admin, le sélecteur « Locale » en haut à droite bascule entre Français et English. Si la version anglaise d'un contenu n'est pas remplie, le site affiche le français (fallback).

## Système de design

- Échelle typographique et espacements définis une fois dans `globals.css` (`--t-display`, `--t-h2`, `--t-h3`, `--t-lead`, `--t-body`, `--t-small`, `--s-section`, `--gutter`) et utilisés partout via `.t-*`, `.section`, `.wrap` : tout se met à l'échelle de 360 px à 1920 px+ (breakpoints sm/md/lg/xl/2xl/3xl).
- Boutons : balayage de fond + flèche (`.btn`), pas de saut.
- Header : fixe, pastilles en verre dépoli, texte blanc au-dessus des sections `data-theme="dark"`.
- Portraits détourés : `cut-ivory.webp` et `cut-thinking.webp` (fond retiré), ancrés au bord droit de l'écran dans les heros.

## Le panneau d'administration

| Rubrique | Ce que l'équipe y fait |
|---|---|
| **Actualités** | Écrire un article (éditeur riche, image de couverture, galerie, sources). Brouillon → Publié. Aperçu en direct. |
| **Réalisations** | Une fiche par action : secteur, village, date, état, bénéficiaires, photos, témoignages (avec case « autorisation signée »), justificatifs. |
| **Médias** | Photos et vidéos (ou ID YouTube). Les tailles web sont générées automatiquement. |
| **Albums** | Regroupent les médias par événement → page Médiathèque. |
| **Documents officiels** | PDF à télécharger, ordre d'affichage, « mise en avant » (bandeau image). |
| **Messages citoyens** | Tout ce qui arrive par le formulaire : type, village, priorité choisie, statut (nouveau → à rappeler → rappelé → traité). |
| **Réglages du site** | Accroche, citation, bandeau jaune, chiffres clés, WhatsApp, réseaux sociaux, mentions légales. |
| **Programme** | Axes du programme (besoin → solution → résultats → conditions). |

Rôles : `admin` (tout, y compris les comptes) et `editeur` (contenu seulement, ne peut rien supprimer).

## Sécurité — ce qui est en place

Le brief du client : « c'est une figure politique, des attaques seront tentées ». Mesures livrées :

**Surface d'attaque réduite**
- Pas de WordPress, pas de plugins tiers, pas de PHP : une application Node compilée, dépendances épinglées (`npm run audit:deps`).
- GraphQL désactivé. API REST publique **en lecture seule** et limitée aux collections publiques (`src/middleware.ts`) ; tout POST/PATCH/DELETE anonyme → 403.
- Réinitialisation de mot de passe par e-mail désactivée (l'admin la fait depuis le tableau de bord), pas d'inscription publique.
- Formulaires : jamais insérés par l'API publique, uniquement par une server action (`src/lib/actions.ts`).

**Contre l'injection / le défacement (« voir des pubs à la place du site »)**
- En-têtes stricts (`next.config.mjs`) : Content-Security-Policy (scripts uniquement depuis le site + Turnstile, images uniquement depuis le site/CDN, `frame-ancestors 'none'`), HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy.
- Contenu riche rendu en React (échappé), jamais en `dangerouslySetInnerHTML`. Les messages citoyens sont stockés en texte brut et affichés échappés.
- Uploads : liste blanche MIME (JPEG/PNG/WebP/AVIF/MP4/WebM/PDF), **SVG refusé**, images ré-encodées par sharp (métadonnées et charges utiles supprimées), tailles max, noms de fichiers assainis.
- Slugs validés par regex `[a-z0-9-]` avant toute requête.

**Contre la force brute et le spam**
- Login : 10 tentatives / 15 min / IP (middleware) + verrouillage du compte 15 min après 5 échecs (Payload). Sessions 4 h, cookies `httpOnly` + `SameSite=Strict` + `Secure`.
- Formulaires : validation zod, honeypot invisible, Cloudflare Turnstile (gratuit), limite 5 messages / 10 min / IP, empreinte IP hachée (pas d'IP en clair : RGPD).
- Option `ADMIN_ALLOWED_IPS` pour n'ouvrir `/admin` qu'au bureau de campagne / VPN.

**À faire côté hébergement (non codable ici)**
1. Mettre le domaine derrière **Cloudflare** (gratuit) : WAF, anti-DDoS, « Bot Fight Mode », et **Cloudflare Access** devant `/admin` (connexion par e-mail à usage unique = second facteur).
2. Sauvegardes automatiques de la base (Supabase/Neon : quotidiennes) et du bucket S3 (versioning activé).
3. Secrets uniquement dans les variables d'environnement de l'hébergeur ; `PAYLOAD_SECRET` ≥ 48 caractères aléatoires.
4. Un compte admin par personne, jamais partagé ; retirer les accès à la fin de la campagne.
5. Le limiteur de débit est en mémoire : sur Vercel (plusieurs instances) le remplacer par Upstash Redis (même interface, `src/lib/ratelimit.ts`).

## Déploiement production

Variables (`.env.example`) :
- `DATABASE_URI=postgres://…` (Supabase ou Neon ; le code bascule automatiquement de SQLite à Postgres)
- `S3_BUCKET`, `S3_REGION`, clés (AWS S3 ou Cloudflare R2 avec `S3_ENDPOINT`), `NEXT_PUBLIC_MEDIA_HOST=https://…` (ajouté à la CSP et à next/image)
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY`
- `NEXT_PUBLIC_SERVER_URL=https://mohamedvessah.org`
- `NOTIFY_EMAIL` + `RESEND_API_KEY` pour être prévenu de chaque message citoyen

Domaines : `mohamedvessah.org` principal ; `.com` et `.cm` → redirection 301 dans Cloudflare (Bulk Redirects).

```powershell
npm run build
npm run start      # ou déploiement Vercel / AWS Amplify (Node 20+)
npm run seed       # une fois, sur la base de production, pour créer le premier admin
```

## Design

- Palette et composition : maquette de la designer (`SITE WEB VESSAH 2027.pdf`) ; tokens dans `src/app/(site)/globals.css`.
- Typographie : **Ogg** (accents italiques, fichiers fournis) + **Plus Jakarta Sans** auto-hébergée en attendant Metropolis. Pour passer à Metropolis : déposer les `.woff2` dans `src/fonts/` et changer `sans` dans `src/app/(site)/layout.tsx`.
- ⚠️ La maquette utilise « Ogg TRIAL » : acheter la licence web Ogg (Sharp Type) avant la mise en ligne.
- Animations : preloader (logo masqué + compteur + ouverture en deux panneaux, une fois par session), transitions de page (voile bleu nuit), défilement Lenis, révélations à l'entrée, titres mot à mot, compteurs, filtres animés, lightbox. Toutes respectent `prefers-reduced-motion`.
- Images : `next/image` (AVIF/WebP, tailles par écran) ; les uploads du CMS reçoivent 4 tailles (thumb, card, wide, og).

## Pages non maquettées, livrées dans la même direction

Parcours (récit en 6 chapitres, portrait épinglé), Actions citoyennes (filtres secteur × village, fiches détaillées), Municipales 2027 (accordéon des axes), Actualités + article, Médiathèque (vidéos + albums + lightbox), Documents, Rejoindre (Espace citoyen), 404, mentions légales, confidentialité.
