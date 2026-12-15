# 79704_TC-SPLIT-BND-04 - TC-SPLIT-BND-04 - A very long or special-character paxId is rejected without a server error

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-SPLIT-BND-04; #66441 bug patterns: -
- **Verdict: FAIL**
- 200/200/200
- PNRs: OYCDEJ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Boundary | paxId Long5000: rejected (4xx), no 5xx, value not echoed (GF-BUG-22) | FAIL | HTTP 200; 20 offers |
| 2 | Reshop | Boundary | paxId SQLi: rejected (4xx), no 5xx, value not echoed (GF-BUG-22) | FAIL | HTTP 200; 20 offers |
| 3 | Reshop | Boundary | paxId Blank: rejected (4xx), no 5xx, value not echoed (GF-BUG-22) | FAIL | HTTP 200; 20 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1521 | 9ad47b1a-7da4-4be7-b996-c790898cb1fb | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5124 | 0e084a04-7efe-477d-ba3e-f7cacd338abf | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 197 | b74a0b86-e3d4-49e3-920d-238a73fab277 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43190 | 54ea6ff9-f9f4-4e87-bed2-744cdfc16c08 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12119 | 6ec2c5e9-7594-4a8f-bf25-2be8cb4e3208 | 05_Retrieve_req_res.json |
| 6 | Reshop_PaxId_Long5000 | POST api/v2/Reissue/Reshop | 200 | 11528 | aecb8505-bd05-484b-a563-9fcdd87eec15 | 06_Reshop_PaxId_Long5000_req_res.json |
| 7 | Reshop_PaxId_SQLi | POST api/v2/Reissue/Reshop | 200 | 11234 | 01f52cfe-7de3-4e05-be7f-522069c78c4a | 07_Reshop_PaxId_SQLi_req_res.json |
| 8 | Reshop_PaxId_Blank | POST api/v2/Reissue/Reshop | 200 | 10096 | f72ea906-81c5-42e2-bd69-d48735af1ca4 | 08_Reshop_PaxId_Blank_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYCDEJ / gdsPNR "" (Book, UAE); tickets GF-722137052778(Booked), GF-722137052779(Booked)
- cleanup OYCDEJ: Void 200 cid aad98b71-f453-4553-888c-9105a2ad4a97 ["722137052778:Voided","722137052779:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
