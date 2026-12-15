const L = await import('../lib.mjs'); const fs = await import('node:fs');
const P = fs.readFileSync(process.env.HOME + '/.ndc/gf_probe_pnrs.jsonl', 'utf8').trim().split('\n').map(JSON.parse);
const act = process.argv[2];
const post = (sel, route, body) => L.call('POST', route, { supplier: 'GulfAir', credentialsSelector: sel, ...body });
const id = (p) => ({ pnr: p.pnr, gdsPNR: p.gdsPNR, bookingToken: p.bookingToken });
const short = (r) => `${r.status} ${r.correlationId} ${JSON.stringify(r.res).slice(0, 600)}`;
if (act === 'chain') {
  const p = P.find(x => x.sel === 'UAE');
  const r = await post(p.sel, 'api/v2/FlightBooking/Retrieve', { ...id(p), surName: p.surName });
  console.log('Retrieve', r.status, 'keys', Object.keys(r.res || {}).join(','), 'gdsPNR', r.res?.gdsPNR, 'status', r.res?.bookingStatus, JSON.stringify(r.res?.tickets));
  console.log('Retrieve priceDetails', JSON.stringify(r.res?.selectedOffer?.priceDetails).slice(0, 600));
  const e = await post(p.sel, 'api/v2/Reissue/Eligibility', id(p)); console.log('Elig', short(e));
  const rs = await post(p.sel, 'api/v2/Reissue/Reshop', { ...id(p), searchCriteria: [{ origin: 'DXB', destination: 'BAH', date: L.dplus(37) }], passengers: [{ passengerTypeCode: 'ADT', count: 1 }] });
  console.log('Reshop', rs.status, rs.correlationId, 'offers', rs.res?.offers?.length, JSON.stringify(rs.res?.offers?.[0]?.modifyPrice || rs.res).slice(0, 700));
  if (rs.res?.offers?.length) { const rp = await post(p.sel, 'api/v2/Reissue/Reprice', { responseId: rs.res.responseId, selectedOfferId: rs.res.offers[0].offerId }); console.log('Reprice', rp.status, rp.correlationId, JSON.stringify(rp.res?.selectedOffer?.modifyPrice || rp.res).slice(0, 500)); }
}
if (act === 'void') for (const p of P) {
  const r = await post(p.sel, 'api/v2/FlightBooking/Retrieve', { ...id(p), surName: p.surName });
  const open = L.tickets(r.res).filter(t => t.ticketStatus !== 'Voided');
  const v = open.length ? await post(p.sel, 'api/v2/FlightBooking/Void', { ...id(p), surName: p.surName, voidTickets: open.map(t => ({ ticketStatus: t.ticketStatus, ticketNumber: t.ticketNumber, carrierCode: t.carrierCode })) }) : null;
  const r2 = await post(p.sel, 'api/v2/FlightBooking/Retrieve', { ...id(p), surName: p.surName });
  console.log(p.pnr, 'void', v?.status, v?.correlationId, JSON.stringify(v?.res).slice(0, 200), 'after', JSON.stringify(r2.res?.tickets), r2.res?.bookingStatus);
}
