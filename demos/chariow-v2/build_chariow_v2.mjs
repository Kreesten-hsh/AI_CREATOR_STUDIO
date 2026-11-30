#!/usr/bin/env node
/**
 * demos/chariow-v2/build_chariow_v2.mjs
 * Génère tous les livrables Chariow HD (mobile-first @2x) dans demos/chariow-v2/ sans toucher à public/ :
 *  - Captures fraîches de SOLDE. corrigé (desktop + mobile) dans demos/chariow-v2/assets/
 *  - 00-couverture-ai-creator-studio.png (1404 x 520 px @2x, PNG sans perte optimisé)
 *  - 7 visuels PNG sans perte @2x (840 px de large sur canvas mobile-first 420 px) :
 *      01-hero-et-plateforme.png .. 07-tarif-support-conclusion.png
 *  - bloc-natif-a-coller.txt (bloc texte natif Chariow avec liens cliquables Mijote & SOLDE.)
 *  - bloc-natif-whatsapp-a-coller.txt (lien WhatsApp cliquable à coller sous la Tranche 07)
 *  - Guide-Acces-AI-CREATOR-Studio.pdf (exactement 10 pages A4, Page 10 privée isolée)
 *  - Supprime les anciens fichiers obsolètes (slice-*.jpg, chariow-banner-v2.png) pour éviter toute erreur d'upload.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Constante centralisée injectée automatiquement dans le PDF (Page 3) et bloc-natif-a-coller.txt
export const LABO_URL = process.env.LABO_URL || 'https://labo-aicreator.netlify.app';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');
const OUT_DIR = __dirname;
const ASSETS_DIR = path.join(OUT_DIR, 'assets');
const VERIFY_DIR = '/tmp/chariow-v2-verify';

const CHROME = path.join(
  ROOT,
  'video-studio/node_modules/.remotion/chrome-headless-shell/linux64/chrome-headless-shell-linux64/chrome-headless-shell'
);

const BANNER_FILENAME = '00-couverture-ai-creator-studio.png';

const SLICES = [
  '01-hero-et-plateforme',
  '02-methode-3-jours',
  '03-demos-mijote-solde',
  '04-contenu-inclus',
  '05-avant-apres-solde',
  '06-pour-qui-et-faq',
  '07-tarif-support-conclusion',
];

const OBSOLETE_FILES = [
  'chariow-banner-v2.png',
  'slice-01-hero-plateforme.jpg',
  'slice-02-methode-programme.jpg',
  'slice-03-vitrine-2-demos.jpg',
  'slice-04-contenu-et-avant-apres.jpg',
  'slice-05-pour-qui-et-faq.jpg',
  'slice-06-offre-et-garantie.jpg',
];

const FORBIDDEN_PATTERNS = [
  { re: /claude(?:\.ai)?\s+gratuit/i, label: 'Claude gratuit' },
  { re: /—/, label: 'tiret cadratin (—)' },
  { re: /10\s*millions/i, label: '10 millions' },
  { re: /3\s*à\s*5\s*fois/i, label: '3 à 5 fois plus cher' },
  { re: /7\s*500\s*fcfa/i, label: '7 500 FCFA' },
  { re: /novitckii/i, label: 'novitckii.com' },
  { re: /merde\s+g[eé]n[eé]r[eé]e/i, label: 'merde générée par l IA' },
  { re: /\.gate\b/i, label: 'terme technique .gate' },
  { re: /\b(?:eddy|kreesten|agboton)\b/i, label: 'nom personnel' },
  { re: /dossier\s+t[eé]l[eé]chargements/i, label: 'cliché dossier Téléchargements' },
  { re: /pas\s+40\s+pages/i, label: 'cliché pas 40 pages' },
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
};

async function loadPlaywright() {
  for (const pkg of ['playwright', 'playwright-core']) {
    try {
      return await import(pkg);
    } catch {
      // continue
    }
  }
  const npxDir = path.join(os.homedir(), '.npm', '_npx');
  if (fs.existsSync(npxDir)) {
    for (const entry of fs.readdirSync(npxDir)) {
      const candidate = path.join(npxDir, entry, 'node_modules', 'playwright-core', 'index.mjs');
      if (fs.existsSync(candidate)) {
        return import(pathToFileURL(candidate).href);
      }
    }
  }
  throw new Error('playwright-core introuvable');
}

function buildBannerHtml() {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <title>AI CREATOR Studio · Couverture Chariow HD</title>
  <style>
    @font-face {
      font-family: 'Instrument Serif';
      font-style: normal;
      font-weight: 400;
      font-display: block;
      src: url('/public/fonts/InstrumentSerif-Regular.ttf') format('truetype');
    }
    @font-face {
      font-family: 'Instrument Serif';
      font-style: italic;
      font-weight: 400;
      font-display: block;
      src: url('/public/fonts/InstrumentSerif-Italic.ttf') format('truetype');
    }
    @font-face {
      font-family: 'Plus Jakarta Sans';
      font-style: normal;
      font-weight: 400 800;
      font-display: block;
      src: url('/public/fonts/PlusJakartaSans-latin-ext.woff2') format('woff2');
      unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF;
    }
    @font-face {
      font-family: 'Plus Jakarta Sans';
      font-style: normal;
      font-weight: 400 800;
      font-display: block;
      src: url('/public/fonts/PlusJakartaSans-latin.woff2') format('woff2');
      unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122;
    }
    @font-face {
      font-family: 'JetBrains Mono';
      font-style: normal;
      font-weight: 700;
      font-display: block;
      src: url('/public/fonts/JetBrainsMono-Bold.ttf') format('truetype');
    }

    :root {
      --red: #B63131;
      --cream: #FAF6F0;
      --pale-pink: #F7E0E2;
      --ink: #171313;
      --font-serif: 'Instrument Serif', Georgia, serif;
      --font-sans: 'Plus Jakarta Sans', system-ui, sans-serif;
      --font-mono: 'JetBrains Mono', monospace;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--cream);
      color: var(--ink);
      font-family: var(--font-sans);
      -webkit-font-smoothing: antialiased;
      text-rendering: geometricPrecision;
    }

    .banner-canvas {
      width: 702px;
      height: 260px;
      display: grid;
      grid-template-columns: 1.12fr 0.88fr;
      overflow: hidden;
      background: var(--cream);
    }

    .banner-left {
      background: var(--red);
      color: var(--cream);
      padding: 22px 26px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border-right: 1.5px solid var(--ink);
    }

    .banner-eyebrow {
      font-family: var(--font-mono);
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--pale-pink);
    }

    .banner-title {
      font-family: var(--font-serif);
      font-weight: 400;
      font-size: 44px;
      line-height: 1.0;
      color: var(--cream);
    }

    .banner-title em {
      font-style: italic;
      color: var(--pale-pink);
    }

    .banner-sub-wrap {
      border-top: 1px solid rgba(250, 246, 240, 0.36);
      padding-top: 10px;
    }

    .banner-sub {
      font-size: 14.5px;
      font-weight: 500;
      line-height: 1.36;
      color: rgba(250, 246, 240, 0.97);
    }

    .banner-right {
      background: var(--cream);
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 10px 8px;
    }

    .banner-stage {
      position: relative;
      width: 292px;
      height: 234px;
    }

    .banner-macbook {
      position: absolute;
      left: 2px;
      top: 38px;
      z-index: 2;
      width: 398px;
      transform: scale(0.54);
      transform-origin: top left;
    }

    .macbook-lid {
      background: #1B1717;
      border-radius: 13px 13px 3px 3px;
      padding: 8px 8px 6px;
      border: 1.5px solid var(--ink);
      position: relative;
    }

    .macbook-notch {
      position: absolute;
      top: 8px;
      left: 50%;
      transform: translateX(-50%);
      width: 46px;
      height: 7px;
      background: #1B1717;
      border-radius: 0 0 5px 5px;
      z-index: 5;
    }

    .macbook-screen {
      background: var(--cream);
      border-radius: 6px;
      overflow: hidden;
      border: 1px solid #312B2B;
    }

    .macbook-screen img {
      display: block;
      width: 100%;
      height: auto;
    }

    .macbook-base {
      width: 422px;
      margin-left: -12px;
      height: 11px;
      background: #CFC8C0;
      border-radius: 0 0 8px 8px;
      border: 1px solid var(--ink);
      border-top: 1px solid #8E867E;
    }

    .macbook-thumb {
      width: 66px;
      height: 4px;
      background: #9B938B;
      border-radius: 0 0 4px 4px;
      margin: 0 auto;
    }

    .banner-iphone-img {
      display: block;
      width: 88px;
      height: auto;
      position: absolute;
      right: 2px;
      bottom: 8px;
      z-index: 4;
      border-radius: 14px;
      box-shadow: -6px 8px 18px rgba(23, 19, 19, 0.22);
    }
  </style>
</head>
<body>
  <main id="banner-canvas" class="banner-canvas">
    <section class="banner-left">
      <div class="banner-eyebrow">AI CREATOR STUDIO</div>
      <h1 class="banner-title">Mini-Cours <em>Interactif</em> Claude</h1>
      <div class="banner-sub-wrap">
        <p class="banner-sub">
          Transforme ton expertise ou un guide en produit digital interactif avec Claude (même sans abonnement), sans savoir coder.
        </p>
      </div>
    </section>
    <section class="banner-right">
      <div class="banner-stage">
        <div class="banner-macbook">
          <div class="macbook-lid">
            <div class="macbook-notch"></div>
            <div class="macbook-screen">
              <img src="/public/demos/assets/platform-home-real.png" alt="Plateforme AI CREATOR Studio" />
            </div>
          </div>
          <div class="macbook-base"><div class="macbook-thumb"></div></div>
        </div>
        <img class="banner-iphone-img" src="/public/demos/assets/iphone-studio-lesson.png" alt="Aperçu mobile Leçon 01" />
      </div>
    </section>
  </main>
</body>
</html>`;
}

function checkForbiddenText(label, rawText) {
  const visible = rawText
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  for (const { re, label: ruleName } of FORBIDDEN_PATTERNS) {
    const match = visible.match(re);
    if (match) {
      throw new Error(`Contenu interdit détecté dans ${label} (${ruleName}) : "${match[0]}"`);
    }
  }
}

function startStaticServer(guideHtmlResolved) {
  const virtualRoutes = new Map([
    ['/__chariow-banner-v3.html', buildBannerHtml()],
    ['/__guide-acces-v2.html', guideHtmlResolved],
  ]);

  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    const urlPath = decodeURIComponent(reqUrl.pathname);

    if (virtualRoutes.has(urlPath)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(virtualRoutes.get(urlPath));
      return;
    }

    const rel = urlPath.replace(/^\/+/, '');
    const filePath = path.resolve(ROOT, rel);
    if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

function optimizeLosslessPng(srcPngPath, outPngPath) {
  const pyScript = `
import sys
from pathlib import Path
from PIL import Image

src_path, out_path = Path(sys.argv[1]), Path(sys.argv[2])
im = Image.open(src_path).convert('RGB')
im.save(out_path, format='PNG', optimize=True, compress_level=9)
print(f"{im.width}x{im.height} mode={im.mode} size={out_path.stat().st_size}")
`;
  return execFileSync('python3', ['-c', pyScript, srcPngPath, outPngPath], {
    encoding: 'utf-8',
  }).trim();
}

function countPdfPages(pdfBuffer) {
  const ascii = pdfBuffer.toString('latin1');
  if (!ascii.startsWith('%PDF-')) throw new Error('En-tête PDF invalide');
  const matches = Array.from(ascii.matchAll(/\/Type\s*\/Pages\b[\s\S]{0,140}?\/Count\s+(\d+)/g));
  if (matches.length > 0) return Math.max(...matches.map((m) => Number.parseInt(m[1], 10)));
  return (ascii.match(/\/Type\s*\/Page\b(?!s)/g) || []).length;
}

async function captureFreshSoldeAssets(browser, port) {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  const configs = [
    { name: 'solde-desktop-v2.png', width: 1280, height: 880, scale: 2 },
    { name: 'solde-mobile-v2.png', width: 375, height: 812, scale: 2 },
  ];
  for (const cfg of configs) {
    const ctx = await browser.newContext({
      viewport: { width: cfg.width, height: cfg.height },
      deviceScaleFactor: cfg.scale,
      locale: 'fr-FR',
    });
    const page = await ctx.newPage();
    await page.route('**/*', (route) => {
      const u = route.request().url();
      if (u.startsWith(`http://127.0.0.1:${port}`) || u.startsWith('data:')) return route.continue();
      return route.abort();
    });
    await page.goto(`http://127.0.0.1:${port}/demos/labo/apps/solde/index.html?from=labo`, {
      waitUntil: 'load',
    });
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({
      content: '.labo-back-wrap { display: none !important; } .mobile-dock { bottom: 12px !important; }',
    });
    await page.waitForTimeout(250);
    const outPath = path.join(ASSETS_DIR, cfg.name);
    await page.screenshot({ path: outPath, type: 'png', animations: 'disabled' });
    await ctx.close();
  }
}

const PDF_ONLY = process.argv.includes('--pdf-only');
const EXPECTED_PDF_PAGES = 10;

async function main() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  fs.mkdirSync(VERIFY_DIR, { recursive: true });

  const salesHtmlPath = path.join(OUT_DIR, 'sales-page-v2.html');
  const guideHtmlPath = path.join(OUT_DIR, 'guide-acces-v2.html');

  const salesHtmlRaw = fs.readFileSync(salesHtmlPath, 'utf-8');
  const guideHtmlRaw = fs.readFileSync(guideHtmlPath, 'utf-8').replaceAll('__LABO_URL__', LABO_URL);
  const bannerHtmlRaw = buildBannerHtml();

  // Contrôle lexical strict avant rendu
  checkForbiddenText('sales-page-v2.html', salesHtmlRaw);
  checkForbiddenText('guide-acces-v2.html', guideHtmlRaw);
  checkForbiddenText(BANNER_FILENAME, bannerHtmlRaw);

  const blocNatif = [
    'Teste les 2 produits interactifs en direct sur ton téléphone (sans inscription) :',
    '',
    `🍽️ Tester Mijote (Cuisine) : ${LABO_URL}/apps/mijote/index.html?from=labo`,
    `💚 Tester SOLDE. (Budget · inclus dans le cours) : ${LABO_URL}/apps/solde/index.html?from=labo`,
    '',
    `👉 Accéder au Labo complet : ${LABO_URL}`,
    '',
  ].join('\n');
  const blocNatifWhatsapp = [
    '💬 Une question avant de démarrer ? Écris-nous directement sur WhatsApp :',
    'https://wa.me/2290161905259?text=Bonjour%2C%20j%27ai%20une%20question%20sur%20AI%20CREATOR%20Studio',
    '',
  ].join('\n');
  checkForbiddenText('bloc-natif-a-coller.txt', blocNatif);
  checkForbiddenText('bloc-natif-whatsapp-a-coller.txt', blocNatifWhatsapp);
  if (!PDF_ONLY) {
    fs.writeFileSync(path.join(OUT_DIR, 'bloc-natif-a-coller.txt'), blocNatif, 'utf-8');
    fs.writeFileSync(path.join(OUT_DIR, 'bloc-natif-whatsapp-a-coller.txt'), blocNatifWhatsapp, 'utf-8');
  }

  // Nettoyage des anciens fichiers JPG/V2 obsolètes pour éviter toute confusion lors de l'upload
  for (const oldName of OBSOLETE_FILES) {
    const oldPath = path.join(OUT_DIR, oldName);
    if (fs.existsSync(oldPath)) {
      fs.unlinkSync(oldPath);
    }
  }

  const { chromium } = await loadPlaywright();
  const { server, port } = await startStaticServer(guideHtmlRaw);

  const browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
  });

  try {
    if (!PDF_ONLY) {
      // 1. Captures fraîches de SOLDE. corrigé
      await captureFreshSoldeAssets(browser, port);

      // 2. Couverture Chariow HD (1404 x 520 px @2x, PNG lossless optimisé)
      {
        const ctx = await browser.newContext({
          viewport: { width: 702, height: 260 },
          deviceScaleFactor: 2,
          locale: 'fr-FR',
        });
        const page = await ctx.newPage();
        await page.goto(`http://127.0.0.1:${port}/__chariow-banner-v3.html`, { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);
        const tmpBanner = path.join(VERIFY_DIR, `raw-${BANNER_FILENAME}`);
        const outBanner = path.join(OUT_DIR, BANNER_FILENAME);
        await page.locator('#banner-canvas').screenshot({ path: tmpBanner, animations: 'disabled' });
        const meta = optimizeLosslessPng(tmpBanner, outBanner);
        await ctx.close();
        console.log(`OK cover  -> demos/chariow-v2/${BANNER_FILENAME} | ${meta} (${(fs.statSync(outBanner).size / 1024).toFixed(1)} KB)`);
      }

      // 3. 7 Visuels PNG lossless @2x (canvas mobile-first 420 px -> 840 px natifs)
      {
        const ctx = await browser.newContext({
          viewport: { width: 420, height: 1800 },
          deviceScaleFactor: 2,
          locale: 'fr-FR',
        });
        const page = await ctx.newPage();
        await page.goto(`http://127.0.0.1:${port}/demos/chariow-v2/sales-page-v2.html?export=1`, {
          waitUntil: 'load',
        });
        await page.evaluate(async () => {
          await document.fonts.ready;
          const imgs = Array.from(document.querySelectorAll('img'));
          await Promise.all(
            imgs.map((img) =>
              img.complete
                ? Promise.resolve()
                : new Promise((res) => {
                    img.addEventListener('load', res, { once: true });
                    img.addEventListener('error', res, { once: true });
                  })
            )
          );
          const broken = imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src);
          if (broken.length) throw new Error('Images cassées dans sales-page-v2.html: ' + broken.join(', '));
        });

        for (const sliceId of SLICES) {
          const tmpPng = path.join(VERIFY_DIR, `raw-${sliceId}.png`);
          const outPng = path.join(OUT_DIR, `${sliceId}.png`);
          await page.locator(`section[data-slice="${sliceId}"]`).screenshot({
            path: tmpPng,
            animations: 'disabled',
          });
          const meta = optimizeLosslessPng(tmpPng, outPng);
          const sizeKb = (fs.statSync(outPng).size / 1024).toFixed(1);
          console.log(`OK visual -> demos/chariow-v2/${sliceId}.png | ${meta} (${sizeKb} KB)`);
        }
        await ctx.close();
      }
    }

    // 4. PDF Guide d'Accès 10 pages A4 + aperçus PNG dans /tmp/chariow-v2-verify/
    {
      const ctx = await browser.newContext({
        viewport: { width: 794, height: 1123 },
        deviceScaleFactor: 2,
        locale: 'fr-FR',
      });
      const page = await ctx.newPage();
      await page.goto(`http://127.0.0.1:${port}/__guide-acces-v2.html`, { waitUntil: 'load' });
      const sheetAudit = await page.evaluate(async () => {
        await document.fonts.ready;
        const imgs = Array.from(document.querySelectorAll('img'));
        const broken = imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src);
        if (broken.length) throw new Error('Images cassées dans guide-acces-v2.html: ' + broken.join(', '));
        return Array.from(document.querySelectorAll('.a4-sheet')).map((el) => ({
          page: el.getAttribute('data-page'),
          scrollHeight: el.scrollHeight,
          clientHeight: el.clientHeight,
          overflowPx: Math.max(0, el.scrollHeight - el.clientHeight),
        }));
      });

      for (const s of sheetAudit) {
        if (s.overflowPx > 2) {
          throw new Error(`Débordement PDF Page ${s.page}: +${s.overflowPx}px`);
        }
        const padded = String(s.page).padStart(2, '0');
        const shotPath = path.join(VERIFY_DIR, `pdf-page-${padded}.png`);
        await page.locator(`.a4-sheet[data-page="${s.page}"]`).screenshot({
          path: shotPath,
          animations: 'disabled',
        });
      }

      const outPdf = path.join(OUT_DIR, 'Guide-Acces-AI-CREATOR-Studio.pdf');
      await page.pdf({
        path: outPdf,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        margin: { top: '0px', right: '0px', bottom: '0px', left: '0px' },
      });
      await ctx.close();

      const pdfBuf = fs.readFileSync(outPdf);
      const pagesCount = countPdfPages(pdfBuf);
      if (pagesCount !== EXPECTED_PDF_PAGES) {
        throw new Error(`PDF attendu : ${EXPECTED_PDF_PAGES} pages A4 exactes, reçu ${pagesCount}`);
      }
      console.log(
        `OK pdf    -> demos/chariow-v2/Guide-Acces-AI-CREATOR-Studio.pdf | ${pagesCount} pages A4 (${(pdfBuf.length / 1024).toFixed(1)} KB) | overflow=${JSON.stringify(sheetAudit.map((x) => x.overflowPx))}`
      );
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error('BUILD FAILED:', err);
  process.exit(1);
});
