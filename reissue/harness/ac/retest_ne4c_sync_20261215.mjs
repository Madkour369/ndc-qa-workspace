// AirCairo ne4 retest 2026-12-15 (AC-BUG-04/05/08/10): applies the QC owner's per-bug rules after the live run.
//   FIXED     -> ADO: add a retest comment (verdict, chain, Correlation IDs), then set State = Closed. Notion: add a retest comment.
//   NOT FIXED -> ADO: untouched (no read-modify, no comment, no state change). Notion: add a structured retest comment.
// usage: node retest_ne4c_sync_20261215.mjs [dry]   (reads <ROOT>/AC-BUG-NN/_result.json; writes <ROOT>/_sync_result.json)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const ROOT = 'C:/Users/Sheen/Desktop/Availability/retests/aircairo_retest_ne4c_2026-12-15';
const DRY = process.argv[2] === 'dry';
const MAP = { 'AC-BUG-04': 83929, 'AC-BUG-05': 83930, 'AC-BUG-08': 83931, 'AC-BUG-10': 83932 };
const NOTION = JSON.parse(fs.readFileSync(path.join(process.env.TEMP, 'notion_ac.json'), 'utf8'));
const ORG = 'https://dev.azure.com/tilde-technology/NDCIntegrations';
const PAT = fs.readFileSync(path.join(os.homedir(), '.ndc', 'ado_pat.txt'), 'utf8').trim();
const AH = { Authorization: 'Basic ' + Buffer.from(':' + PAT).toString('base64') };
const NT = fs.readFileSync(path.join(os.homedir(), '.ndc', 'notion_token'), 'utf8').trim();
const NH = { Authorization: 'Bearer ' + NT, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const out = [];
for (const [ac, ado] of Object.entries(MAP)) {
  const R = JSON.parse(fs.readFileSync(path.join(ROOT, ac, '_result.json'), 'utf8'));
  const fixed = R.verdict === 'PASS';
  const card = Object.values(NOTION).find(c => c.props.Issue.startsWith(`[${ac}]`));
  const when = `${R.rows[0]?.at?.slice(0, 16).replace('T', ' ')}-${R.rows[R.rows.length - 1]?.at?.slice(11, 16)} UTC`;
  const chain = R.rows.map(r => `${r.n}. ${r.step} → HTTP ${r.status} · ${r.cid}`);
  const pnrs = R.pnrs.map(p => `${p.pnr} (${p.voided ? 'voided' : 'STILL ACTIVE'})`).join(', ');
  const ev = `retests/aircairo_retest_ne4c_2026-12-15/${ac}/`;
  const rec = { ac, ado, verdict: R.verdict, fixed, notionCard: card?.url, notionStatus: card?.props.Status };
  // ---- Notion comment (both outcomes) ----
  const head = `QC retest ${R.date} on ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), AirCairo, selector EGY, ${when}: ${fixed ? 'FIXED (verified)' : 'NOT FIXED'}.`;
  const why = R.qcNote || (fixed ? "" : `Why it stays open: ${R.summary}`);
  const body = `${head}\nObserved: ${R.summary}\n${why}\nChain (fresh PNR from Search): ${chain.join(' | ')}\nPNR: ${pnrs}. Evidence: ${ev} (raw staging payloads, credentials redacted).${fixed ? '' : `\nADO #${ado} left untouched (QC rule: not-fixed bugs are not moved in ADO).`}`;
  const chunks = []; for (let i = 0; i < body.length; i += 1900) chunks.push({ type: 'text', text: { content: body.slice(i, i + 1900) } });
  // ---- ADO (fixed only) ----
  if (fixed) {
    const html = `<p><b>QC retest ${esc(R.date)} on ne4 Container App: VERIFIED FIXED.</b> ${esc(when)}, AirCairo, credentialsSelector EGY, fresh PNR chain from Search.</p><p>${esc(R.summary)}</p>${R.qcNote ? `<p>${esc(R.qcNote)}</p>` : ""}<p>Chain (endpoint → HTTP · Correlation ID):<br>${chain.map(esc).join('<br>')}</p><p>PNR: ${esc(pnrs)}. Evidence: ${esc(ev)} (raw staging payloads, credentials redacted).</p>`;
    rec.adoComment = html.length;
    if (!DRY) {
      const c = await fetch(`${ORG}/_apis/wit/workItems/${ado}/comments?api-version=7.1-preview.4`, { method: 'POST', headers: { ...AH, 'Content-Type': 'application/json' }, body: JSON.stringify({ text: html }) });
      rec.adoCommentStatus = c.status; rec.adoCommentId = (await c.json()).id;
      const p = await fetch(`${ORG}/_apis/wit/workitems/${ado}?api-version=7.1`, { method: 'PATCH', headers: { ...AH, 'Content-Type': 'application/json-patch+json' }, body: JSON.stringify([{ op: 'add', path: '/fields/System.State', value: 'Closed' }]) });
      const pj = await p.json(); rec.adoStateStatus = p.status; rec.adoState = pj.fields?.['System.State']; if (p.status >= 400) rec.adoStateError = (pj.message || JSON.stringify(pj)).slice(0, 400);
    }
  } else rec.ado = `${ado} (untouched)`;
  if (!DRY && card) {
    const n = await fetch('https://api.notion.com/v1/comments', { method: 'POST', headers: NH, body: JSON.stringify({ parent: { page_id: card.id }, rich_text: chunks }) });
    rec.notionCommentStatus = n.status; if (n.status >= 400) rec.notionError = JSON.stringify(await n.json()).slice(0, 300);
  }
  rec.notionText = body; out.push(rec);
  console.log(ac, R.verdict, '| ADO', fixed ? `#${ado} comment ${rec.adoCommentStatus ?? 'dry'} state ${rec.adoStateStatus ?? 'dry'} ${rec.adoState ?? ''} ${rec.adoStateError ?? ''}` : `#${ado} untouched`, '| Notion comment', rec.notionCommentStatus ?? 'dry', rec.notionError ?? '');
}
if (!DRY) fs.writeFileSync(path.join(ROOT, '_sync_result.json'), JSON.stringify({ at: new Date().toISOString(), out }, null, 1));
else for (const r of out) console.log('\n---', r.ac, '\n' + r.notionText);
