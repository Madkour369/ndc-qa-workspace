# 79635_TC-REISSUE-SEC-02 - TC-REISSUE-SEC-02 - Void of one booking with the ticket numbers of another booking is rejected and the other tickets stay valid

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-REISSUE-SEC-02; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: RXWHMG (voided/cancelled), RQWGMF (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Void | Security | Void of A with B's ticket numbers rejected | FAIL | HTTP 200 |
| 2 | Retrieve | Security | B's tickets still valid | PASS | B before GF-722137053611(Booked) / after GF-722137053611(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | A_Search | POST api/v2/FlightSearch/Search | 200 | 1382 | ceb19456-e457-4889-bef6-9d766423fd9c | 01_A_Search_req_res.json |
| 2 | A_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5262 | de7581e5-a8a9-4765-b9d8-5a3d62ec2a74 | 02_A_FareConfirm_req_res.json |
| 3 | A_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 224 | d20a2c36-fddc-4287-83f8-9f7c94321b12 | 03_A_AddPassengerDetails_req_res.json |
| 4 | A_Book | POST api/v2/FlightBooking/Book | 200 | 40405 | 098c2fc3-87ec-40e7-866f-02191aefe775 | 04_A_Book_req_res.json |
| 5 | A_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8844 | d6dc9559-0e95-45f0-bf90-4458e020dc67 | 05_A_Retrieve_req_res.json |
| 6 | B_Search | POST api/v2/FlightSearch/Search | 200 | 1530 | 1767d6bf-0e64-4000-94a1-1e94ce850cc7 | 06_B_Search_req_res.json |
| 7 | B_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5015 | 1c6131ff-d4db-4249-b677-20d99fee517f | 07_B_FareConfirm_req_res.json |
| 8 | B_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 154 | d166e3c4-4092-4e7b-8f59-c23e747144fe | 08_B_AddPassengerDetails_req_res.json |
| 9 | B_Book | POST api/v2/FlightBooking/Book | 200 | 38198 | 4be51c1b-4b18-4e28-aed3-938ddcca4ea4 | 09_B_Book_req_res.json |
| 10 | B_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10728 | 200766e2-b761-4497-9295-eef7c3692a61 | 10_B_Retrieve_req_res.json |
| 11 | B_Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 9978 | 6c173107-0a58-470a-9ae0-c59565f97fa9 | 11_B_Retrieve_Before_req_res.json |
| 12 | Void_A_with_B_tickets | POST api/v2/FlightBooking/Void | 200 | 6935 | 95b2b495-8614-49e6-a59d-fffc13afb9e4 | 12_Void_A_with_B_tickets_req_res.json |
| 13 | B_Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 8841 | b33f9b1e-10dc-45b0-a8d4-887baa24b46a | 13_B_Retrieve_After_req_res.json |

## Observations

- A_offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- A_PNR RXWHMG / gdsPNR "" (Book, UAE); tickets GF-722137053609(Booked)
- B_offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-15T07:45:00
- B_PNR RQWGMF / gdsPNR "" (Book, UAE); tickets GF-722137053611(Booked)
- cleanup RXWHMG: Void n/a cid - ; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup RQWGMF: Void 200 cid a5e375f7-79a2-4d3a-8506-d34325a59df1 ["722137053611:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
