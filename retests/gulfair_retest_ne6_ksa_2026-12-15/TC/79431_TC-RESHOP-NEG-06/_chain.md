# 79431_TC-RESHOP-NEG-06 - TC-RESHOP-NEG-06 - Passengers with an extra type not in the booking is rejected

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-06; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: PHUBVZ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | Passengers with an extra type not in the booking is rejected | FAIL | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1164 | 2a79f379-c673-402b-89c8-7f2bb13b98ab | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5418 | aef623b5-8f82-4c69-b948-3f7fc452e94e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 167 | 7da151cb-004b-43e0-83f1-80f7ccfa9760 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39679 | 5ad3d82a-2665-46ca-9317-f1616e9cf8fe | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9506 | ace7e266-9b02-489a-b8d2-c5350a6c1aaa | 05_Retrieve_req_res.json |
| 6 | Reshop_NEG-06 | POST api/v2/Reissue/Reshop | 200 | 13327 | 1891e377-e796-47d2-a4a9-7227bec85367 | 06_Reshop_NEG-06_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PHUBVZ / gdsPNR "" (Book, KSA); tickets GF-722137053894(Booked)
- cleanup PHUBVZ: Void 200 cid a86f826e-7372-44f8-8f5f-f4efd62ea684 ["722137053894:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
