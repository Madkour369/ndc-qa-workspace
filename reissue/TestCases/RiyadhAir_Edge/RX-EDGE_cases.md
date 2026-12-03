# RiyadhAir Reissue: extra edge cases (RX-EDGE-*)

- Version 1.0, authored 2026-12-02 for the RiyadhAir/KSA run on ne7 (`https://ndc-integration-stg-ne-7.azurewebsites.net/`).
- Harness: `reissue/harness/rx/edge.mjs` (run) and `edge_fix.mjs` (re-grade from the call log).
- Evidence: `reissue/evidence/riyadhair-ne7/calls.masked.jsonl` (filter on `case`).

**Source:** every case below is **INFERRED** (QC-authored edge cases, no explicit SPEC line). A FAIL is a
Product / Dev question, not a Notion bug.

**Rules for every case:**
- Chains are Eligibility → Reshop → Reprice → Exchange → Retrieve.
- Only one journey is sent per Reshop (a multi-journey Reshop is rejected).
- Bookings are voided the same day (see `reissue/riyadhair_ne7_pnr_log.md`).

## Route matrix

| ID | Booking (route type) | Steps | Expected | Result 2026-12-02 |
|---|---|---|---|---|
| RX-EDGE-RT-01 | RT KDEKH4 (round trip RUH-CAI D+30 / CAI-RUH D+37) | Reshop with only the outbound journey on D+33, then Reprice, Exchange, Retrieve | Outbound on D+33; inbound unchanged; 1 ticket | **FAIL**: Reshop 409 BUSINESS_CONFLICT "A booking with more than one journey (round trip or multi-city) cannot be changed yet." |
| RX-EDGE-RT-02 | RT | Reshop with only the inbound journey on D+40 | Inbound on D+40; outbound unchanged | **FAIL**: same 409 |
| RX-EDGE-RT-03 | RT | Reshop with both journeys | 409 "send one journey", or 200 | PASS: 409 "Changing more than one journey at a time is not supported yet. Send one journey." |
| RX-EDGE-RT-04 | RT | Reshop the outbound to D+45, after the inbound | Rejected at Reshop or Reprice | **BLOCKED**: every RT Reshop is rejected first (RT-01) |
| RX-EDGE-MC-01 | MC FTMENN (multi-city RUH-JED D+30 + JED-CAI D+33) | Change leg 2 only to D+36 | Leg 2 moved; leg 1 unchanged | **FAIL**: same 409 as RT-01 |
| RX-EDGE-MC-02 | MC | Change both legs in one Reshop | 409 "send one journey", or 200 | PASS: 409 |
| RX-EDGE-MC-03 | MC | Change leg 1 only to D+32 | Leg 1 moved; leg 2 unchanged | **FAIL**: same 409 as RT-01 |
| RX-EDGE-CONN-01 | CONN PBA5Z6 (JED-CAI via RUH, D+30) | Connecting → connecting date change to D+35 | Both segments on D+35 | PASS |
| RX-EDGE-CONN-02 | CONN (after CONN-01) | Connecting JED-CAI → direct JED-RUH D+38 (second reissue + destination change) | 1 direct segment | PASS |
| RX-EDGE-CONN-03 | X 526DT4 (direct JED-RUH) | Direct → connecting JED-CAI via RUH, D+35 | 2 segments | PASS |
| RX-EDGE-CONN-04 | X (now connecting) | Reshop only the 2nd segment (RUH-CAI) of the connecting journey | Rejected: a journey cannot be split by segment | **FAIL**: Reshop 200 with 9 RUH-CAI offers (cid 4fc44635-4633-460b-aa3f-de96fc9510c6). Exchange not sent. |

## Date / time boundaries

| ID | Booking | Steps | Expected | Result |
|---|---|---|---|---|
| RX-EDGE-DT-01 | H E4BYYK (Business, D+30) | Same date, different flight | Exchange 200; new flight on the same date | PASS |
| RX-EDGE-DT-02 | H | Change to an earlier date (D+25) | Exchange 200 on D+25 | PASS |
| RX-EDGE-DT-03 | P | Reshop to D-1 | 400 | PASS: 400 SearchCriteriaDateInPast |
| RX-EDGE-DT-04 | P | Reshop to today | No 5xx | PASS: 200 with 0 offers |
| RX-EDGE-DT-05 | P | Reshop to D+360 | No 5xx | PASS: 200 with 54 offers |

## Fare difference / penalty

| ID | Booking | Steps | Expected | Result |
|---|---|---|---|---|
| RX-EDGE-FARE-01 | G E2AGTX (5 ADT + 2 CHD + 2 INF, Lite) | Reshop D+44; classify offers by the sign of totalPayableWithoutPenalty | modifyPrice arithmetic reconciles for all signs | PASS: 24 Economy offers, 0 negative, 1 zero, 23 positive; all reconcile |
| RX-EDGE-FARE-02 | G | Exchange the zero-difference offer | Only the penalty is charged | PASS: 1552.5 SAR = 9 × 172.5 |
| RX-EDGE-FARE-03 | F RMXHMD (2 ADT, Business) | Downgrade to the cheapest Economy offer, D+44 | Negative baseDifference (or a documented forfeit); Exchange charges the Reprice total | **FAIL**: details below |
| RX-EDGE-2ND-01 | D 76LW52 (ADT+CHD, already reissued to RUH-CAI) | Second reissue with destination change → RUH-JED D+47 | 200 at every hop; same pnr; 2 tickets | PASS |

RX-EDGE-FARE-03 details:
- Reprice quoted 0 difference + 920 penalty = 920 SAR.
- Exchange for the same offer reported totalPayableWithoutPenalty 240 and totalPayable 1160 SAR.
- In the Exchange response, base 0 + tax 0 ≠ 240, and the per-passenger lines sum to 920.
- No negative difference is offered for a downgrade.

## Sequence / replay

| ID | Steps | Expected | Result |
|---|---|---|---|
| RX-EDGE-SEQ-01 | After FARE-02, Reprice another offer of the same (consumed) Reshop | 409 | PASS: 409 "Order has been updated since reshop was generated" |
| RX-EDGE-SEQ-02 | Fresh booking S2 (ZNKM2K): Reshop + Reprice for D+37, then Reshop + Reprice + Exchange to D+44, then Exchange with the D+37 Reprice | 409; booking stays on D+44 | PASS: 409 "The order changed since the quote; run the reissue reshop again." PNR voided straight after (run separately in `seq02.mjs`) |
| RX-EDGE-SEQ-03 | Replay Exchange with the same Reprice responseId after a successful Exchange (D) | 409; tickets unchanged | PASS: 409 "The order changed since the quote" |

## Identity / mixed-pax

| ID | Steps | Expected | Result |
|---|---|---|---|
| RX-EDGE-ID-01 | Eligibility with the pnr of P and the bookingToken of Q | 400/409 | PASS: 400 "PNR … is not the booking reference of this order" |
| RX-EDGE-ID-02 | Same mismatch on Reshop | 400/409 | PASS: 400 |
| RX-EDGE-PAX-01 | Reshop on 2 ADT + INF sending only 2 ADT | 400/409 | PASS: 409 "All passengers on the booking must change together" |
| RX-EDGE-PAX-02 | Reshop on 2 ADT + CHD sending 3 ADT | 400/409 | PASS: 409 |
| RX-EDGE-PAX-03 | Reshop on ADT + CHD + INF sending the infant as CHD | 400/409 | PASS: 409 |
