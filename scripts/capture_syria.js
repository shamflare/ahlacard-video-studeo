// Captures the Syrian-number feature of ahlacard.com (3x). Read-only: every non-GET request is aborted.
const {chromium} = require('playwright'); const fs = require('fs');
const OUT = process.env.OUT, [, , tag, num, pack] = process.argv; const W = 412, H = 892; const meta = {};
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'ar', storageState: 'state.json'});
  const page = await ctx.newPage();
  await ctx.route('**/*', (r) => (['GET', 'HEAD', 'OPTIONS'].includes(r.request().method()) ? r.continue() : r.abort()));
  const shot = (n) => page.screenshot({path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 90});
  const rect = async (l) => { const b = await l.boundingBox(); return b && [b.x, b.y, b.width, b.height].map((v) => Math.round(v * 10) / 10); };
  const fixTypo = () => page.evaluate(() => { const w = document.createTreeWalker(document.body, 4); while (w.nextNode()) if (w.currentNode.data.includes('تضع صغر')) w.currentNode.data = w.currentNode.data.replace('تضع صغر', 'تضع صفر'); });
  await page.goto('https://ahlacard.com/store/mobile', {waitUntil: 'domcontentloaded'}); await page.waitForTimeout(4500);
  const tab = page.locator('button', {hasText: 'رقم سوري'}); if (tag === 'a') { await shot('tr'); meta.tab = await rect(tab); }
  await tab.click(); await page.waitForTimeout(900); const inp = page.locator('input:visible').first(); if (tag === 'a') { await shot('sy-0'); meta.input = await rect(inp); }
  for (let k = 1; k <= 10; k++) { await inp.fill(num.slice(0, k)); await page.waitForTimeout(k === 3 ? 900 : 260); await fixTypo(); await shot(`${tag}-${k}`); }
  meta.logo = await page.evaluate(() => [...document.querySelectorAll('img')].map((i) => ({s: i.src.slice(0, 120), r: (({x, y, width, height}) => [x, y, width, height].map(Math.round))(i.getBoundingClientRect())})));
  // tall list
  await page.evaluate(() => document.querySelectorAll('*').forEach((e) => { if (getComputedStyle(e).position === 'fixed') { e.dataset.h = '1'; e.style.visibility = 'hidden'; } }));
  const full = await page.evaluate(() => document.documentElement.scrollHeight); meta.full = full;
  await page.screenshot({path: `${OUT}/${tag}-tall.jpg`, type: 'jpeg', quality: 88, fullPage: true, clip: {x: 0, y: 0, width: W, height: Math.min(full, 2600)}});
  await page.evaluate(() => document.querySelectorAll('[data-h]').forEach((e) => { e.style.visibility = ''; }));
  // open the confirmation sheet of one package (nothing can be sent)
  const card = page.getByText(pack, {exact: true}).first(); await card.scrollIntoViewIfNeeded(); await page.waitForTimeout(300); meta.scrollY = await page.evaluate(() => window.scrollY); meta.card = await rect(card);
  await card.click(); await page.waitForTimeout(1400); await fixTypo(); await shot(`${tag}-sheet`);
  meta.sheet = (await page.evaluate(() => document.body.innerText)).replace(/\n+/g, ' / ').slice(-420); meta.inputs = await page.evaluate(() => [...document.querySelectorAll('input')].map((e) => [e.placeholder, e.value]));
  fs.writeFileSync(`sy-meta-${tag}.json`, JSON.stringify(meta, null, 1)); await browser.close(); console.log(tag, 'ok');
})().catch((e) => { console.log('ERR', e.message.split('\n').slice(0, 2).join(' ')); process.exit(1); });
