// One-off, repository-native brand asset generator for FavForge's OWN site icons and social
// preview image (never a user's uploaded artwork or a generated favicon package).
//
// Run manually with `node scripts/generate-brand-assets.mjs` whenever the brand mark changes; the
// resulting static files are committed to the repo. Not part of `npm run build` — the committed
// binaries are the deterministic build input, so no image rendering happens at build/deploy time.
//
// Draws a simple geometric "F" monogram + orange dot entirely from <rect>/<circle> primitives
// (no <text>, no font dependency) so it rasterizes identically in every environment. The social
// preview image additionally sets FavForge's own wordmark and existing hero copy as <text>, which
// is fine here because this script only ever runs once, locally, and its PNG output is what gets
// committed and served — no text rendering happens at request or build time.

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const appDir = path.join(rootDir, "src", "app");
const publicDir = path.join(rootDir, "public");

const ZINC_950 = "#09090b";
const ORANGE_600 = "#ea580c";
const WHITE = "#ffffff";
const ZINC_400 = "#a1a1aa";

/** Inner shapes of FavForge's brand mark on a 100x100 grid: a rounded zinc-950 square, a white geometric "F", and an orange accent dot. */
function markShapes(cornerRadius) {
  return `
  <rect width="100" height="100" rx="${cornerRadius}" fill="${ZINC_950}"/>
  <rect x="30" y="24" width="16" height="52" fill="${WHITE}"/>
  <rect x="30" y="24" width="38" height="16" fill="${WHITE}"/>
  <rect x="30" y="48" width="32" height="15" fill="${WHITE}"/>
  <circle cx="74" cy="76" r="9" fill="${ORANGE_600}"/>`;
}

function markSvg(size, cornerRadius) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${markShapes(cornerRadius)}</svg>`;
}

async function renderPng(svg, size) {
  return sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png().toBuffer();
}

async function buildFaviconIco() {
  const frameSizes = [16, 32, 48];
  const frames = await Promise.all(frameSizes.map(async (size) => ({ size, png: await renderPng(markSvg(size, 22), size) })));

  const ICONDIR_SIZE = 6;
  const ICONDIRENTRY_SIZE = 16;
  const directorySize = ICONDIR_SIZE + ICONDIRENTRY_SIZE * frames.length;

  const header = Buffer.alloc(ICONDIR_SIZE);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(frames.length, 4);

  const entries = [];
  const dataParts = [];
  let offset = directorySize;

  for (const frame of frames) {
    const dimensionByte = frame.size >= 256 ? 0 : frame.size;
    const entry = Buffer.alloc(ICONDIRENTRY_SIZE);
    entry.writeUInt8(dimensionByte, 0);
    entry.writeUInt8(dimensionByte, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(frame.png.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    dataParts.push(frame.png);
    offset += frame.png.length;
  }

  return Buffer.concat([header, ...entries, ...dataParts]);
}

async function buildOpengraphImage() {
  const width = 1200;
  const height = 630;
  const markScale = 2.2;
  const svg = `
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${width}" height="${height}" fill="${ZINC_950}"/>
  <g transform="translate(96 205) scale(${markScale})">${markShapes(22)}</g>
  <text x="396" y="330" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="76" fill="${WHITE}">FavForge<tspan fill="${ORANGE_600}">.</tspan></text>
  <text x="398" y="390" font-family="Arial, Helvetica, sans-serif" font-weight="400" font-size="32" fill="${ZINC_400}">One image in. A validated favicon package out.</text>
</svg>`.trim();

  return sharp(Buffer.from(svg), { density: 192 }).resize(width, height).png().toBuffer();
}

async function main() {
  await mkdir(appDir, { recursive: true });
  await mkdir(publicDir, { recursive: true });

  // rx is a coordinate in the fixed 0-100 viewBox, not a pixel value — it stays constant across
  // every output size; only the final raster dimensions passed to renderPng() change.
  const [favicon, icon512, icon192, appleIcon, ogImage] = await Promise.all([
    buildFaviconIco(),
    renderPng(markSvg(512, 22), 512),
    renderPng(markSvg(192, 22), 192),
    renderPng(markSvg(180, 22), 180),
    buildOpengraphImage(),
  ]);

  await writeFile(path.join(appDir, "favicon.ico"), favicon);
  await writeFile(path.join(appDir, "icon.png"), icon512);
  await writeFile(path.join(appDir, "apple-icon.png"), appleIcon);
  await writeFile(path.join(appDir, "opengraph-image.png"), ogImage);
  await writeFile(path.join(publicDir, "icon-192.png"), icon192);
  await writeFile(path.join(publicDir, "icon-512.png"), icon512);

  console.log("Brand assets written:");
  console.log(" - src/app/favicon.ico (16, 32, 48px frames)");
  console.log(" - src/app/icon.png (512x512)");
  console.log(" - src/app/apple-icon.png (180x180)");
  console.log(" - src/app/opengraph-image.png (1200x630)");
  console.log(" - public/icon-192.png, public/icon-512.png (web app manifest)");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
