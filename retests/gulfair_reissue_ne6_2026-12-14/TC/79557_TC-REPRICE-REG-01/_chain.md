# 79557_TC-REPRICE-REG-01 - TC-REPRICE-REG-01 - Reprice response keeps the documented fields

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Regression; #66441 test cases: TC-REPRICE-REG-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYFYDI (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Regression | documented fields present | PASS | missing top -, selectedOffer -; keys responseId,supplier,journeys,flightSegments,priceClasses,baggageDetails,selectedOffer |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1426 | 4fd977f1-84f8-4b47-b750-d08070f9fc9d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5167 | 29a94e25-b9a1-4daf-a1ff-ffe6090419ee | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 198 | df0d0c98-c64a-4e30-9f62-49c7b541d0eb | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41699 | 4640dbb8-e085-4e79-9d6e-502fd43c376b | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9317 | 48dd841e-5ae5-4642-a56a-8d7e92982fcd | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12464 | 53a2a0ae-f6d0-47ac-bd1b-3ede1cb888a5 | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9251 | 72585a1b-21d7-4b2b-b835-af3392f8fdf0 | 07_Reprice_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYFYDI / gdsPNR "" (Book, UAE); tickets GF-722137052435(Booked)
- cleanup OYFYDI: Void 200 cid d737b7b4-4656-433a-9935-ff01c43f3f32 ["722137052435:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
