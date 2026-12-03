// Stage 1: create the test bookings (idempotent: existing keys are skipped). HOLD2 is created in b4.
import { book, MAIN, B_RT, ECO, BUS, st, save } from './cfg.mjs';
const M = [MAIN.o, MAIN.d, 30];
const plan = [
  ['B', { pax: { ADT: 1 }, legs: [[B_RT.o, B_RT.d, 30]], purpose: 'Exchange validations, stale ids, destination change RUH-DXB -> RUH-CAI, void after reissue' }],
  ['C', { pax: { ADT: 1, CHD: 1, INF: 1 }, legs: [M], purpose: 'ADT+CHD+INF Reshop pricing; then AC-03 full chain (EXCHANGE-POS-02, FLOW-03)' }],
  ['D', { pax: { ADT: 1, CHD: 1 }, legs: [M], purpose: 'ADT+CHD Reshop; combined date+destination exchange with 2-minute gap' }],
  ['E', { pax: { ADT: 1, INF: 1 }, legs: [M], purpose: 'ADT+INF Reshop, negative hops, AC-03 infant cases (NEG-08/09, EXCHANGE-BIZ-01)' }],
  ['F', { pax: { ADT: 2 }, legs: [M], purpose: '2 ADT Reshop, AC-03 NEG-05, Economy -> Business upgrade exchange' }],
  ['G', { pax: { ADT: 5, CHD: 2, INF: 2 }, legs: [M], purpose: '9 passengers (5 ADT, 2 CHD, 2 INF) exchange' }],
  ['H', { pax: { ADT: 1 }, legs: [M], cabin: BUS, purpose: 'Business booking: downgrade Reshop' }],
  ['V', { pax: { ADT: 1 }, legs: [M], fam: 'Lite', purpose: 'Economy Lite, never reissued: Void regression + voided-booking negatives; Lite eligibility' }],
  ['HOLD1', { pax: { ADT: 1 }, legs: [M], mode: 'Hold', purpose: 'Held (never ticketed): Eligibility/Reshop negatives, then CancelAfterHold' }],
  ['P', { pax: { ADT: 2, INF: 1 }, legs: [M], purpose: 'AC-03 TC-REISSUE-BIZ-02 (2 ADT + 1 INF, no split)' }],
  ['Q', { pax: { ADT: 2, CHD: 1 }, legs: [M], purpose: 'AC-03 TC-REISSUE-BIZ-08 (2 ADT + 1 CHD, ticket count)' }],
  ['RT', { pax: { ADT: 1 }, legs: [['RUH', 'CAI', 30], ['CAI', 'RUH', 37]], routeType: 'round-trip direct', purpose: 'Edge: outbound-only, inbound-only, both-legs change (3 consecutive reissues)' }],
  ['MC', { pax: { ADT: 1 }, legs: [['RUH', 'JED', 30], ['JED', 'CAI', 33]], routeType: 'multi-city (leg 2 connecting via RUH)', purpose: 'Edge: change leg 2 only, then both legs' }],
  ['CONN', { pax: { ADT: 1 }, legs: [['JED', 'CAI', 30]], stops: 1, routeType: 'one-way connecting (1 stop via RUH)', purpose: 'Edge: connecting date change; connecting -> direct' }],
  ['X', { pax: { ADT: 1 }, legs: [['JED', 'RUH', 30]], stops: 0, routeType: 'one-way direct', purpose: 'Edge: direct -> connecting (JED-RUH -> JED-CAI via RUH)' }],
];
for (const [key, p] of plan) { await book(key, { routeType: 'one-way direct', ...p }); }
save();
console.log('arrange failures:', JSON.stringify(st.meta.arrangeFail || {}));
