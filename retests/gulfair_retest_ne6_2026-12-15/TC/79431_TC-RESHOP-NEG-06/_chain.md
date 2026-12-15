# 79431_TC-RESHOP-NEG-06 - TC-RESHOP-NEG-06 - Passengers with an extra type not in the booking is rejected

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-06; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: ROBQVO (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | Passengers with an extra type not in the booking is rejected | FAIL | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1393 | 0e3dc911-646c-4fe7-8eef-aaa20ec93042 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4956 | bc61aaf0-2aad-4de6-8294-e4970282bc36 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 309 | 66633cd4-4d0d-4724-9062-357ae8c5a112 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40748 | a05bf661-8ecf-45d1-9df2-5968f3d9c2f6 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9269 | d156b295-e0db-4d9f-b51c-161c94af253b | 05_Retrieve_req_res.json |
| 6 | Reshop_NEG-06 | POST api/v2/Reissue/Reshop | 200 | 10952 | 2f7ddfcb-ff73-467a-aaf2-9379f60a25b3 | 06_Reshop_NEG-06_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR ROBQVO / gdsPNR "" (Book, UAE); tickets GF-722137053608(Booked)
- cleanup ROBQVO: Void 200 cid fd4866ea-5fe9-4a9e-9943-11ed6f99dafc ["722137053608:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
