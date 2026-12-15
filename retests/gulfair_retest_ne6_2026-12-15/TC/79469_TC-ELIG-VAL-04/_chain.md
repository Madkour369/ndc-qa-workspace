# 79469_TC-ELIG-VAL-04 - TC-ELIG-VAL-04 - A missing "gdsPNR" field is rejected

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-ELIG-VAL-04; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: RNHFZP (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Validation | A missing "gdsPNR" field is rejected | FAIL | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1276 | 994b788f-fdd3-4313-8cf5-d2eac8f1d60c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5085 | 8de66ecf-3dcf-47d6-b34b-0614672aa540 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 203 | b66b43e5-4f9b-4903-b506-c5b915023700 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40666 | d268c1a9-f5d3-45b4-b3f9-996ec4c45866 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9234 | 753bc7b4-efdf-49d4-bb39-2fc9dca6ffa7 | 05_Retrieve_req_res.json |
| 6 | Eligibility_VAL-04 | POST api/v2/Reissue/Eligibility | 200 | 4539 | 5e36b115-9ba8-44fc-a928-1cfba8d7325f | 06_Eligibility_VAL-04_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RNHFZP / gdsPNR "" (Book, UAE); tickets GF-722137053605(Booked)
- cleanup RNHFZP: Void 200 cid 48ff7dc8-8ddb-4030-b99c-efb48820a639 ["722137053605:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
