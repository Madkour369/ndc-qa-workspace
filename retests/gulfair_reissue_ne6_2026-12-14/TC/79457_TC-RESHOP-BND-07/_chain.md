# 79457_TC-RESHOP-BND-07 - TC-RESHOP-BND-07 - A new date beyond the supplier schedule (D+361) is handled

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-RESHOP-BND-07; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 201: Offers are not available
- PNRs: OWPAAK (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Boundary | A new date beyond the supplier schedule (D+361) is handled | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1722 | 0d2b5829-9ab1-44a9-8d9b-7cc1f95bffda | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5084 | 3d74787a-dd95-46d6-afaf-f6c281ac349b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 188 | 7fb8e1b0-b592-4016-84b6-a7bce673e5e7 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40634 | cd2131f2-4546-4bc7-8714-35535e344d74 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10195 | 02d02dcd-f997-4740-8ddd-74dbc1bf4e28 | 05_Retrieve_req_res.json |
| 6 | Reshop_BND-07 | POST api/v2/Reissue/Reshop | 409 | 10749 | 4bb7f075-44a1-4da2-a293-2c972ca8f53d | 06_Reshop_BND-07_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OWPAAK / gdsPNR "" (Book, UAE); tickets GF-722137052371(Booked)
- cleanup OWPAAK: Void 200 cid bda5740d-2cb6-4d29-a2ae-7ed14c47a660 ["722137052371:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
