const { chromium } = require(process.env.PW);
const fs = require('fs'), path = require('path'), url = require('url');
const dir = process.argv[2]; let totalFail = 0;
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.html'))) {
    const ctx = await b.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    const missing = [];
    p.on('requestfailed', r => missing.push(decodeURIComponent(r.url().split('/Availability/')[1] || r.url())));
    p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.goto(url.pathToFileURL(path.join(dir, f)).href);
    await p.waitForTimeout(300);
    const res = []; const ok = (c, msg) => { res.push((c ? 'PASS ' : 'FAIL ') + msg); if (!c) totalFail++; };

    if (await p.$('#fStatus')) {
      // ---- master / chip-style reports
      const N = await p.evaluate(() => CASES.length);
      ok((await p.textContent('#count')).startsWith(N + ' of ' + N), 'initial count ' + N);
      for (const g of ['fStatus', 'fCat']) {
        const chips = await p.$$('#' + g + ' .chip');
        for (const c of chips) {
          const v = await c.getAttribute('data-v'); await c.click();
          const r = await p.evaluate(([g, v]) => {
            const key = g === 'fStatus' ? 'status' : 'cat';
            const exp = CASES.filter(c => v === 'ALL' || (key === 'status' ? c.status : (c.cat ?? c.category)) === v).length;
            return { exp, shown: document.querySelectorAll('#list > details').length,
              pressed: document.querySelector('#' + g + ' .chip[aria-pressed="true"]')?.dataset.v,
              count: document.getElementById('count').textContent };
          }, [g, v]);
          ok(r.exp === r.shown && r.pressed === v && r.count.startsWith(r.exp + ' of'), `${g} chip "${v}" -> ${r.shown}/${r.exp} cases`);
        }
        await chips[0].click();
      }
      const id = await p.evaluate(() => CASES[CASES.length - 1].id);
      const t0 = Date.now(); await p.fill('#q', id); const dt = Date.now() - t0;
      ok(await p.locator('#list > details#' + id).count() === 1, `search "${id}" finds case (${dt}ms)`);
      await p.fill('#q', 'zz_no_such_value_zz');
      ok(await p.locator('#list > details').count() === 0, 'search nonsense -> 0');
      await p.fill('#q', '');
      ok(await p.locator('#list > details').count() === N, 'clear search -> all ' + N);

      const cid = await p.evaluate(() => (CASES.find(c => c.req || (c.evidence && c.evidence.request)) || CASES[0]).id);
      await p.click('#list > details#' + cid + ' > summary');
      ok(await p.waitForFunction(id => document.querySelector('#' + id + ' .body').innerHTML.length > 0, cid, { timeout: 3000 }).then(() => true, () => false), 'expand ' + cid + ' fills details');
      const cp = p.locator('#' + cid + ' .copy').first();
      if (await cp.count()) {
        await cp.click(); await p.waitForTimeout(150);
        const txt = await cp.textContent();
        const clip = (await p.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n'); // Windows clipboard adds CR
        const pre = await p.evaluate(id => document.getElementById(document.querySelector('#' + id + ' .copy').dataset.copy).textContent, cid);
        ok(txt === 'Copied' && clip === pre, `Copy JSON via Clipboard API -> "${txt}", clipboard matches: ${clip === pre}`);
        await p.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('denied')); });
        await cp.click(); await p.waitForTimeout(150);
        ok(await cp.textContent() === 'Copied', 'Copy fallback when Clipboard API denied -> "' + await cp.textContent() + '"');
      }
      await p.click('#' + cid + ' > summary');
      ok(!(await p.evaluate(id => document.getElementById(id).open, cid)), 'collapse ' + cid);

      if (await p.$('#buglist details')) {
        const bd = p.locator('#buglist > details').first(); await bd.locator('summary').click();
        const bcp = bd.locator('.copy').first();
        if (await bcp.count()) { await bcp.click(); await p.waitForTimeout(150); ok(await bcp.textContent() === 'Copied', 'Copy bug report markdown'); }
        const j = bd.locator('[data-jump]').first(); const jid = await j.getAttribute('data-jump');
        await j.click(); await p.waitForTimeout(200);
        ok(await p.evaluate(id => { const d = document.querySelector('#list > details#' + CSS.escape(id)); return !!d && d.open && d.querySelector('.body').innerHTML.length > 0; }, jid), 'bug -> linked case jump ' + jid);
        const bj = p.locator('#' + jid + ' [data-bugjump]').first();
        if (await bj.count()) { const bid = await bj.getAttribute('data-bugjump'); await bj.click(); await p.waitForTimeout(150);
          ok(await p.evaluate(id => document.getElementById(id).open, bid), 'case -> bug jump ' + bid); }
      }
      for (const a of await p.$$('a[href^="#"]:not([data-jump]):not([data-bugjump])')) {
        const h = await a.getAttribute('href'); if (h.length > 1) ok(!!(await p.$(h)), 'anchor ' + h + ' target exists');
      }
    } else {
      // ---- retest / regression reports
      for (const [bar, tbl, attrs] of [['fb', 'bt', ['v', 's']], ['rb', 'rt', ['st']]]) {
        for (const btn of await p.$$('#' + bar + ' button')) {
          const v = await btn.getAttribute('data-f'); const label = (await btn.textContent()).trim(); await btn.click();
          const r = await p.evaluate(([bar, tbl, attrs, v]) => {
            const rows = [...document.querySelectorAll('#' + tbl + ' tbody tr:not(.empty-note)')];
            const exp = rows.filter(r => v === 'all' || attrs.some(a => r.dataset[a] === v)).length;
            const shown = rows.filter(r => r.style.display !== 'none').length;
            const note = document.querySelector('#' + tbl + ' .empty-note').style.display !== 'none';
            const on = [...document.querySelectorAll('#' + bar + ' button.on')].map(x => x.dataset.f);
            return { exp, shown, note, on };
          }, [bar, tbl, attrs, v]);
          ok(r.exp === r.shown && r.on.length === 1 && r.on[0] === v && r.note === (r.exp === 0),
            `${bar} "${label}" -> ${r.shown}/${r.exp} rows${r.note ? ' (empty-state shown)' : ''}`);
        }
        await p.click('#' + bar + ' button[data-f="all"]');
      }
      const first = await p.evaluate(() => document.querySelector('#rt tbody tr').cells[0].textContent.trim());
      await p.fill('#rq', first);
      const vis = await p.locator('#rt tbody tr:not(.empty-note):visible').count();
      ok(vis > 0 && await p.evaluate(t => [...document.querySelectorAll('#rt tbody tr:not(.empty-note)')].filter(r => r.style.display !== 'none').every(r => r.textContent.toLowerCase().includes(t.toLowerCase())), first), `search "${first}" -> ${vis} matching row(s)`);
      await p.fill('#rq', 'zz_no_such_value_zz');
      ok(await p.locator('#rt .empty-note').isVisible(), 'search nonsense -> empty-state shown');
      await p.fill('#rq', '');
      ok(await p.locator('#rt tbody tr:not(.empty-note):visible').count() === await p.locator('#rt tbody tr:not(.empty-note)').count() && !(await p.locator('#rt .empty-note').isVisible()), 'clear search -> all rows, no empty-state');

      const ds = await p.$$('details'); let opened = 0;
      for (const d of ds) { const s = await d.$('summary'); await s.click(); if (await d.evaluate(x => x.open)) opened++; }
      ok(opened === ds.length, `expand evidence panels ${opened}/${ds.length}`);
      await p.waitForTimeout(800);
      const imgs = await p.evaluate(() => [...document.querySelectorAll('details img')].map(i => ({ src: i.getAttribute('src'), loaded: i.complete && i.naturalWidth > 0, note: !!i.dataset.missing })));
      for (const i of imgs) ok(i.loaded || i.note, `screenshot ${i.src} -> ${i.loaded ? 'loaded' : 'MISSING ON DISK, notice shown'}`);
      const link = p.locator('details a:has(img.thumb):visible').first();
      if (await link.count()) {
        const [np] = await Promise.all([ctx.waitForEvent('page'), link.click()]);
        ok(np.url().startsWith('file:'), 'screenshot click opens full-size in new tab'); await np.close();
      }
      for (const d of ds) { const s = await d.$('summary'); await s.click(); }
      ok(await p.evaluate(() => [...document.querySelectorAll('details')].every(d => !d.open)), 'collapse all evidence panels');
    }
    const th = await p.$('#theme');
    if (th) { const a = await p.evaluate(() => document.documentElement.dataset.theme || ''); await th.click();
      const c = await p.evaluate(() => document.documentElement.dataset.theme); ok(c && c !== a, 'theme toggle ' + (a || 'default') + ' -> ' + c); await th.click(); }
    ok(errs.length === 0, 'zero JS console/runtime errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
    if (missing.length) res.push('NOTE missing files on disk (resource 404, not a JS error): ' + missing.join(', '));
    const fails = res.filter(r => r.startsWith('FAIL')), checks = res.filter(r => !r.startsWith('NOTE'));
    console.log(`=== ${f}: ${checks.length - fails.length}/${checks.length} checks passed`);
    (process.env.VERBOSE ? res : res.filter(r => /^(FAIL|NOTE)|MISSING|Copy|jump|empty-state shown\)/.test(r))).forEach(r => console.log('  ' + r));
    await ctx.close();
  }
  await b.close(); console.log('\nTOTAL FAILURES:', totalFail); process.exit(totalFail ? 1 : 0);
})();
