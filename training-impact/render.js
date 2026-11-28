/* يرسم الريل فريماً فريماً: فريم الحوار + التصميم فوقه (design.js) → work/out/*.jpg → final.mp4
   node render.js all [pages=3]  |  node render.js preview 3.0 12.5 ...  */
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const puppeteer = require(process.env.PPTR || '/root/.claude/plugins/synced/56384e81-c3ed-4cfe-bc4a-1898ff01b553_c6b8148e-32dc-4e70-928f-a4db84a2d064/majed-video/video-ad-editor/node_modules/puppeteer-core');
const D = __dirname, W = path.join(D, 'work'), FPS = 30, END = 3.0;
const words = JSON.parse(fs.readFileSync(path.join(W, 'words.json'), 'utf8'));
const shots = JSON.parse(fs.readFileSync(path.join(W, 'shots.json'), 'utf8'));
const NV = fs.readdirSync(path.join(W, 'vfr')).filter(f => f.endsWith('.jpg')).length;
const DUR = words.total + END, NF = Math.round(DUR * FPS);
const mode = process.argv[2] || 'preview';

async function openPage(browser) {
  const p = await browser.newPage();
  await p.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('page error:', e.message));
  p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); });
  await p.goto('file://' + path.join(D, 'page.html'));
  await p.evaluate((w, s, d) => window.init(w, s, d), words, shots, DUR);
  await p.waitForFunction('window.READY === true', { timeout: 60000 });
  return p;
}
async function frame(p, t) {
  const i = Math.min(NV, Math.max(1, Math.round(t * FPS) + 1));
  const src = 'file://' + path.join(W, 'vfr', String(i).padStart(5, '0') + '.jpg');
  const b64 = await p.evaluate(async (src, t) => { await window.setFrame(src); window.draw(t); return window.grab(); }, src, t);
  return Buffer.from(b64, 'base64');
}
(async () => {
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: true, protocolTimeout: 120000,
    args: ['--allow-file-access-from-files', '--disable-web-security', '--force-color-profile=srgb', '--disable-background-timer-throttling'] });
  if (mode === 'preview') {
    const p = await openPage(browser), outd = path.join(W, 'preview'); fs.mkdirSync(outd, { recursive: true });
    const ts = process.argv.slice(3).map(Number);
    for (const t of ts) { fs.writeFileSync(path.join(outd, `t${t.toFixed(2)}.jpg`), await frame(p, t)); }
    const list = ts.map(t => path.join(outd, `t${t.toFixed(2)}.jpg`));
    const cols = Math.min(6, list.length), rows = Math.ceil(list.length / cols);
    execFileSync('ffmpeg', ['-v', 'error', '-y', ...list.flatMap(f => ['-i', f]), '-filter_complex',
      list.map((_, i) => `[${i}:v]scale=270:480[s${i}]`).join(';') + ';' + list.map((_, i) => `[s${i}]`).join('') + `xstack=inputs=${list.length}:layout=` +
      list.map((_, i) => `${(i % cols) * 270}_${Math.floor(i / cols) * 480}`).join('|') + (list.length === 1 ? '' : ''), path.join(outd, 'contact.jpg')].filter(Boolean));
    console.log('preview', ts.length);
  } else {
    const out = path.join(W, 'out'); fs.mkdirSync(out, { recursive: true });
    const NP = Number(process.argv[3] || 3), t0 = Date.now(); let done = 0;
    const pages = await Promise.all(Array.from({ length: NP }, () => openPage(browser)));
    await Promise.all(pages.map(async (p0, k) => { let p = p0;
      for (let f = k; f < NF; f += NP) {
        const fn = path.join(out, String(f + 1).padStart(5, '0') + '.jpg');
        if (fs.existsSync(fn)) { done++; continue; }
        let ok = false;
        for (let tr = 0; tr < 3 && !ok; tr++) { try { fs.writeFileSync(fn, await frame(p, f / FPS)); ok = true; } catch (e) { console.log('retry', f, e.message.slice(0, 80)); try { await p.close(); } catch (_) {} p = await openPage(browser); } }
        done++;
        if (done % 150 === 0) console.log(`${done}/${NF}  ${((Date.now() - t0) / done).toFixed(0)} ms/frame`);
      }
    }));
    console.log('frames done', NF);
  }
  await browser.close();
})();
