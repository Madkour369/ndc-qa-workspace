# 79455_TC-RESHOP-BND-05 - TC-RESHOP-BND-05 - A new date of today (same-day change) is handled

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-RESHOP-BND-05; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYENKY (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Boundary | A new date of today (same-day change) is handled | PASS | HTTP 200; 12 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1439 | 80758e51-97ec-41d4-b911-a9f2b788fe69 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4919 | 6af65a49-65f0-4f05-8f09-c00a6c0a3386 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 159 | 17390480-74a5-4297-acb6-3fec7bbadb92 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39150 | 80b072b3-19df-4d24-8892-674ed7a91622 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9801 | a95fed40-0740-4d0a-a5bc-7bdee3a6984a | 05_Retrieve_req_res.json |
| 6 | Reshop_BND-05 | POST api/v2/Reissue/Reshop | 200 | 15064 | 2c766cc2-e4d9-4ef2-968f-92a20b62ed72 | 06_Reshop_BND-05_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYENKY / gdsPNR "" (Book, UAE); tickets GF-722137052253(Booked)
- cleanup OYENKY: Void 200 cid 4fbf93e9-d231-45ef-ac37-b3c7b1c80b64 ["722137052253:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
