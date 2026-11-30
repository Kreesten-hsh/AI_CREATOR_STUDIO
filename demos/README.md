# Démos Produits & Assets Marketing — AI CREATOR Studio

Ce dossier regroupe l'ensemble des applications de démonstration autonomes (`index.html`, sans dépendance ni framework) ainsi que les pipelines de rendu dérivés.

## 1. Applications interactives (`demos/apps/`)

| Produit | Description | Fichier principal | Ressources liées |
|---|---|---|---|
| **SOLDE.** *(fil rouge du cours)* | Planificateur de budget & objectifs (`FCFA` / `€`) avec écran d'accès `.gate` (`SOLDE2026`) | [`demos/apps/solde/index.html`](apps/solde/index.html) | [`VALIDATION.md`](apps/solde/VALIDATION.md) |
| **Mijote** | Recettes express & planification des menus de la semaine | [`demos/apps/mijote/index.html`](apps/mijote/index.html) | [`build-pdf.mjs`](apps/mijote/build-pdf.mjs), [`Mijote-Recettes-Express.pdf`](apps/mijote/Mijote-Recettes-Express.pdf) |
| **Kinetik** | Programme sportif guidé 30 jours sans matériel | [`demos/apps/kinetik/index.html`](apps/kinetik/index.html) | [`build-pdf.mjs`](apps/kinetik/build-pdf.mjs), [`Programme-Sport-Maison-30-Jours.pdf`](apps/kinetik/Programme-Sport-Maison-30-Jours.pdf) |
| **Onda** | Reset productivité & clarté quotidienne sur 21 jours | [`demos/apps/onda/index.html`](apps/onda/index.html) | [`build-pdf.mjs`](apps/onda/build-pdf.mjs), [`Programme-Reset-21-Jours.pdf`](apps/onda/Programme-Reset-21-Jours.pdf) |

## 2. Assets & carrousels marketing dérivés

- [`demos/iphone-assets/`](iphone-assets/render_iphones.mjs) : Génère les 4 captures iPhone Pro haute résolution sur fond 100 % transparent (`png/iphone18-{mijote,kinetik,onda,solde}.png`).
  ```bash
  node demos/iphone-assets/render_iphones.mjs
  ```
- [`demos/tiktok-carousel-v1/`](tiktok-carousel-v1/render_carousel.mjs) : Assemble les 6 slides finales TikTok `9:16` (`1080×1920 px`) dans `png/slide-01-hook.png` à `slide-06-cta.png`, calibrées dans la *safe zone* TikTok Photo Mode (`y = 215..1645 px`, fond `#F2F2F5` sur les Slides 2–6 pour préserver les icônes blanches et éviter tout rognage haut/bas).
  - Assets Slide 1 dans `assets/` : [`slide-01-pov-source.jpg`](tiktok-carousel-v1/assets/slide-01-pov-source.jpg) (portrait source) et [`slide-01-pov-9x16.png`](tiktok-carousel-v1/assets/slide-01-pov-9x16.png) (`1080×1920 px` sans texte pour édition native dans TikTok).
  ```bash
  node demos/tiktok-carousel-v1/render_carousel.mjs
  ```

> **Note concernant la page de vente du cours** : la page de vente Chariow historique ([`public/demos/chariow-sales-page.html`](../public/demos/chariow-sales-page.html)) reste dans `public/demos/` pour le service statique Vite (`/demos/chariow-sales-page.html`) et `npm run generate:sales-page`.

## 3. Labo Interactif (`demos/labo/`)

Hub autonome déployé sur `https://labo-aicreator.netlify.app` (lien de bio TikTok, zéro prix affiché) permettant de tester deux produits interactifs sans inscription :

- [`demos/labo/index.html`](labo/index.html) : page d'accueil mobile-first avec bouton principal `#chariow-cta` vers `https://aicreastudio.mychariow.store/prd_mnk5kr0q` et lien WhatsApp cliquable (`#labo-wa-link`).
- `demos/labo/apps/mijote/` & `demos/labo/apps/solde/` : copies autonomes de **Mijote** et **SOLDE.** avec déverrouillage direct via `?from=labo`, bouton retour `← Labo`, et dégagement mobile (`html.from-labo`) au-dessus du badge `Powered by Netlify`.

## 4. Kit Chariow V2 (`demos/chariow-v2/`)

Pipeline de génération des livrables Chariow mobile-first `@2x` pour la fiche [`prd_mnk5kr0q`](https://aicreastudio.mychariow.store/prd_mnk5kr0q) :

- [`demos/chariow-v2/build_chariow_v2.mjs`](chariow-v2/build_chariow_v2.mjs) : script de build (`--pdf-only` supporté) qui capture `SOLDE.` (`assets/solde-{desktop,mobile}-v2.png`), exporte la couverture [`00-couverture-ai-creator-studio.png`](chariow-v2/00-couverture-ai-creator-studio.png) (`1404×520 px`) et les **7 tranches `@2x`** (`840 px` de large, `01-hero-et-plateforme.png` à `07-tarif-support-conclusion.png`), compile [`Guide-Acces-AI-CREATOR-Studio.pdf`](chariow-v2/Guide-Acces-AI-CREATOR-Studio.pdf) (**10 pages A4** : Page 1 d'aperçu public et Page 10 privée isolée), et génère [`bloc-natif-a-coller.txt`](chariow-v2/bloc-natif-a-coller.txt) + [`bloc-natif-whatsapp-a-coller.txt`](chariow-v2/bloc-natif-whatsapp-a-coller.txt).
  ```bash
  node demos/chariow-v2/build_chariow_v2.mjs
  ```

