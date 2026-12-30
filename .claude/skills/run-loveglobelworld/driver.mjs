// Drives the site in headless Chromium. Usage: node driver.mjs [url] [screenshot-dir]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const url = process.argv[2] || 'http://localhost:8080/';
const out = process.argv[3] || '/tmp/shots';
mkdirSync(out, { recursive: true });
const proxy = !/localhost|127\.0\.0\.1/.test(url) && process.env.HTTPS_PROXY;
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'], ...(proxy ? { proxy: { server: proxy } } : {}) });
const problems = [];
const check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) problems.push(what); };
await Promise.all([['desktop', { width: 1280, height: 800 }], ['phone', { width: 390, height: 844 }]].map(async ([name, viewport]) => {
  const page = await browser.newPage({ viewport });
  const own = new URL(url).origin;
  page.on('pageerror', e => problems.push('page error: ' + e.message));
  page.on('response', r => { if (r.status() >= 400 && r.url().startsWith(own)) problems.push(r.status() + ' ' + r.url()); });
  await page.goto(url, { waitUntil: 'load' });
  // Every page is a #route drawn by app.js into <main>.
  for (const route of ['home', 'services', 'shop', 'gallery', 'blog', 'about', 'faq', 'contact', 'book']) {
    await page.evaluate(r => { location.hash = r; }, route);
    await page.waitForTimeout(1200);
    const r = await page.evaluate(() => ({ h: document.querySelector('main h1')?.innerText, wide: document.documentElement.scrollWidth > innerWidth + 1 }));
    check(r.h && !r.wide, `${name} #${route}: ${r.h}${r.wide ? ' (scrolls sideways)' : ''}`);
    await page.screenshot({ path: `${out}/${name}-${route}.png` });
  }
  // One real flow: fill in the food truck booking form and stop at the ready-to-send message.
  await page.evaluate(() => { location.hash = 'food-truck'; });
  await page.waitForSelector('#book-form');
  for (const el of await page.locator('#book-form input:visible, #book-form textarea:visible, #book-form select:visible').all()) {
    const type = await el.getAttribute('type'), tag = await el.evaluate(e => e.tagName);
    if (tag === 'SELECT' || type === 'checkbox' || type === 'radio') continue;
    await el.fill({ date: '2030-06-01', number: '50', time: '19:00', email: 'test@example.com', tel: '+351900000000' }[type] || 'Test');
  }
  await page.locator('#book-form button:not([type=button])').last().click();
  await page.waitForSelector('#send[open]', { timeout: 5000 }).catch(() => {});
  const wa = await page.locator('#send a.wa').getAttribute('href', { timeout: 3000 }).catch(() => '');
  check(wa?.startsWith('https://wa.me/351920143242?text='), `${name} booking form prepares a WhatsApp message`);
  await page.screenshot({ path: `${out}/${name}-booking.png` });
  await page.close();
}));
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
