// Re-grade edge results with the evidence read from the call log (no new API calls).
import { st, runCase, PASS, FAIL, BLOCKED, save } from './cfg.mjs';
const LIM = 'Reshop 409 NDC-INT-UNC-Z9999 BUSINESS_CONFLICT "A booking with more than one journey (round trip or multi-city) cannot be changed yet."';
for (const [id, what] of [['RX-EDGE-RT-01', 'RT outbound-only change'], ['RX-EDGE-RT-02', 'RT inbound-only change'], ['RX-EDGE-MC-01', 'multi-city leg-2-only change'], ['RX-EDGE-MC-03', 'multi-city leg-1-only change']])
  await runCase(st, id, async () => FAIL(`${what} (one journey sent, as required): ${LIM} Round-trip and multi-city bookings cannot be reissued at all on ne7.`, { inferred: true }));
await runCase(st, 'RX-EDGE-RT-04', async () => BLOCKED(`outbound-after-inbound rule cannot be reached: every Reshop on a round-trip booking is rejected first (${LIM})`));
await runCase(st, 'RX-EDGE-FARE-03', async () => FAIL('Business -> Economy downgrade D+44 (F, 2 ADT): Reprice quoted baseDifference 0, totalPayableWithoutPenalty 0, penalty 920, totalPayable 920 SAR (cid 7a6ca3f4-7b9c-402a-a1ff-8c61a63a8f88). Exchange 200 for the same offer reports totalPayableWithoutPenalty 240 and totalPayable 1160 SAR while baseDifference 0 + taxDifference 0, and the per-pax lines still sum to 920 (cid c85c838a-eb72-4f78-9eef-c17ca14933df). The amount committed differs from the quote, and the Exchange modifyPrice does not reconcile. The downgrade gives no negative difference (no residual refund): base difference floored at 0.', { inferred: true }));
st.observations ||= {};
st.observations['TC-EXCHANGE-BIZ-01'] = 'Exchange response for E (ADT+INF) has selectedOffer.modifyPrice = null (cid cddd1ffb-f209-4d8f-a213-30808897da28); Reprice had totalPayable 0. Other Exchanges return modifyPrice.';
save(); console.log('edge_fix done');
