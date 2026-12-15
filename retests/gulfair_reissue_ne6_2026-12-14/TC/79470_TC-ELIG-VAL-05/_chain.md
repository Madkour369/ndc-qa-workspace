# 79470_TC-ELIG-VAL-05 - TC-ELIG-VAL-05 - A missing "bookingToken" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-ELIG-VAL-05; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 NDC-INT-TEC-A0001 | Invalid request. Please check the request parameters and try again. | bookingToken: Booking Token is required for TPConnects.
- PNRs: OPVVYU (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Validation | A missing "bookingToken" field is rejected | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is required for TPConnects. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1516 | ec4593ac-7c4b-405e-a4ec-9551e6b37781 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5013 | ddc860f3-9b32-4896-870f-2092c12c9f5b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 207 | 3ce74a3c-6922-4a15-be15-1af277884173 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42037 | 08a2ba2b-1fa3-441b-b023-c99a715f952f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9212 | e097545d-9721-4b8a-afb1-01279fe43f0c | 05_Retrieve_req_res.json |
| 6 | Eligibility_VAL-05 | POST api/v2/Reissue/Eligibility | 400 | 124 | e7b52c9c-430c-435a-b5ff-73ff3b48648d | 06_Eligibility_VAL-05_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPVVYU / gdsPNR "" (Book, UAE); tickets GF-722137052264(Booked)
- cleanup OPVVYU: Void 200 cid 43e248e2-fe8b-4e75-babc-775dc4235857 ["722137052264:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
