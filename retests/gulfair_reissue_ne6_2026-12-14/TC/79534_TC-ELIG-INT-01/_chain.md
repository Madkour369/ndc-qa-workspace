# 79534_TC-ELIG-INT-01 - TC-ELIG-INT-01 - pnr, gdsPNR and bookingToken from Book are accepted by Eligibility unchanged

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Integration; #66441 test cases: TC-ELIG-INT-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYIQXN (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Integration | Book ids accepted as returned: HTTP 200 isChangeable true | PASS | HTTP 200 {"isChangeable":true} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1514 | 74f5330d-98b7-4f9c-a3e9-2cffe8021db2 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5181 | 21211a73-2300-44f5-af54-db415f631d80 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 203 | 3749bf93-58a4-451c-8f47-f00e3d3e47c4 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43131 | ba4a98fe-2ff2-404b-8b63-4a949fc30564 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9405 | 195c1d7e-1a56-41c5-928b-b693d1f77ed3 | 05_Retrieve_req_res.json |
| 6 | Eligibility_BookIds | POST api/v2/Reissue/Eligibility | 200 | 4091 | f4916ce2-6966-4eb9-992b-9f57079e4f5b | 06_Eligibility_BookIds_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYIQXN / gdsPNR "" (Book, UAE); tickets GF-722137052537(Booked)
- cleanup OYIQXN: Void 200 cid f9a66691-3121-41c7-a678-47734113dc90 ["722137052537:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
