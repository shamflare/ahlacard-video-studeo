// Captures every real state of ahlacard.com used in the film (3x density) + the exact button positions.
// Needs state.json (a Playwright login session, NEVER commit it) and offers.json (one real offers answer) in the working folder.
// Read-only: every non-GET request is aborted, so no order or payment can ever be sent.
const {chromium} = require('playwright'); const fs = require('fs');
const OUT = process.env.OUT, part = process.argv[2];
const W = 412, H = 892; const meta = {};
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'ar', storageState: 'state.json',
    userAgent: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36'});
  const page = await ctx.newPage();
  await ctx.route('**/*', async (r) => {
    const q = r.request(), p = new URL(q.url()).pathname;
    if (!['GET', 'HEAD', 'OPTIONS'].includes(q.method())) {
      // replay the real, previously fetched answers; nothing else may be sent
      if (p === '/api/kontor/store/detect/') return r.fulfill({json: {gsm: '5442199992', operator: 'Turkcell', operator_label: 'Turkcell'}});
      if (p === '/api/kontor/store/offers/' && fs.existsSync('offers.json')) return r.fulfill({body: fs.readFileSync('offers.json'), contentType: 'application/json'});
      return r.abort();
    }
    return r.continue();
  });
  const shot = (n) => page.screenshot({path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 90});
  const rect = async (loc) => { const b = await loc.boundingBox(); return b && [b.x, b.y, b.width, b.height].map((v) => Math.round(v * 10) / 10); };
  // tall capture: content without the fixed header/ticker/nav, for perfectly smooth scrolling
  const tall = async (n, maxH) => {
    await page.evaluate(() => { document.querySelectorAll('*').forEach((e) => { const p = getComputedStyle(e).position; if (p === 'fixed') { e.dataset.h = '1'; e.style.visibility = 'hidden'; } }); });
    const full = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.screenshot({path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 88, fullPage: true, clip: {x: 0, y: 0, width: W, height: Math.min(full, maxH)}});
    await page.evaluate(() => document.querySelectorAll('[data-h]').forEach((e) => { e.style.visibility = ''; }));
    meta[n] = {h: Math.min(full, maxH), full};
  };
  const go = async (u, ms = 4500) => { await page.goto('https://ahlacard.com' + u, {waitUntil: 'domcontentloaded'}); await page.waitForTimeout(ms); };
  if (part === 'games') {
    await go('/store', 6000);
    // make lazy images load
    for (let y = 0; y < 2600; y += 600) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(500); }
    await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(600);
    await shot('store'); await tall('store-tall', 2600);
    const card = page.getByText(/^bigo live$/i).first(); meta.bigoCard = await rect(card);
    await go('/store/sell/15'); await shot('bigo'); meta.buyQty = await rect(page.getByText('شراء', {exact: true}).first());
    await page.getByText('شراء', {exact: true}).first().click(); await page.waitForTimeout(1500);
    const qty = page.locator('input:visible').first(); await shot('qty-50'); meta.qtyInput = await rect(qty);
    meta.qtyText = {};
    const grab = async (v) => { await page.waitForTimeout(250); meta.qtyText[v] = (await page.evaluate(() => { const t = document.body.innerText; return t.slice(t.indexOf('تأكيد الشراء')); })).replace(/\n+/g, ' / ').slice(0, 330); };
    for (const v of ['', '1', '13', '137', '1375', '333', '7890', '12345', '500000']) { await qty.fill(v); await grab(v); await shot('qty-' + (v || 'empty')); }
    meta.total = await rect(page.getByText('الإجمالي', {exact: true}).first()); meta.profit = await rect(page.getByText('ربحك من العملية').first()); meta.unit = await rect(page.getByText('سعر الوحدة').first());
  }
  if (part === 'mobile') {
    await go('/store/mobile'); const inp = page.locator('input:visible').first(); await shot('mob-0'); meta.numInput = await rect(inp);
    const num = '5442199992';
    for (let i = 1; i <= 10; i++) { await inp.fill(num.slice(0, i)); await page.waitForTimeout(150); await shot('mob-' + i); }
    const det = page.getByRole('button', {name: 'كشف'}); meta.detect = await rect(det); await det.click();
    const off = page.getByRole('button', {name: 'إظهار العروض'}); await off.waitFor(); await page.waitForTimeout(2500); await shot('mob-turkcell'); meta.offersBtn = await rect(off);
    await off.click(); await page.getByText('عروض الرقم').first().waitFor({timeout: 15000}); await page.waitForTimeout(1500); await page.mouse.move(5, 300); await shot('mob-offers'); await tall('offers-tall', 2700);
    meta.offersTab = await rect(page.getByText('عروض الرقم').first());
  }
  if (part === 'bills') {
    await go('/store/bills'); meta.bills = {};
    for (const [k, t] of [['elec', 'كهرباء'], ['water', 'ماء'], ['gas', 'غاز طبيعي'], ['net', 'إنترنت'], ['tel', 'اتصالات'], ['priv', 'شركات خاصة']]) {
      const b = page.locator('button', {hasText: t}).first(); await b.scrollIntoViewIfNeeded(); await b.click(); await page.waitForTimeout(1300); await shot('bill-' + k); meta.bills[k] = {rect: await rect(b), list: (await page.evaluate(() => document.body.innerText)).replace(/\n+/g, ' / ').slice(-420)};
    }
  }
  fs.writeFileSync(`meta-${part}.json`, JSON.stringify(meta, null, 1)); await browser.close(); console.log(part, 'ok');
})().catch((e) => { console.log(part, 'ERR', e.message.split('\n').slice(0, 3).join(' ')); process.exit(1); });
