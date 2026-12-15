# AC-BUG-10 - Round trip: outbound moved after the inbound is accepted and priced; both-leg Reshop returns 200 with 0 offers

- Retest date: 2026-12-15, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: FAIL**
- out-of-order (both legs, outbound D+45 after inbound D+37): HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 201: Supplier Error - UNABLE TO PROCESS SHOPPING: Invalid origin/destination, 0 offers; outbound only D+45: HTTP 200, 39 offers, Reprice HTTP 200; both legs D+34/D+41: HTTP 200, 0 offers
- PNRs: 9ECEGN (voided)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | c0f3db86-ca40-4dfb-b1a8-7f25d32bb9da | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 53c2d5c3-f9ca-4c88-8130-171e0c67860f | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 9fbc6313-7a10-4d38-ae76-a218324d278b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 9caee7cc-b56c-4074-af38-ef00feb1dd73 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | a88b19ac-7e2b-4b33-91f5-c5ff1ad65620 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4b95610f-42d8-427d-a3a3-91bf42c2e04f | 06_Eligibility_req_res.json |
| 7 | Reshop_OutboundAfterInbound | POST api/v2/Reissue/Reshop | 409 | c0daf609-e1a0-438f-a9f8-334d6e48c7d4 | 07_Reshop_OutboundAfterInbound_req_res.json |
| 8 | Reshop_OnlyOutbound_D+45 | POST api/v2/Reissue/Reshop | 200 | 7ffe2043-5d7d-42f2-adb6-c5123fab983a | 08_Reshop_OnlyOutbound_D+45_req_res.json |
| 9 | Reprice_OnlyOutbound | POST api/v2/Reissue/Reprice | 200 | 4ed04d45-996d-4d32-92f3-dc3d8961682d | 09_Reprice_OnlyOutbound_req_res.json |
| 10 | Reshop_Control_OutboundOnly_D+33_InOrder | POST api/v2/Reissue/Reshop | 200 | 3cf3f42c-5f46-404c-88a2-0258cb72232a | 10_Reshop_Control_OutboundOnly_D+33_InOrder_req_res.json |
| 11 | Reshop_BothLegs | POST api/v2/Reissue/Reshop | 200 | f5afef83-de93-413c-a45f-f367b012dd13 | 11_Reshop_BothLegs_req_res.json |

## Observations

- booked offer 14260.8 EGP ECONOMY S PROMO: SM479 CAI-JED 2027-01-14T22:40:00 | SM476 JED-CAI 2027-01-21T10:10:00
- PNR 9ECEGN / gdsPNR 
- control (outbound only to D+33, still before the inbound D+37): HTTP 200, 44 offers
- cleanup 9ECEGN: Void 200 cid 80fcb0d2-d0dd-4114-9fca-ee1ed34b1c87; tickets after: none; VOIDED

## QC grading note

QC: not fixed. (a) Both legs out of order (outbound 2027-01-29 after inbound 2027-01-21): 409 NDC-INT-UNC-Z9999 "201: Supplier Error - UNABLE TO PROCESS SHOPPING: Invalid origin/destination" (correct). But moving ONLY the outbound to 2027-01-29, after the booked inbound JED-CAI 2027-01-21, is now accepted: Reshop 200 with 39 offers (CAI-JED 2027-01-29) and Reprice 200 (totalPayable 962.8 EGP). On 2026-12-13 the same request was rejected with 409 BUSINESS_CONFLICT; the developer removed the API order check for AirCairo and the supplier does not reject it when only the changed journey is sent, so this part regressed. Control: outbound only to 2027-01-17 (before the inbound) → 200, 44 offers (correct). (b) Both legs in order (2027-01-18 / 2027-01-25) → 200 with 0 offers and no error (unchanged; developer comment says supplier side).
