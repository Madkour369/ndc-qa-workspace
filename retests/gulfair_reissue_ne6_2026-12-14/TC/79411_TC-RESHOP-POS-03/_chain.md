# 79411_TC-RESHOP-POS-03 - TC-RESHOP-POS-03 - Origin change returns offers from the new origin

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RESHOP-POS-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SHRZMG (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Positive | HTTP 200 with a responseId and at least one offer | PASS | HTTP 200; 17 offers |
| 2 | Reshop | Positive | offers depart from the new origin AUH | PASS | 17/17 offers AUH-BAH |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1830 | 21050d11-7a89-40b2-b3bb-4f7d184cfcc4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5065 | 782cbc1a-588f-4e9d-82ea-6c4ca04e4000 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 196 | d9821286-6256-4776-97a0-dc3869421d27 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42158 | c21d32d0-805b-45a8-a1d5-f6a8b2dea966 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9744 | 9620ce38-fcc5-4624-b716-b15cea030800 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10284 | 09a35a32-05eb-4c82-bd8f-21dfd8559b9d | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SHRZMG / gdsPNR "" (Book, UAE); tickets GF-722137052331(Booked)
- cleanup SHRZMG: Void 200 cid 1e241880-b100-4514-bf53-f6e937bd219d ["722137052331:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
