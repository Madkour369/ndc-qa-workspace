# 79441_TC-REPRICE-NEG-01 - TC-REPRICE-NEG-01 - An unknown responseId is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-REPRICE-NEG-01; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OXWERF (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Negative | An unknown responseId is rejected | FAIL | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1363 | 4bd524af-daa0-476b-8e19-9a46d03f4326 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5249 | 5268bb3c-15a7-47c2-80c5-3209d5be8447 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 212 | c0674938-f982-4b42-a1b6-5c20af772a3d | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41432 | 4979c9d4-012c-405d-b419-7efa152e3f7a | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9965 | 8cf6697c-0670-488d-a13c-9205d3d14595 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10113 | 3c58886b-535c-48b2-8fdf-f604769874d0 | 06_Reshop_req_res.json |
| 7 | Reprice_NEG-01 | POST api/v2/Reissue/Reprice | 200 | 8217 | c7a15717-4483-4ac5-b7bc-dc0749644482 | 07_Reprice_NEG-01_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXWERF / gdsPNR "" (Book, UAE); tickets GF-722137052247(Booked)
- cleanup OXWERF: Void 200 cid 8f4043af-5419-4632-b83c-8af80a138720 ["722137052247:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
