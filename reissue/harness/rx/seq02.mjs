// RX-EDGE-SEQ-02: Exchange with a Reprice minted BEFORE another Exchange changed the order -> expect 409, booking unchanged. Then void the PNR.
import { L, st, book, bk, runCase, PASS, FAIL, main, ECO, pick, tk, retr, segs, errOf, save, note } from './cfg.mjs';
const S = await book('S2', { purpose: 'RX-EDGE-SEQ-02 (stale Reprice after an Exchange)' }); if (!S) process.exit(1);
const eco = (res) => pick(res, { cabin: ECO })[0];
L.setCase('RX-EDGE-SEQ-02');
const rs1 = await L.reshopFor(S, main(37)); const rp1 = await L.reprice({ responseId: rs1.res.responseId, selectedOfferId: eco(rs1.res).offerId });
const rs2 = await L.reshopFor(S, main(44)); const rp2 = await L.reprice({ responseId: rs2.res.responseId, selectedOfferId: eco(rs2.res).offerId });
const ex2 = await L.exchange({ responseId: rp2.res.responseId, selectedOfferId: rp2.res.selectedOffer.offerId });
note('S2', `Exchange to D+44 ${ex2.status} (${ex2.correlationId})`);
const mid = await retr(S);
const ex1 = await L.exchange({ responseId: rp1.res.responseId, selectedOfferId: rp1.res.selectedOffer.offerId });
const after = await retr(S);
if (ex1.status === 200) note('S2', `stale Exchange ACCEPTED (${ex1.correlationId})`);
const unchanged = JSON.stringify(segs(after.res)) === JSON.stringify(segs(mid.res)) && tk(after).length === tk(mid).length;
await runCase(st, 'RX-EDGE-SEQ-02', async () => ex2.status === 200 && ex1.status >= 400 && ex1.status < 500 && unchanged
  ? PASS(`Exchange with a Reprice minted before another Exchange (D+44) rejected ${ex1.status} ${errOf(ex1)}; Retrieve still ${segs(after.res).join(' | ')}`)
  : FAIL(`first Exchange ${ex2.status}; stale Exchange ${ex1.status} ${errOf(ex1)}; Retrieve ${segs(after.res).join(' | ')}; unchanged=${unchanged}`, { ev: [rp1, ex2, ex1, after], inferred: true }));
// void immediately
L.setCase('CLEANUP-S2'); const cur = await retr(S); const t = tk(cur).filter(x => x.ticketStatus !== 'Voided');
const v = await L.voidTickets({ ...L.idOf(S), surName: S.surName, voidTickets: t.map(x => ({ ticketStatus: x.ticketStatus, ticketNumber: x.ticketNumber, carrierCode: x.carrierCode })) });
const va = await retr(S); const vs = (v.res?.voidedTickets || []).map(x => x.ticketStatus);
S.voided = v.status === 200 && v.res?.voided === true; S.voidCid = v.correlationId; S.voidNote = `(Void ${v.status}, ${t.length} tickets; Void reports ${[...new Set(vs)].join('/')}; Retrieve after ${va.status})`;
S.bookingStatus = va.status === 200 ? va.res.bookingStatus : `Retrieve ${va.status} ${errOf(va).slice(0, 50)}`; S.tickets = (S.tickets || []).map(x => ({ ...x, s: S.voided ? 'Voided (Void 200)' : x.s }));
note('S2', `cleanup void ${v.status} (${v.correlationId})`); save();
console.log('S2', S.pnr, 'void', v.status, S.voidNote);
