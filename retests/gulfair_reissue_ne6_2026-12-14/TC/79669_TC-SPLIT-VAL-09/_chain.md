# 79669_TC-SPLIT-VAL-09 - TC-SPLIT-VAL-09 - paxIds = null is treated as no ids

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-SPLIT-VAL-09; #66441 bug patterns: -
- **Verdict: PASS**
- 200/200
- PNRs: SLVVWT (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | paxIds null: HTTP 200 whole-booking quote like the request without paxIds | PASS | null HTTP 200 ADTx2 / none HTTP 200 ADTx2 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2279 | 27fcf6d5-5df9-416b-b105-b8c2d38a3683 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4995 | 47665683-6bd5-40bd-b616-a859c6deeb99 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 197 | f37f09bd-ef03-4920-95c2-48137341b2ac | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41869 | 7e44f104-8094-4686-8b2c-e331881fe271 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10562 | da51eae3-2771-46f3-835c-d9a9f81da505 | 05_Retrieve_req_res.json |
| 6 | Reshop_PaxIdsNull | POST api/v2/Reissue/Reshop | 200 | 11533 | 6544bb4b-2e17-41c1-a99b-04b012999c88 | 06_Reshop_PaxIdsNull_req_res.json |
| 7 | Reshop_NoPaxIds | POST api/v2/Reissue/Reshop | 200 | 12731 | 4f11fb0f-eaab-4265-b893-fc93fa3bda14 | 07_Reshop_NoPaxIds_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SLVVWT / gdsPNR "" (Book, UAE); tickets GF-722137052673(Booked), GF-722137052674(Booked)
- cleanup SLVVWT: Void 200 cid a4167564-bd4d-4b0f-a947-a418059dbd91 ["722137052673:Voided","722137052674:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
