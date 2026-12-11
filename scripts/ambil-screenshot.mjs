#!/usr/bin/env node
/**
 * Ambil screenshot aplikasi untuk README dan landing page, langsung dari kode.
 * Memakai akun DEMO (lihat scripts/seed-demo.mjs), jadi tidak ada data pribadi yang tampil.
 *
 * Cara pakai:
 *   1. node scripts/seed-demo.mjs                     # isi data contoh, catat email dan sandinya
 *   2. npm run build
 *   3. ALLOWED_EMAIL=demo@lamarin.example npm start   # jalankan di terminal lain (port 3000)
 *   4. DEMO_PASSWORD='sandi-demo' node scripts/ambil-screenshot.mjs
 *
 * Opsi lewat environment: BASE_URL (bawaan http://localhost:3000), DEMO_EMAIL, DEMO_PASSWORD (wajib),
 * CHROME_PATH (bawaan: dicari otomatis di lokasi umum), OUT_DIR (bawaan panduan/gambar).
 * Hasil: berkas PNG di panduan/gambar/.
 */
import { existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import puppeteer from "puppeteer-core";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const EMAIL = process.env.DEMO_EMAIL || "demo@lamarin.example";
const PASSWORD = process.env.DEMO_PASSWORD;
const OUT = process.env.OUT_DIR || join(root, "panduan", "gambar");
if (!PASSWORD) {
  console.error("Isi DEMO_PASSWORD (sandi akun demo dari scripts/seed-demo.mjs).");
  process.exit(1);
}
const chrome =
  process.env.CHROME_PATH ||
  ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"].find(existsSync);
if (!chrome) {
  console.error("Chrome tidak ditemukan. Isi CHROME_PATH dengan lokasi Chrome atau Chromium.");
  process.exit(1);
}
mkdirSync(OUT, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ["--no-sandbox"] });

async function masuk(page) {
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle0" });
  await page.type("input[name=email]", EMAIL);
  await page.type("input[name=password]", PASSWORD);
  await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0" }), page.keyboard.press("Enter")]);
  if (page.url().includes("/login")) throw new Error("Login gagal: cek email, sandi, dan ALLOWED_EMAIL di server.");
}

async function sesi({ width, height, scale, tema, ambil }) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: scale });
  await page.evaluateOnNewDocument((t) => localStorage.setItem("tema", t), tema);
  await masuk(page);
  await ambil(page);
  await page.close();
}

const foto = (page, nama) => page.screenshot({ path: join(OUT, `${nama}.png`) });
const buka = async (page, path) => {
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle0" });
  await wait(900);
};

// HP, tema gelap
await sesi({
  width: 390,
  height: 844,
  scale: 2,
  tema: "gelap",
  ambil: async (page) => {
    await buka(page, "/");
    await foto(page, "beranda");
    await buka(page, "/lamaran");
    await foto(page, "lamaran");
    const href = await page.evaluate(() => [...document.querySelectorAll("a")].find((a) => a.textContent.includes("Frontend Developer (React)"))?.getAttribute("href"));
    if (href) {
      await buka(page, href);
      await foto(page, "detail");
    }
    await buka(page, "/kalender");
    await foto(page, "kalender");
    await buka(page, "/statistik");
    await foto(page, "statistik");
  },
});

// HP, tema terang (satu layar sebagai pembanding)
await sesi({ width: 390, height: 844, scale: 2, tema: "terang", ambil: async (page) => { await buka(page, "/"); await foto(page, "beranda-terang"); } });

// Komputer
await sesi({ width: 1280, height: 800, scale: 1.5, tema: "gelap", ambil: async (page) => { await buka(page, "/lamaran"); await foto(page, "komputer"); } });

await browser.close();
console.log(`Selesai. Gambar ada di ${OUT}`);
