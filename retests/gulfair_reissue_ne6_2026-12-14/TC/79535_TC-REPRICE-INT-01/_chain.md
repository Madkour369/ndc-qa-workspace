# 79535_TC-REPRICE-INT-01 - TC-REPRICE-INT-01 - Reshop responseId and offerId are accepted by Reprice

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Integration; #66441 test cases: TC-REPRICE-INT-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYOZCT (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Integration | HTTP 200 with selectedOffer | PASS | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1362 | 9858321a-8ab7-400f-95ed-6011e42ecbbf | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5116 | d58a5089-c5fc-4f4d-86df-7463f72e695b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 201 | 92b96181-4814-4d85-9049-f25235091dd2 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41420 | add2d093-8d8d-4951-9fbd-e5e55e00656d | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10097 | 581dd911-3896-4bc1-b644-bde5bc21d9e3 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11921 | 7de385a9-dab6-47af-aa83-525b7e78269f | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8343 | ac539d8f-11ac-4a4e-8461-0975bb0af6d5 | 07_Reprice_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYOZCT / gdsPNR "" (Book, UAE); tickets GF-722137052535(Booked)
- cleanup OYOZCT: Void 200 cid 08487ea4-8308-415b-9f1c-5c33f88154da ["722137052535:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
