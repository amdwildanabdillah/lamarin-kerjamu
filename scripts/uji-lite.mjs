// Uji dengan Chrome lokal dan profil sementara. Tidak menggunakan akun atau server Supabase.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { once } from "node:events";
import puppeteer from "puppeteer-core";

const files = new Map([
  ["index.html", "text/html"], ["lite.js", "text/javascript"], ["lite.css", "text/css"],
  ["sw.js", "text/javascript"], ["app.webmanifest", "application/manifest+json"],
  ["icon-192.png", "image/png"], ["icon-512.png", "image/png"],
]);
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  const file = path === "/lite/" ? "index.html" : path.slice(6);
  if (!path.startsWith("/lite/") || !files.has(file)) return res.writeHead(404).end();
  try {
    const body = await readFile(new URL("../landing/lite/" + file, import.meta.url));
    res.writeHead(200, { "Content-Type": files.get(file) }).end(body);
  } catch {
    res.writeHead(500).end();
  }
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const url = "http://127.0.0.1:" + server.address().port + "/lite/";
let browser;
try {
  browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome", pipe: true });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("request", r => { if (r.url().startsWith("http") && !r.url().startsWith(url)) errors.push(r.url()); });
  page.on("dialog", d => d.accept());
  page.setDefaultTimeout(5000);
  const text = selector => page.$eval(selector, node => node.textContent);
  const rows = n => page.waitForFunction(count => document.querySelectorAll("article").length === count, {}, n);
  const ready = () => page.waitForSelector("#tambah:enabled");
  const add = async () => {
    await page.click("#tambah");
    await page.type("#perusahaan", "PT Contoh");
    await page.type("#posisi", "Penulis");
    await page.select("#tahap", "Sudah dilamar");
    await page.$eval("#jadwal", x => { x.value = "2027-01-02T10:30"; });
    await page.click("#form button[type=submit]");
    await page.waitForSelector("#editor", {hidden:true});
  };
  await page.goto(url + "?demo=1");
  await rows(3);
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewport({width, height:800});
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await add();
  await rows(4);
  assert.equal(await text("#persen"), "33%");
  await page.click("#agenda");
  await rows(2);
  await page.click("#daftar");
  await page.click(".pesan");
  assert.match(await page.$eval("#isi-pesan", x => x.value), /lamaran saya/);
  await page.click("#tutup");
  await page.click("#reset");
  await rows(3);
  assert.equal(await page.evaluate(async () => (await indexedDB.databases()).length), 0);

  await page.goto(url);
  await ready();
  await rows(0);
  await add();
  await rows(1);
  await page.select("article select", "Diterima");
  await page.waitForFunction(() => document.querySelector("#diterima").textContent === "1");
  await page.click(".ubah");
  await page.type("#catatan", "=123");
  await page.click("#form button[type=submit]");
  await page.waitForSelector("#editor", {hidden:true});
  await page.waitForFunction(() => document.querySelector("#offline").textContent.includes("siap"));
  await page.reload();
  await ready();
  assert.equal(await text("#persen"), "100%");
  assert.equal(await text(".catatan"), "=123");
  await page.click("summary");
  await page.evaluate(() => {
    window.unduhan = [];
    HTMLAnchorElement.prototype.click = function () {
      window.unduhan.push(fetch(this.href).then(res => res.text()));
    };
  });
  await page.click("#cadang");
  await page.click("#csv");
  const [json, csv] = await page.evaluate(() => Promise.all(window.unduhan));
  assert.match(csv, /'=123/);
  assert.equal(JSON.parse(json).lamaran.length, 1);
  await page.click(".hapus");
  await rows(0);
  const restore = content => page.$eval("#file", (input, isi) => {
    const dt = new DataTransfer();
    dt.items.add(new File([isi], "contoh.json"));
    input.files = dt.files;
    return input.onchange({target: input});
  }, content);
  await restore(json);
  await rows(1);
  await restore('{"versi":1,"lamaran":[{}]}');
  await rows(1);
  await page.goto(url + "?demo=1");
  await rows(3);
  await page.click(".hapus");
  await rows(2);
  await page.goto(url);
  await ready();
  await rows(1);
  await page.setOfflineMode(true);
  await page.reload();
  await ready();
  await rows(1);
  await add();
  await rows(2);
  assert.deepEqual(errors, []);
  console.log("OK: demo, isolasi, statistik, jadwal, pesan, IndexedDB, JSON, CSV, offline");
} finally {
  await browser?.close();
  server.close();
}
