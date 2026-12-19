// Generuje ikony PWA (PNG) z public/icons/icon.svg.
// Uruchomienie: node scripts/generate-icons.mjs
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const dir = fileURLToPath(new URL("../public/icons/", import.meta.url));
const svg = await readFile(`${dir}icon.svg`);
const BACKGROUND = "#18181b";

// Ikona na pełnym tle, przeskalowana tak, by logo zajmowało `scale` powierzchni
async function render(size, file, scale = 1) {
  const inner = Math.round(size * scale);
  const logo = await sharp(svg, { density: 384 }).resize(inner, inner).png().toBuffer();
  const pad = Math.floor((size - inner) / 2);
  const composed = await sharp({
    create: { width: size, height: size, channels: 3, background: BACKGROUND },
  })
    .composite([{ input: logo, top: pad, left: pad }])
    .png()
    .toBuffer();
  // Bez kanału alfa (wymóg apple-touch-icon); composite wykonuje się na końcu potoku,
  // więc spłaszczenie robimy w osobnym kroku
  await sharp(composed)
    .flatten({ background: BACKGROUND })
    .removeAlpha()
    .png()
    .toFile(`${dir}${file}`);
  console.log(`${file} (${size}×${size})`);
}

await render(192, "icon-192.png");
await render(512, "icon-512.png");
// Maskable: logo w bezpiecznej strefie (ok. 80% średnicy), reszta to tło
await render(512, "icon-maskable-512.png", 0.8);
await render(180, "apple-touch-icon.png");
