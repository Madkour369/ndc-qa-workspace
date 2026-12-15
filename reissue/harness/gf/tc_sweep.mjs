// Final cleanup sweep for the standalone TC run: every booking in ~/.ndc/gf_ne6_tc_state_w*.json that is not voided is
// retrieved; a never-exchanged booking whose tickets are still Booked gets one Void attempt. Writes tc_cleanup_sweep.log
// and _tc_active_pnrs.json in the evidence root. Credentials: NDC_API_KEY from env; bookingToken never printed.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import crypto from 'node:crypto';
const ROOT = path.resolve(process.argv[2] || '../../../retests/gulfair_reissue_ne6_2026-12-14');
const BASE = (process.env.NDC_BASE || 'https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/').replace(/\/?$/, '/');
const KEY = process.env.NDC_API_KEY; if (!KEY) throw new Error('NDC_API_KEY not set');
const post = async (route, body) => { const cid = crypto.randomUUID(); const t0 = Date.now(); try { const r = await fetch(BASE + route, { method: 'POST', headers: { 'x-api-key': KEY, 'Client-Id': 'NDC-Core', 'Content-Type': 'application/json', CorrelationId: cid }, body: JSON.stringify(body), signal: AbortSignal.timeout(120000) }); const txt = await r.text(); let j; try { j = JSON.parse(txt); } catch { j = txt; } return { status: r.status, res: j, cid, ms: Date.now() - t0 }; } catch (e) { return { status: 0, res: String(e.message), cid, ms: Date.now() - t0 }; } };
const err = r => typeof r.res === 'object' ? `${r.res?.ErrorCode || ''} ${(r.res?.Context || []).map(c => c.Value).join(' | ')}`.slice(0, 200) : String(r.res).slice(0, 200);
const files = fs.readdirSync(path.join(os.homedir(), '.ndc')).filter(f => new RegExp(process.env.SWEEP_FILES || '^gf_ne6_tc_state_w').test(f)); // SWEEP_FILES: optional regex (2026-12-15 retest)
const lines = [], active = [];
for (const f of files) {
  const S = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.ndc', f), 'utf8'));
  for (const bk of Object.values(S.bookings || {})) {
    if (bk.voided) continue;
    const base = { supplier: 'GulfAir', credentialsSelector: bk.sel || 'UAE', pnr: bk.pnr, gdsPNR: bk.gdsPNR || '', bookingToken: bk.bookingToken, surName: bk.surName || 'Automation' };
    const rt = await post('api/v2/FlightBooking/Retrieve', base);
    const tk = rt.status === 200 ? Object.values(rt.res?.ticketsList || rt.res?.tickets || {}).flat() : [];
    const tks = tk.map(t => `${t.ticketNumber}(${t.ticketStatus})`).join(',');
    let act = `Retrieve ${rt.status} cid ${rt.cid} ${rt.status === 200 ? tks : err(rt)}`; let still = rt.status === 200 && tk.some(t => !/void|cancel|refund/i.test(t.ticketStatus));
    if (still && (process.env.SWEEP_VOID_ALL || (!bk.exchanged && tk.every(t => /booked/i.test(t.ticketStatus))))) { // SWEEP_VOID_ALL: one Void attempt on every active booking
      const v = await post('api/v2/FlightBooking/Void', { ...base, voidTickets: tk.map(t => ({ ticketStatus: t.ticketStatus, ticketNumber: t.ticketNumber, carrierCode: t.carrierCode || 'GF' })) });
      act += `; Void ${v.status} cid ${v.cid} ${v.status === 200 ? JSON.stringify(v.res?.voidedTickets?.map(x => x.ticketNumber + ':' + x.ticketStatus)) : err(v)}`;
      if (v.status === 200 && v.res?.voided) still = false;
    }
    const line = `${bk.case} ${bk.pnr} ${bk.exchanged ? 'exchanged' : 'not-exchanged'} ${still ? 'ACTIVE' : 'CLOSED'} | ${act}`; lines.push(line); console.log(line);
    if (still) active.push({ pnr: bk.pnr, case: bk.case, sel: bk.sel || 'UAE', exchanged: !!bk.exchanged, tickets: tks, retrieveCid: rt.cid });
  }
}
fs.writeFileSync(path.join(ROOT, 'tc_cleanup_sweep.log'), `# TC cleanup sweep ${new Date().toISOString()} (${BASE})\n` + lines.join('\n') + '\n');
fs.writeFileSync(path.join(ROOT, '_tc_active_pnrs.json'), JSON.stringify({ at: new Date().toISOString(), active }, null, 1));
console.log(`checked ${lines.length}, still active ${active.length}`);
