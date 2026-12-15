# 79661_TC-SPLIT-VAL-01 - TC-SPLIT-VAL-01 - count greater than the number of paxIds is rejected

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Validation; #66441 test cases: TC-SPLIT-VAL-01; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: RPFXBB (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | count greater than the number of paxIds is rejected (4xx, no 5xx) | FAIL | HTTP 200; 18 offers priced for ADTx2; sent [{"passengerTypeCode":"ADT","count":2,"paxIds":["PAX1"]}] |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1181 | fb258cae-3df0-45ce-aa62-8b07fa8e3739 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5740 | 956a57a2-b03a-484d-894e-862ccd352042 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 161 | 8b9ab708-86dc-4785-b76d-9777f6cc35d1 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41204 | 4f48a7e0-92b8-4469-a262-fd962e9302df | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11809 | 1b971a36-dbdd-40dc-8d80-803957ec4135 | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-01 | POST api/v2/Reissue/Reshop | 200 | 13664 | 3fbfe3cc-3c66-4a4d-8354-21dae0b87867 | 06_Reshop_VAL-01_req_res.json |

## Observations

- offer 1932 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RPFXBB / gdsPNR "" (Book, KSA); tickets GF-722137054046(Booked), GF-722137054047(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []
- cleanup RPFXBB: Void 200 cid cba6d830-18e8-46e6-a819-68f60c909999 ["722137054046:Voided","722137054047:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
