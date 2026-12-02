import fs from 'node:fs';
import * as L from './lib.mjs';
const st = L.loadState();
const log = fs.readFileSync(process.env.NDC_LOG,'utf8').trim().split('\n').map(l=>JSON.parse(l));
const V = st.bookings.V;
// find V's void call and the post-void calls by pnr in request bodies
const forV = log.filter(c => JSON.stringify(c.req||'').includes(V.pnr));
const vi = log.findIndex(c => c.route.endsWith('FlightBooking/Void') && JSON.stringify(c.req||'').includes(V.pnr)); const voidc = log[vi]; const post = log.slice(vi+1, vi+12);
const afterV = post;
const elig = afterV.find(c=>c.route.endsWith('Reissue/Eligibility')), rsh = afterV.find(c=>c.route.endsWith('Reissue/Reshop'));
const retr = afterV.filter(c=>c.route.endsWith('FlightBooking/Retrieve'));
const exch = post.find(c=>c.route.endsWith('Reissue/Exchange'));
console.log('void', voidc.status, JSON.stringify(voidc.res).slice(0,200));
console.log('elig', elig.status, 'reshop', rsh.status, 'exch', exch.status, 'retrieves', retr.map(r=>r.status));
const msg = (c)=> `${c.res?.ErrorCode} ${JSON.stringify(c.res?.Context||'').slice(0,100)}`;
const set=(id,status,note,ev,inf)=>{ st.results[id]={id,status,note,cids:ev.map(c=>c.correlationId),inferredFail:inf}; if(status==='FAIL'){st.failCalls=st.failCalls||{}; st.failCalls[id]=ev.map(c=>L.mask(c));} console.log(`[${status}] ${id} :: ${note}`); };
const voidedOk = voidc.status===200 && voidc.res?.voided===true;
st.bookings.V.rec.voided = voidedOk; st.bookings.V.rec.finalStatus = voidedOk ? 'Voided (Void 200 voided:true; Retrieve now returns 409 Order Canceled)' : `Void ${voidc.status}`; st.bookings.V.rec.bookingStatus='409 Order Canceled on Retrieve'; st.bookings.V.rec.tickets = (voidc.res?.voidedTickets||[]).map(t=>`${t.ticketNumber}(${t.ticketStatus})`);
set('TC-REISSUE-REG-03', voidedOk?'PASS':'FAIL', `Void of never-reissued ticket: HTTP ${voidc.status} voided=${voidc.res?.voided}, tickets ${(voidc.res?.voidedTickets||[]).map(t=>t.ticketNumber+'/'+t.ticketStatus)}. Observation: Retrieve after Void returns HTTP ${retr[0].status} (${msg(retr[0])}) instead of showing voided tickets`, [voidc,retr[0]]);
set('TC-ELIG-NEG-02', elig.status===409?'PASS':'FAIL', `voided booking: Eligibility HTTP ${elig.status} (${msg(elig)})`, [elig]);
set('TC-RESHOP-NEG-02', rsh.status===409?'PASS':'FAIL', `voided booking: Reshop HTTP ${rsh.status} (${msg(rsh)})`, [rsh]);
set('TC-EXCHANGE-NEG-04', exch.status===409?'PASS':'FAIL', `Exchange with ids minted before Void rejected HTTP ${exch.status} (${msg(exch)}); no tickets issued (order canceled)`, [exch]);
L.saveState(st);

