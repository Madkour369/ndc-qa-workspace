# 79456_TC-RESHOP-BND-06 - TC-RESHOP-BND-06 - A new date of tomorrow is accepted

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-RESHOP-BND-06; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OZAFLN (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Boundary | D+1 accepted: HTTP 200 | PASS | HTTP 200; 20 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1362 | b6703b16-c955-4b8a-b0e3-093870690a03 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4902 | 7d2a28e9-5271-4db2-9df5-eed046ebe6a8 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 160 | 1affeca7-24cc-4122-b842-9edbc1d7e0a3 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39296 | a5cd737d-de88-4cc1-90aa-7f5d4453d592 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10185 | 530f111d-8e88-4477-bff4-05a9a1be978b | 05_Retrieve_req_res.json |
| 6 | Reshop_D+1 | POST api/v2/Reissue/Reshop | 200 | 9334 | 2cfc2a75-00f4-45df-804e-3eca79a21337 | 06_Reshop_D+1_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZAFLN / gdsPNR "" (Book, UAE); tickets GF-722137052254(Booked)
- cleanup OZAFLN: Void 200 cid cbfb59f7-b7d7-46be-bc90-b8612b622c32 ["722137052254:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
