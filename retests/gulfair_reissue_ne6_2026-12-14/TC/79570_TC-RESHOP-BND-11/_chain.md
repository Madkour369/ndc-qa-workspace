# 79570_TC-RESHOP-BND-11 - TC-RESHOP-BND-11 - Every reissue amount has at most 2 decimals and the totals have no rounding gap (2 ADT + 1 CHD)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-RESHOP-BND-11; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYXNNT (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Boundary | at most 2 decimals | PASS | 0/20 offers with >2 decimals |
| 2 | Reshop | Boundary | no rounding gap between passenger lines and totalPayable | PASS | 0/20 offers with a gap |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1477 | 80901cdb-0383-4b6a-a35f-036b18bc6d38 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5476 | 706718cc-c553-4cf0-b07b-f810c01afbf5 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 206 | aa17b373-3e83-4930-9ce3-a8b863edad2a | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 49494 | dc0be0ae-d804-42bd-b798-f4faab01c424 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11803 | 8732e14d-497f-4546-bb62-b78d822748b2 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 13085 | 6de145ad-0a1d-4a7d-b01e-68643f1535b0 | 06_Reshop_req_res.json |

## Observations

- offer 2760 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYXNNT / gdsPNR "" (Book, UAE); tickets GF-722137052438(Booked), GF-722137052439(Booked), GF-722137052440(Booked)
- cleanup OYXNNT: Void 200 cid 38c9d0c9-baa4-4bba-8d15-73c1c768df1c ["722137052438:Voided","722137052439:Voided","722137052440:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
