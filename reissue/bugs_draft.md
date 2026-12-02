# Candidate bugs: OmanAirV17 Reissue (UAT, 2026-11-29)

**DRAFT FOR REVIEW. Nothing has been created in Azure DevOps.**

Type **Bug** = failed against a stated rule. Type **Question** = failed against an INFERRED expectation, so the owner should confirm the rule before it becomes a defect.

| ID | Type | Severity | Title | Cases |
|---|---|---|---|---|
| BUG-01 | Bug | High | A reissued OmanAirV17 booking cannot be voided with the tickets returned by Retrieve (Void 400, voidCapability = None) | TC-EXCHANGE-INT-02, FLOW-V2-RI-07 |
| BUG-02 | Bug | Low | Exchange response omits the documented voidCapability field | TC-EXCHANGE-REG-01 |
| BUG-03 | Bug | Medium | Reissue error responses expose the raw supplier SOAP request (PCC, agent and agency identifiers) | TC-REISSUE-SEC-01 |
| BUG-04 | Bug | Medium | Reshop modifyPrice does not reconcile by 1 EGP for ADT+CHD+INF Business offers (infant line total is 1 EGP above its parts) | TC-RESHOP-BIZ-12 |
| BUG-05 | Bug | Low | Reshop accepts a request without gdsPNR (HTTP 200) while Eligibility rejects the same omission with 400 | TC-RESHOP-VAL-07 |
| Q-01 | Question | Medium | Reshop accepts a return leg on a one-way booking (trip-type change is "not supported" per resolved Q8) | TC-RESHOP-NEG-10 |
| Q-02 | Question | Low | Reshop accepts a 3-leg itinerary for a one-way booking | TC-RESHOP-BND-02 |
| Q-03 | Question | Medium | Business booking is offered no Economy options in Reshop (downgrade) | TC-RESHOP-BIZ-03, TC-REISSUE-BIZ-07 |
| Q-04 | Question | Low | modifyPrice.taxesAndFees is empty although the original ticket carried taxes | TC-RESHOP-BIZ-06 |
| Q-05 | Question | Low | Reshop priceDetails shows the original fare, not the new fare, for the same flight and fare family | TC-RESHOP-BIZ-09 |
| Q-06 | Question | Low | Reshop returns no "Penalty Rule: (PenaltyType => Exchange)..." text; the change penalty appears only in modifyPrice.penalty | TC-RESHOP-BIZ-02, TC-RESHOP-BIZ-14 |

---

## BUG-01: A reissued OmanAirV17 booking cannot be voided with the tickets returned by Retrieve (Void 400, voidCapability = None)

- **Type / severity:** Bug / High
- **Cases:** TC-EXCHANGE-INT-02, FLOW-V2-RI-07

**Flow steps**

1. V2 Search -> FareConfirm -> AddPassengerDetails -> Book -> Retrieve for 1 ADT MCT->DXB D+30 (PNR IJCGSW).
2. Reissue Eligibility -> Reshop -> Reprice -> Exchange twice on the same PNR (a first reissue, then a MCT->DOH destination change).
3. V2 Retrieve: tickets lists only the current ticket 91022013784520 and voidCapability is "None".
4. V2 Void with voidTickets = [91022013784520] (all current tickets exactly as Retrieve returned them).

**Expected**

Owner decision Q22a: a reissued ticket is voidable (within the void window). Void accepts the tickets Retrieve lists, and voidCapability reflects that a void is possible.

**Actual (real UAT payloads)**

HTTP 400 NDC-INT-TEC-A0001, voidTickets: "The current OmanAir void flow cancels the whole booking. Select all current tickets; a subset, foreign or already refunded ticket cannot be processed by this flow." Void succeeded only when voidTickets was omitted (CorrelationId 3276a342-6fb2-4bb0-9dbe-b92183092724): it cancelled three tickets, 91022013784284 (original), 91022013784516 and 91022013784520, so Retrieve hides two tickets that Void treats as current. Observed after two reissues; not re-tested after a single reissue.

**CorrelationIds:** `7ae15796-9a61-47db-8416-9057b1154d89`, `c63bd8c4-9e30-4332-b79a-1b25fe344d6c`, `a797ec49-0f6b-4e3d-8867-81e6da9695da`, `02597be7-f77f-491c-9af8-79bbcc15916c`, `48a228fd-cd8e-4ba6-be79-ee7ec544e1c2`, `71563da3-e132-4096-a256-7f223d66dc56`

**Evidence:** `reissue/evidence/BUG-01_a_reissued_omanairv17_booking_cannot_be_voided_w/`

- `01_Reissue_Eligibility_request.json`
- `01_Reissue_Eligibility_response.json`
- `02_Reissue_Reshop_request.json`
- `02_Reissue_Reshop_response.json`
- `03_Reissue_Reprice_request.json`
- `03_Reissue_Reprice_response.json`
- `04_Reissue_Exchange_request.json`
- `04_Reissue_Exchange_response.json`
- `05_FlightBooking_Void_request.json`
- `05_FlightBooking_Void_response.json`
- `06_FlightBooking_Retrieve_request.json`
- `06_FlightBooking_Retrieve_response.json`
- `BUG-01_screenshot.png`

---

## BUG-02: Exchange response omits the documented voidCapability field

- **Type / severity:** Bug / Low
- **Cases:** TC-EXCHANGE-REG-01

**Flow steps**

1. Book a ticketed 1 ADT DXB->MCT booking and Retrieve it (voidCapability = FullVoidOnlyAllowed).
2. Reissue Reshop -> Reprice -> Exchange (date change D+30 -> D+37).
3. Inspect the Exchange response against Swagger ReissueExchangeResponseDto.

**Expected**

Exchange response contains voidCapability (listed in the Reissue Swagger document).

**Actual (real UAT payloads)**

HTTP 200 but the key voidCapability is absent from the Exchange body (all other documented fields are present). Retrieve after a reissue then reports voidCapability "None" (see BUG-01).

**CorrelationIds:** `609d9196-2857-40ad-abe7-1a253866ee4a`

**Evidence:** `reissue/evidence/BUG-02_exchange_response_omits_the_documented_voidcapab/`

- `01_Reissue_Exchange_request.json`
- `01_Reissue_Exchange_response.json`
- `BUG-02_screenshot.png`

---

## BUG-03: Reissue error responses expose the raw supplier SOAP request (PCC, agent and agency identifiers)

- **Type / severity:** Bug / Medium
- **Cases:** TC-REISSUE-SEC-01

**Flow steps**

1. POST api/v2/Reissue/Eligibility (or Reshop / Reprice / Exchange) with a booking that causes a supplier conflict, for example an unknown pnr or a cancelled order.
2. Read the HTTP 409 body.

**Expected**

Structured error with code and message only; no raw supplier payloads or credentials (PRD 4.4, defect themes D6 and D14).

**Actual (real UAT payloads)**

8 Reissue 409 responses in this run carry OriginalSupplierRequest / OriginalSupplierResponse with the raw supplier SOAP. The request shows the PCC, agent id, agency id and agent user. The u, p and agtpwd attributes are masked with ***. Values are masked in the saved evidence.

**CorrelationIds:** `89edf862-a635-444e-a387-50f35bd4e04e`

**Evidence:** `reissue/evidence/BUG-03_reissue_error_responses_expose_the_raw_supplier_/`

- `01_Reissue_Eligibility_request.json`
- `01_Reissue_Eligibility_response.json`
- `BUG-03_screenshot.png`

---

## BUG-04: Reshop modifyPrice does not reconcile by 1 EGP for ADT+CHD+INF Business offers (infant line total is 1 EGP above its parts)

- **Type / severity:** Bug / Medium
- **Cases:** TC-RESHOP-BIZ-12

**Flow steps**

1. Book a ticketed 1 ADT + 1 CHD + 1 INF booking DXB->MCT D+30 (PNR ICFDAU).
2. POST api/v2/Reissue/Reshop for DXB->MCT D+37 with passengers ADT 1, CHD 1, INF 1.
3. For each offer compare baseDifference + taxDifference with totalPayableWithoutPenalty, and each passenger line paxBaseAmount + paxTotalTaxAmount with paxTotalAmount.

**Expected**

baseDifference + taxDifference = totalPayableWithoutPenalty and per-passenger base + tax = paxTotalAmount, exact to 2 decimals (TC-RESHOP-BIZ-05 / BIZ-07 formulas).

**Actual (real UAT payloads)**

Offers 7, 8, 9 (Business, RBD I): baseDifference 31232 + taxDifference 3586 = 34818 but totalPayableWithoutPenalty = totalPayable = 34819. Offer 10 (RBD D): 34967 vs 34968. The infant line has paxBaseAmount 1494, paxTotalTaxAmount 0 but paxTotalAmount 1495. ADT and CHD lines reconcile. The 9-passenger Reshop (5 ADT, 2 CHD, 2 INF) reconciled.

**CorrelationIds:** `17898860-757c-43ee-92fe-fed3d937e5c3`

**Evidence:** `reissue/evidence/BUG-04_reshop_modifyprice_does_not_reconcile_by_1_egp_f/`

- `01_Reissue_Reshop_request.json`
- `01_Reissue_Reshop_response.json`
- `BUG-04_screenshot.png`

---

## BUG-05: Reshop accepts a request without gdsPNR (HTTP 200) while Eligibility rejects the same omission with 400

- **Type / severity:** Bug / Low
- **Cases:** TC-RESHOP-VAL-07

**Flow steps**

1. POST api/v2/Reissue/Reshop with supplier, credentialsSelector, pnr, bookingToken, searchCriteria and passengers but no gdsPNR.
2. Compare with POST api/v2/Reissue/Eligibility without gdsPNR (TC-ELIG-VAL-04).

**Expected**

HTTP 400 in the existing validation envelope naming gdsPNR (as Eligibility does: NDC-INT-TEC-A0001 "GdsPNR is required").

**Actual (real UAT payloads)**

Reshop returned HTTP 200 with 12 offers. Swagger marks gdsPNR as optional, so the contract and the Eligibility behaviour disagree.

**CorrelationIds:** `83592d7d-2bea-4655-b38e-ad6400fb1a7a`

**Evidence:** `reissue/evidence/BUG-05_reshop_accepts_a_request_without_gdspnr_http_200/`

- `01_Reissue_Reshop_request.json`
- `01_Reissue_Reshop_response.json`
- `BUG-05_screenshot.png`

---

## Q-01: Reshop accepts a return leg on a one-way booking (trip-type change is "not supported" per resolved Q8)

- **Type / severity:** Question / Medium
- **Cases:** TC-RESHOP-NEG-10

**Flow steps**

1. Ticketed one-way DXB->MCT booking.
2. POST Reshop with searchCriteria [DXB->MCT 2027-01-05, MCT->DXB 2027-01-12].

**Expected**

Rejected (400 or 409) because a journey-type change is not supported (analysis Q8). INFERRED expectation.

**Actual (real UAT payloads)**

HTTP 200 with 15 round-trip offers (each offer has 2 journeys). Needs the owner to confirm whether round-trip reshop of a one-way ticket is intended.

**CorrelationIds:** `a0326e06-3461-4743-a970-75d9a684a585`

**Evidence:** `reissue/evidence/Q-01_reshop_accepts_a_return_leg_on_a_one_way_booking/`

- `01_Reissue_Reshop_request.json`
- `01_Reissue_Reshop_response.json`
- `Q-01_screenshot.png`

---

## Q-02: Reshop accepts a 3-leg itinerary for a one-way booking

- **Type / severity:** Question / Low
- **Cases:** TC-RESHOP-BND-02

**Flow steps**

1. Ticketed one-way DXB->MCT booking.
2. POST Reshop with three searchCriteria entries (DXB->MCT, MCT->DOH, DOH->DXB).

**Expected**

Rejected (400 or 409); multi-city is out of scope. INFERRED expectation.

**Actual (real UAT payloads)**

HTTP 200 with 11 offers of 3 journeys each.

**CorrelationIds:** `7d4eca09-0c80-4862-8a59-2b6a55c9aa57`

**Evidence:** `reissue/evidence/Q-02_reshop_accepts_a_3_leg_itinerary_for_a_one_way_b/`

- `01_Reissue_Reshop_request.json`
- `01_Reissue_Reshop_response.json`
- `Q-02_screenshot.png`

---

## Q-03: Business booking is offered no Economy options in Reshop (downgrade)

- **Type / severity:** Question / Medium
- **Cases:** TC-RESHOP-BIZ-03, TC-REISSUE-BIZ-07

**Flow steps**

1. Ticketed 1 ADT Business booking DXB->MCT D+30.
2. POST Reshop DXB->MCT D+37 for 1 ADT.
3. Compare with V2 Search for the same date, which sells Economy.

**Expected**

At least one Economy offer (analysis Q7: cabin and RBD changes, upgrade and downgrade). INFERRED expectation.

**Actual (real UAT payloads)**

HTTP 200 with 4 offers, all BUSINESS. TC-REISSUE-BIZ-07 (residual value on a lower fare) was therefore BLOCKED: no downgrade offer to test.

**CorrelationIds:** `673e65d7-7ea9-47b4-a4f7-3a2fa43553e8`

**Evidence:** `reissue/evidence/Q-03_business_booking_is_offered_no_economy_options_i/`

- `01_Reissue_Reshop_request.json`
- `01_Reissue_Reshop_response.json`
- `Q-03_screenshot.png`

---

## Q-04: modifyPrice.taxesAndFees is empty although the original ticket carried taxes

- **Type / severity:** Question / Low
- **Cases:** TC-RESHOP-BIZ-06

**Flow steps**

1. Retrieve the original booking (taxes YQ 2223, AE 1121, F6 748, TP 75, ZR 75 = 4242 EGP).
2. POST Reshop DXB->MCT D+37.
3. Read offers[].modifyPrice.taxesAndFees and modifyPrice.passengerFareBreakdown[].taxesAndFees.

**Expected**

Original ticket taxes credited as negative amounts per code (case example). INFERRED expectation.

**Actual (real UAT payloads)**

taxesAndFees is empty on modifyPrice and on each passenger line; the difference is expressed only as taxDifference (0 on a same-fare date change, 1793 on the Business upgrade).

**CorrelationIds:** `b3715d4a-36bf-401c-90b4-24b98965f5c4`

**Evidence:** `reissue/evidence/Q-04_modifyprice_taxesandfees_is_empty_although_the_o/`

- `01_Reissue_Reshop_request.json`
- `01_Reissue_Reshop_response.json`
- `Q-04_screenshot.png`

---

## Q-05: Reshop priceDetails shows the original fare, not the new fare, for the same flight and fare family

- **Type / severity:** Question / Low
- **Cases:** TC-RESHOP-BIZ-09

**Flow steps**

1. Ticketed 1 ADT Economy Comfort booking, original total 11116 EGP.
2. POST Reshop DXB->MCT D+37, then V2 Search for the same route, date and passenger.
3. Match flights by number, departure time and RBD.

**Expected**

Reshop priceDetails equals the V2 Search price of the same flight and fare family (the case says to record whether it is the full new fare). INFERRED expectation.

**Actual (real UAT payloads)**

All 4 Economy offers show priceDetails.totalAmount 11116 (the original price); V2 Search prices the same flights at 11011.22 (Comfort) and 15165.41 (Flex). A lower new fare is silently treated as the old fare (no residual shown).

**CorrelationIds:** `b3715d4a-36bf-401c-90b4-24b98965f5c4`, `2760f8ee-9099-4fda-b1f5-e5c9d4ff6d45`

**Evidence:** `reissue/evidence/Q-05_reshop_pricedetails_shows_the_original_fare_not_/`

- `01_Reissue_Reshop_request.json`
- `01_Reissue_Reshop_response.json`
- `02_FlightSearch_Search_request.json`
- `02_FlightSearch_Search_response.json`
- `Q-05_screenshot.png`

---

## Q-06: Reshop returns no "Penalty Rule: (PenaltyType => Exchange)..." text; the change penalty appears only in modifyPrice.penalty

- **Type / severity:** Question / Low
- **Cases:** TC-RESHOP-BIZ-02, TC-RESHOP-BIZ-14

**Flow steps**

1. POST Reshop DXB->MCT D+37 on a ticketed Economy Comfort booking.
2. Read priceClasses[].rulesAndPenalties and offers[].modifyPrice.penalty.

**Expected**

Penalty text in the existing rulesAndPenalties format (analysis Q15). INFERRED expectation.

**Actual (real UAT payloads)**

rulesAndPenalties holds only marketing lines ("Change: Fees Apply"); the amount is only in modifyPrice.penalty (2989 EGP Economy Comfort, 0 Business). TC-RESHOP-BIZ-14 was BLOCKED because the fare rules give no numeric penalty to compare.

**CorrelationIds:** `b3715d4a-36bf-401c-90b4-24b98965f5c4`

**Evidence:** `reissue/evidence/Q-06_reshop_returns_no_penalty_rule_penaltytype_excha/`

- `01_Reissue_Reshop_request.json`
- `01_Reissue_Reshop_response.json`
- `Q-06_screenshot.png`

---

## Observations (cases that passed or were allowed either way)

- **Stale repriced ids are accepted**: After a newer Reshop on the same PNR, Exchange with the ids from an earlier Reprice returned 200 and issued the earlier itinerary (MCT->DXB D+37) instead of rejecting it as stale. The case allows either behaviour; it is worth a decision (defect theme D4 / FR-17). (TC-EXCHANGE-NEG-05)
- **Reprice ignores the responseId**: Reprice with an unknown responseId, or with the responseId of a different Reshop, still prices the offer from the offerId alone (HTTP 200). (TC-REPRICE-NEG-01, TC-REPRICE-NEG-04)
- **Charged amount vs priceDetails**: Exchange selectedOffer.priceDetails.totalAmount is the full fare (11116 EGP on the date-change chain) while the amount charged is modifyPrice.totalPayable (2989 EGP, the change penalty). Reshop priceDetails of equal-fare offers also shows 11116. (TC-EXCHANGE-BIZ-02, TC-RESHOP-BIZ-09)
- **Held booking Eligibility is false**: Eligibility on a held (unticketed) booking returned isChangeable = false. The owner decision in the README says Eligibility returns true today; Reshop on the same held booking is rejected with 409. (TC-ELIG-NEG-01)
- **Retrieve after Void is 409**: A voided order returns HTTP 409 "Order Canceled" on Retrieve, Eligibility, Reshop and Exchange. Retrieve does not show voided tickets (TC-REISSUE-REG-03 expected tickets to be shown as voided). (TC-REISSUE-REG-03, TC-ELIG-NEG-02, TC-RESHOP-NEG-02, TC-EXCHANGE-NEG-04)
- **Lenient Reshop inputs**: Reshop accepts an itinerary identical to the booked one (200 with offers), lowercase airport codes, a date without time, and an unknown airport XXX (200, offers []). Same-day and D+361 dates return 200. None is a 500. (TC-RESHOP-NEG-11, VAL-10, BND-05, BND-07, BND-08, NEG-14)
- **Reshop with another booking identifiers**: Reshop with the pnr of booking A and the gdsPNR/bookingToken of booking B returned 200. Both bookings were 1 ADT Economy, so the run cannot show which booking the offers were built from. (TC-RESHOP-NEG-17, TC-RESHOP-SEC-04)
- **Hold works on UAT**: The single Hold probe returned 200, so no Hold-dependent case was marked BLOCKED. Hold -> PnrReprice -> BookAfterHold -> reissue also completed. (TC-REISSUE-REG-02, FLOW-V2-RI-02)
- **Transient supplier lock**: Retrieve right after Book of the 9-passenger booking returned 409 "PNR currently being Updated - please Retry again"; the next Retrieve succeeded. (ARRANGE-G)
- **Two-minute gap before Exchange**: Exchange two minutes after Reprice succeeded. The 30-minute expiry was not tested (approved scope). (FLOW-V2-RI-08, TC-EXCHANGE-BND-03)
- **Cases not executed**: BLOCKED: partly flown booking (NEG-04), no downgrade offer (BIZ-07), no numeric fare-rule penalty to compare (BIZ-14), no paid ancillary/seat booking (BIZ-10, BIZ-11), AegeanV21 and Ajet flows (FLOW-09, FLOW-10, out of the OmanAirV17-only scope).
