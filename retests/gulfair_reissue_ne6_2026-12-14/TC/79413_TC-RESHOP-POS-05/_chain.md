# 79413_TC-RESHOP-POS-05 - TC-RESHOP-POS-05 - Reshop offers include a higher cabin for an Economy booking (upgrade)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RESHOP-POS-05; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SHUYJV (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Positive | at least one Business offer | PASS | 10/20 Business offers (cabins: ECONOMY,BUSINESS) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1438 | ad924e4d-c84b-4236-b294-1169fd4eae65 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5158 | 368da886-2caa-440b-add7-16721a40e5d1 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 190 | 71db4679-af96-4eb8-98c5-6fb5c94287f0 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39483 | 670c56fa-d228-4026-8784-50f8704abe15 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8599 | 7d7e5544-0ee7-4a8f-9d5b-e5dba279f6ca | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11104 | b2072846-99e5-409c-9222-1cd8514d12ea | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SHUYJV / gdsPNR "" (Book, UAE); tickets GF-722137052234(Booked)
- cleanup SHUYJV: Void 200 cid ca207884-719d-4ff3-846f-be7a945ca4aa ["722137052234:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
