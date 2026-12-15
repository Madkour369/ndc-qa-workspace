# 79673_TC-SPLIT-VAL-13 - TC-SPLIT-VAL-13 - passengers is still required when paxIds would be used

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-SPLIT-VAL-13; #66441 bug patterns: -
- **Verdict: PASS**
- 400/400
- PNRs: OYFWRE (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | passengers omitted -> 400 | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / Passengers: Enter at least one passenger type along with its count |
| 2 | Reshop | Validation | passengers [] -> 400 | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / Passengers: Enter at least one passenger type along with its count |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1425 | 7dec5d0e-79a5-42f5-972c-d776b85ac13c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5080 | b29fd5a8-5462-4651-806b-822036a54508 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 200 | bfb8f1f7-b8cf-477f-b87c-ab8a4a1006f1 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 44219 | 68db04b6-799d-43a7-97e2-00c21ac76f62 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11531 | 05aefaea-e85c-4b2c-8366-59e51a1fa633 | 05_Retrieve_req_res.json |
| 6 | Reshop_NoPassengers | POST api/v2/Reissue/Reshop | 400 | 134 | 09f1c1be-3485-48ff-abc3-0e55370ee5d9 | 06_Reshop_NoPassengers_req_res.json |
| 7 | Reshop_EmptyPassengers | POST api/v2/Reissue/Reshop | 400 | 127 | a462baa7-e956-472c-913a-16e77ee4c468 | 07_Reshop_EmptyPassengers_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYFWRE / gdsPNR "" (Book, UAE); tickets GF-722137052769(Booked), GF-722137052770(Booked)
- cleanup OYFWRE: Void 200 cid 7ca49062-11b2-4ac6-82a2-e816a0f4fa38 ["722137052769:Voided","722137052770:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
