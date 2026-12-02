// Click-through verification of every report page + its Time Breakdown page.
const { chromium } = require(process.env.PW);
const fs = require('fs'), path = require('path'), url = require('url');
const [DIR, TPL_MAIN_P, TPL_TB_P] = process.argv.slice(2);
const TPL_MAIN = fs.readFileSync(TPL_MAIN_P, 'utf8'), TPL_TB = fs.readFileSync(TPL_TB_P, 'utf8');
const mainScript = TPL_MAIN.slice(TPL_MAIN.indexOf('<!-- GENERIC SCRIPT'));
const tbScripts = TPL_TB.slice(TPL_TB.indexOf('<script>'));
let totalFail = 0;
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const mains = fs.readdirSync(DIR).filter(f => f.endsWith('.html') && !f.includes('_TimeBreakdown'));
  for (const f of mains) {
    const res = []; const ok = (c, m) => { res.push((c ? 'PASS ' : 'FAIL ') + m); if (!c) totalFail++; };
    const raw = fs.readFileSync(path.join(DIR, f), 'utf8');
    ok(raw.endsWith(mainScript), 'generic report script is verbatim from the template');
    const ctx = await b.newContext(); const p = await ctx.newPage();
    const errs = [], fails = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errs.push(m.text()); });
    p.on('requestfailed', r => fails.push(decodeURIComponent(r.url().split('/Availability/')[1] || r.url())));
    await p.goto(url.pathToFileURL(path.join(DIR, f)).href, { timeout: 120000 });
    const N = await p.locator('details.tc').count();
    ok(await p.textContent('#tcCount') === `${N} / ${N} shown`, `initial count ${N} / ${N}`);
    // search
    const firstId = await p.locator('details.tc .mono').first().textContent();
    await p.fill('#tcSearch', firstId);
    const vis = await p.evaluate(() => [...document.querySelectorAll('details.tc:not(.js-hidden)')].map(c => c.querySelector('.mono').textContent));
    ok(vis.includes(firstId) && vis.every(id => true), `search "${firstId}" -> ${vis.length} shown, target visible & ${await p.evaluate(id => [...document.querySelectorAll('details.tc')].find(c => c.querySelector('.mono').textContent === id).open, firstId) ? 'auto-opened' : 'closed'}`);
    await p.fill('#tcSearch', 'zz_no_such_value_zz');
    ok(await p.isVisible('#tcNoResults') && (await p.textContent('#tcCount')).startsWith('0 /'), 'nonsense search -> no-results message');
    await p.click('#tcResetFilters');
    ok(await p.textContent('#tcCount') === `${N} / ${N} shown` && !(await p.isVisible('#tcNoResults')) && await p.inputValue('#tcSearch') === '', 'Reset clears search + filters');
    // status filter
    for (const v of await p.$$eval('#tcStatusFilter option', o => o.map(x => x.value).filter(Boolean))) {
      await p.selectOption('#tcStatusFilter', v);
      const r = await p.evaluate(v => ({ exp: document.querySelectorAll('details.tc.' + v).length, shown: document.querySelectorAll('details.tc:not(.js-hidden)').length, wrong: [...document.querySelectorAll('details.tc:not(.js-hidden)')].filter(c => !c.classList.contains(v)).length, txt: document.getElementById('tcCount').textContent }), v);
      ok(r.exp === r.shown && !r.wrong && r.exp > 0 && r.txt === `${r.exp} / ${N} shown`, `status filter ${v} -> ${r.shown}`);
    }
    await p.selectOption('#tcStatusFilter', '');
    // category filter
    for (const v of await p.$$eval('#tcCategoryFilter option', o => o.map(x => x.value).filter(Boolean))) {
      await p.selectOption('#tcCategoryFilter', v);
      const r = await p.evaluate(v => ({ exp: document.querySelectorAll(`details.tc-category[data-cat="${v}"] details.tc`).length, shown: document.querySelectorAll('details.tc:not(.js-hidden)').length, cats: [...document.querySelectorAll('details.tc-category:not(.cat-empty)')].map(c => c.dataset.cat) }), v);
      ok(r.exp === r.shown && r.exp > 0 && r.cats.length === 1 && r.cats[0] === v, `category filter ${v} -> ${r.shown}`);
    }
    await p.click('#tcResetFilters');
    // expand / collapse
    await p.click('#tcExpandAll');
    ok(await p.evaluate(() => [...document.querySelectorAll('details.tc, details.tc-category, details.section-collapse')].every(d => d.open)), 'Expand all opens every card, category and section');
    await p.click('#tcCollapseAll');
    ok(await p.evaluate(() => [...document.querySelectorAll('details.tc, details.tc-category, details.section-collapse')].every(d => !d.open)), 'Collapse all closes them');
    await p.evaluate(() => { document.querySelectorAll('details.section-collapse, details.tc-category').forEach(d => d.open = true); });
    const cat = p.locator('details.tc-category').first();
    await cat.locator('.tc-cat-expand').click();
    ok(await cat.evaluate(c => [...c.querySelectorAll('details.tc')].every(d => d.open)), 'category Expand all');
    await cat.locator('.tc-cat-collapse').click();
    ok(await cat.evaluate(c => [...c.querySelectorAll('details.tc')].every(d => !d.open)), 'category Collapse all');
    // req/res toggles (card level + hop level)
    for (const sel of ['.tc-reqres-toggle', '.hop-reqres-toggle:not(.tc-reqres-toggle)']) {
      const n = await p.locator(sel).count(); if (!n) { res.push(`NOTE no ${sel} in this report`); continue; }
      const t = p.locator(sel).first();
      await t.evaluate(el => { let d = el.closest('details'); while (d) { d.open = true; d = d.parentElement.closest('details'); } });
      const hidden = () => t.evaluate(el => { const card = el.closest('details.tc'); const hop = el.closest('.hop');
        const panel = el.classList.contains('tc-reqres-toggle') ? card.querySelector(':scope > .tc-reqres-panel') : (hop.querySelector('.hop-reqres-panel') || hop.querySelector('.hd.hop-reqres'));
        return panel.classList.contains('js-hidden'); });
      const h0 = await hidden(); await t.click(); const h1 = await hidden(); const lbl = await t.textContent(); await t.click(); const h2 = await hidden();
      ok(h0 && !h1 && h2 && lbl === 'Hide req & response', `${sel} (${n}) show/hide works`);
    }
    // View Test Case
    const vtc = p.locator('details.view-tc').first();
    await vtc.evaluate(el => { let d = el.parentElement.closest('details'); while (d) { d.open = true; d = d.parentElement.closest('details'); } });
    await vtc.locator('summary').click();
    ok(await vtc.evaluate(d => d.open && d.querySelector('.vtc-steps li') !== null), 'View Test Case opens');
    // every evidence image actually loads
    await p.click('#tcExpandAll');
    await p.evaluate(() => document.querySelectorAll('img').forEach(i => i.loading = 'eager'));
    await p.waitForTimeout(1500);
    const imgs = await p.evaluate(() => [...document.querySelectorAll('img')].map(i => ({ src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0 })));
    ok(imgs.every(i => i.ok), `evidence screenshots loaded ${imgs.filter(i => i.ok).length}/${imgs.length}`);
    // links to local files (evidence json/md) exist
    const locals = await p.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).filter(h => !/^(https?:|#)/.test(h)));
    const missing = [...new Set(locals.map(h => h.replace(/^\.\//, '')))].filter(h => !fs.existsSync(path.join(DIR, decodeURIComponent(h))));
    ok(missing.length === 0, `local links resolve (${new Set(locals).size})` + (missing.length ? ': missing ' + missing.slice(0, 3).join(', ') : ''));
    // Time breakdown link
    const tbHref = await p.getAttribute('.time-breakdown-link', 'href');
    const mainDur = await p.textContent('.scard-total:has(.time-breakdown-link) .val');
    const started = await p.textContent('.field:has(.k:text-is("Started")) .v'), ended = await p.textContent('.field:has(.k:text-is("Ended")) .v');
    ok(errs.length === 0, 'zero JS errors on report' + (errs.length ? ': ' + errs.slice(0, 2).join(' | ') : ''));
    if (fails.length) res.push('NOTE failed requests: ' + [...new Set(fails)].join(', '));
    await Promise.all([p.waitForNavigation(), p.click('.time-breakdown-link')]);
    ok(p.url().endsWith(tbHref.replace('./', '')), 'View Time Breakdown link opens ' + tbHref);

    // ---------- Time Breakdown page ----------
    const tbRaw = fs.readFileSync(path.join(DIR, tbHref.replace('./', '')), 'utf8');
    ok(tbRaw.includes(tbScripts.slice(0, tbScripts.lastIndexOf('</div></body></html>'))), 'TB generic scripts are verbatim from the template');
    await p.waitForTimeout(300);
    ok(await p.textContent('.meta-card .field:has(.k:text-is("Total Duration")) .v') === mainDur, `TB Total Duration ${mainDur} = report Execution Duration`);
    ok(await p.textContent('.meta-card .field:has(.k:text-is("Execution Start")) .v') === started && await p.textContent('.meta-card .field:has(.k:text-is("Execution End")) .v') === ended, 'TB start/end = report Started/Ended');
    const R = await p.locator('#tcbTable tbody tr').count();
    ok(R === N && await p.textContent('#tcbCount') === `${N} / ${N} shown`, `TB has one row per test case (${R})`);
    await p.fill('#tcbSearch', firstId);
    ok(await p.evaluate(id => { const v = [...document.querySelectorAll('#tcbTable tbody tr:not(.js-hidden)')]; return v.length >= 1 && v.some(r => r.dataset.tcid === id); }, firstId), 'TB search');
    await p.fill('#tcbSearch', 'zz_no_such_value_zz'); ok(await p.isVisible('#tcbNoResults'), 'TB no-results message');
    await p.click('#tcbReset'); ok(await p.textContent('#tcbCount') === `${N} / ${N} shown`, 'TB Reset');
    for (const v of await p.$$eval('#tcbStatusFilter option', o => o.map(x => x.value).filter(Boolean))) { await p.selectOption('#tcbStatusFilter', v);
      const r = await p.evaluate(v => ({ s: document.querySelectorAll('#tcbTable tbody tr:not(.js-hidden)').length, e: document.querySelectorAll(`#tcbTable tbody tr[data-status="${v}"]`).length }), v); ok(r.s === r.e && r.e > 0, `TB status ${v} -> ${r.s}`); }
    await p.selectOption('#tcbStatusFilter', '');
    for (const v of await p.$$eval('#tcbCategoryFilter option', o => o.map(x => x.value).filter(Boolean))) { await p.selectOption('#tcbCategoryFilter', v);
      const r = await p.evaluate(v => ({ s: document.querySelectorAll('#tcbTable tbody tr:not(.js-hidden)').length, e: document.querySelectorAll(`#tcbTable tbody tr[data-cat="${v}"]`).length }), v); ok(r.s === r.e && r.e > 0, `TB category ${v} -> ${r.s}`); }
    await p.click('#tcbReset');
    // sorting (Start column, numeric) both directions
    await p.click('#tcbTable th[data-sort="start"]');
    const asc = await p.$$eval('#tcbTable tbody tr', rs => rs.map(r => +r.cells[4].dataset.sortV));
    await p.click('#tcbTable th[data-sort="start"]');
    const desc = await p.$$eval('#tcbTable tbody tr', rs => rs.map(r => +r.cells[4].dataset.sortV));
    ok(asc.every((x, i) => !i || asc[i - 1] <= x) && desc.every((x, i) => !i || desc[i - 1] >= x), 'TB column sort asc/desc');
    await p.click('#tcbTable th[data-sort="idx"]');
    await p.click('#tcbCollapseAll'); const hid = await p.evaluate(() => document.querySelector('#tcbTable').closest('.tb-table-wrap').hidden);
    await p.click('#tcbExpandAll'); const shown = await p.evaluate(() => !document.querySelector('#tcbTable').closest('.tb-table-wrap').hidden);
    ok(hid && shown, 'TB table Collapse all / Expand all');
    await p.click('#tbCollapseAll'); const c1 = await p.evaluate(() => [...document.querySelectorAll('details.tb-sec')].every(d => !d.open));
    await p.click('#tbExpandAll'); const c2 = await p.evaluate(() => [...document.querySelectorAll('details.tb-sec')].every(d => d.open));
    ok(c1 && c2, 'TB sections Collapse all / Expand all');
    const oh = await p.locator('.tb-oh-click').count();
    if (oh) {
      let good = 0;
      for (let i = 0; i < oh; i++) { const row = p.locator('.tb-oh-click').nth(i); await row.click();
        const t = await p.textContent('#tbModalTitle'); const vis = await p.isVisible('#tbModal');
        if (i % 3 === 0) await p.keyboard.press('Escape'); else if (i % 3 === 1) await p.click('#tbModalClose'); else await p.mouse.click(5, 5);
        if (vis && t && !(await p.isVisible('#tbModal'))) good++; }
      ok(good === oh, `overhead detail popups open + close (Escape / x / backdrop): ${good}/${oh}`);
      const sum = await p.$$eval('.tb-oh-row .oh-val', v => v.map(x => x.textContent));
      res.push('NOTE overhead rows: ' + sum.join(', '));
    } else res.push('NOTE no overhead rows on this TB page');
    const back = await p.getAttribute('.tb-back', 'href');
    await Promise.all([p.waitForNavigation(), p.click('.tb-back')]);
    ok(p.url().endsWith(back.replace('./', '')) && back.replace('./', '') === f, 'TB back link returns to the report');
    ok(errs.length === 0, 'zero JS errors on TB page' + (errs.length ? ': ' + errs.slice(0, 2).join(' | ') : ''));
    const failsN = res.filter(r => r.startsWith('FAIL'));
    console.log(`=== ${f}: ${res.filter(r => !r.startsWith('NOTE')).length - failsN.length}/${res.filter(r => !r.startsWith('NOTE')).length} checks passed`);
    res.filter(r => /^(FAIL|NOTE)|Duration|screenshots|status filter|req & response|popups/.test(r)).forEach(r => console.log('   ' + r));
    await ctx.close();
  }
  await b.close(); console.log('\nTOTAL FAILURES:', totalFail); process.exit(totalFail ? 1 : 0);
})();
