import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");

// Identify static source directory
const vercelStatic = path.join(rootDir, ".vercel", "output", "static");
const outputPublic = path.join(rootDir, ".output", "public");

let staticSrc = null;
if (fs.existsSync(vercelStatic)) {
  staticSrc = vercelStatic;
} else if (fs.existsSync(outputPublic)) {
  staticSrc = outputPublic;
}

if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

if (staticSrc) {
  fs.cpSync(staticSrc, distDir, { recursive: true });
}

// Find compiled CSS and JS
let cssFile = "";
let jsFile = "";
const assetsDir = path.join(distDir, "assets");
if (fs.existsSync(assetsDir)) {
  const files = fs.readdirSync(assetsDir);
  const foundCss = files.find((f) => f.endsWith(".css"));
  if (foundCss) cssFile = `/assets/${foundCss}`;
  const foundJs = files.find((f) => f.startsWith("index-") && f.endsWith(".js"));
  if (foundJs) jsFile = `/assets/${foundJs}`;
}

const htmlContent = `<!DOCTYPE html>
<html lang="tr" class="dark">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Dizilog — Sosyal Dizi Günlüğü ve Keşif Platformu</title>
    <meta name="description" content="Dizilog: izlediğin dizileri bölüm bölüm takip et, sezon finallerini puanla ve spoilersız tartış." />
    <meta name="theme-color" content="#0B0E14" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet" />
    ${cssFile ? `<link rel="stylesheet" href="${cssFile}" />` : ""}
  </head>
  <body class="bg-[#0b0f17] text-slate-100 min-h-screen">
    <div id="root"></div>
    ${jsFile ? `<script type="module" src="${jsFile}"></script>` : ""}
  </body>
</html>
`;

fs.writeFileSync(path.join(distDir, "index.html"), htmlContent, "utf-8");
fs.writeFileSync(path.join(distDir, "404.html"), htmlContent, "utf-8");
console.log("Successfully prepared dist/ directory with static assets and HTML shells.");
