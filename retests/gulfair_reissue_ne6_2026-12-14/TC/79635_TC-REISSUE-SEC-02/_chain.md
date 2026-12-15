# 79635_TC-REISSUE-SEC-02 - TC-REISSUE-SEC-02 - Void of one booking with the ticket numbers of another booking is rejected and the other tickets stay valid

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-REISSUE-SEC-02; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: SLOGHC (voided/cancelled), OYOHCL (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Void | Security | Void of A with B's ticket numbers rejected | FAIL | HTTP 200 |
| 2 | Retrieve | Security | B's tickets still valid | PASS | B before GF-722137052716(Booked) / after GF-722137052716(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | A_Search | POST api/v2/FlightSearch/Search | 200 | 1323 | fb3d84eb-8931-4910-bf63-9e0904a317fe | 01_A_Search_req_res.json |
| 2 | A_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4921 | d5394e3b-dc52-4954-9d0d-af93ba30c608 | 02_A_FareConfirm_req_res.json |
| 3 | A_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 158 | a82a643a-d736-4a51-b620-e852fdeec7c5 | 03_A_AddPassengerDetails_req_res.json |
| 4 | A_Book | POST api/v2/FlightBooking/Book | 200 | 39068 | 06240bf8-58ba-4809-89e8-b4bbb0321f2d | 04_A_Book_req_res.json |
| 5 | A_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9105 | b4ea8346-b2e9-42b9-9a61-2041a79a16c5 | 05_A_Retrieve_req_res.json |
| 6 | B_Search | POST api/v2/FlightSearch/Search | 200 | 1561 | 612d4c3c-8afb-4b2e-915e-3d44488eb6b7 | 06_B_Search_req_res.json |
| 7 | B_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5045 | 7d925848-9dd7-4412-9b60-8113d206c6d9 | 07_B_FareConfirm_req_res.json |
| 8 | B_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 164 | d78110f7-a501-41f8-a28b-d5dc15bca793 | 08_B_AddPassengerDetails_req_res.json |
| 9 | B_Book | POST api/v2/FlightBooking/Book | 200 | 39346 | a1f8e57d-f7d4-4172-94b7-705a7f3e0e8b | 09_B_Book_req_res.json |
| 10 | B_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8633 | 34f8104e-9910-4127-8450-72538c4e7fd6 | 10_B_Retrieve_req_res.json |
| 11 | B_Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 9379 | 94d26484-8adc-4bfd-bfe1-4fe477c192cc | 11_B_Retrieve_Before_req_res.json |
| 12 | Void_A_with_B_tickets | POST api/v2/FlightBooking/Void | 200 | 6846 | 71623f2b-da69-4e56-9fbb-e6678caa45fb | 12_Void_A_with_B_tickets_req_res.json |
| 13 | B_Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 8683 | 18c79c70-1258-4d46-a943-8247613b0898 | 13_B_Retrieve_After_req_res.json |

## Observations

- A_offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- A_PNR SLOGHC / gdsPNR "" (Book, UAE); tickets GF-722137052715(Booked)
- B_offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- B_PNR OYOHCL / gdsPNR "" (Book, UAE); tickets GF-722137052716(Booked)
- cleanup SLOGHC: Void n/a cid - ; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup OYOHCL: Void 200 cid 159dc23f-3264-4d28-b8a0-2795e7c7fda5 ["722137052716:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
