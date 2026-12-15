# 79419_TC-REPRICE-POS-01 - TC-REPRICE-POS-01 - Repricing the first Reshop offer returns a new responseId and the selected offer with priceDetails

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-REPRICE-POS-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SLIJTW (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Positive | new responseId and selectedOffer.priceDetails | PASS | reshop 5e5fbc31-9743-416f-9039-a58c7b4f0221 / reprice e5a13b4e-c719-470d-952e-2832c1650fe2; priceDetails true |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1395 | a377dd95-5102-4725-a20a-fe83aacc164b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5547 | c83a7a7d-30b0-4f64-a822-ddd123bf6c3d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 166 | b30927cc-c961-477c-91b3-1b7d383dbe91 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40657 | 6bbe7ad3-416c-4f5d-9da3-d347f1da45c3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9791 | 2b959697-5179-4c73-9f51-702b5039d7f0 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12617 | 0fb51072-e430-4cb3-af7d-0984b609913c | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8496 | 6e1f1da4-e095-4cf9-93b5-cf6224fd0234 | 07_Reprice_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SLIJTW / gdsPNR "" (Book, UAE); tickets GF-722137052337(Booked)
- cleanup SLIJTW: Void 200 cid b4da930f-52f8-4d70-b71c-645cee43330e ["722137052337:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
