# 79665_TC-SPLIT-VAL-05 - TC-SPLIT-VAL-05 - A paxId from another booking is rejected with 409

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-SPLIT-VAL-05; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: SMWEJU (voided/cancelled), SGEUNU (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | paxId taken from booking B rejected with 409 (GF-BUG-22) | FAIL | HTTP 200; 20 offers; the id is positional and also exists in A |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2091 | 8e9edf9f-008e-4d36-96ab-be16c319fced | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5083 | 66139c4d-332a-4dd0-8b31-ac1935ea5bef | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 222 | 2d821f31-ed83-4e6e-b08b-bbe42bad6293 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41899 | ed4bac18-d6a9-4f9c-ba00-29751d466cba | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11214 | 5575fa95-d041-4baf-ad7e-4000a9e068df | 05_Retrieve_req_res.json |
| 6 | B_Search | POST api/v2/FlightSearch/Search | 200 | 1574 | f8c95d8c-6adb-447b-8117-26f67cc37fd6 | 06_B_Search_req_res.json |
| 7 | B_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5129 | bd86c3b4-1de0-4283-85e9-fae4f33e137d | 07_B_FareConfirm_req_res.json |
| 8 | B_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 158 | e36ed71f-6fff-41fb-a61c-f5b377ed56f1 | 08_B_AddPassengerDetails_req_res.json |
| 9 | B_Book | POST api/v2/FlightBooking/Book | 200 | 42363 | 2409b9c9-8083-4239-8008-17291b3a3826 | 09_B_Book_req_res.json |
| 10 | B_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9970 | 5b63429d-541d-49e5-8b4e-201a0d141cda | 10_B_Retrieve_req_res.json |
| 11 | Reshop_ForeignPaxId | POST api/v2/Reissue/Reshop | 200 | 11106 | e2fcf076-7f2a-4ba7-8190-8891797fa1d1 | 11_Reshop_ForeignPaxId_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SMWEJU / gdsPNR "" (Book, UAE); tickets GF-722137052757(Booked), GF-722137052758(Booked)
- B_offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- B_PNR SGEUNU / gdsPNR "" (Book, UAE); tickets GF-722137052780(Booked)
- booking A SMWEJU ids PAX1,PAX2; booking B SGEUNU ids PAX1: Gulf Air passenger ids are positional (PAX1, PAX2, ...), so B's id PAX1 is also an id of A
- cleanup SMWEJU: Void 200 cid 67fd769d-b1a0-4bc8-9d4d-df6b7db7b39c ["722137052757:Voided","722137052758:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup SGEUNU: Void 200 cid ece72d54-bdf5-4e93-92ef-dfd230ab7202 ["722137052780:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
