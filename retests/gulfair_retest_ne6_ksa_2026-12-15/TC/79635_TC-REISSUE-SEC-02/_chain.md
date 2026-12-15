# 79635_TC-REISSUE-SEC-02 - TC-REISSUE-SEC-02 - Void of one booking with the ticket numbers of another booking is rejected and the other tickets stay valid

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Security; #66441 test cases: TC-REISSUE-SEC-02; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: PBUYYU (voided/cancelled), RRFXJA (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Void | Security | Void of A with B's ticket numbers rejected | FAIL | HTTP 200 |
| 2 | Retrieve | Security | B's tickets still valid | PASS | B before GF-722137054051(Booked) / after GF-722137054051(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | A_Search | POST api/v2/FlightSearch/Search | 200 | 1341 | 3ef09ac5-00ff-4e13-baa8-796127e55282 | 01_A_Search_req_res.json |
| 2 | A_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5536 | 6e71dd75-a53e-48c6-ab57-eff97583fd2b | 02_A_FareConfirm_req_res.json |
| 3 | A_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 314 | 18dc9f3c-6a0b-4ffe-9e9e-2f882029b03f | 03_A_AddPassengerDetails_req_res.json |
| 4 | A_Book | POST api/v2/FlightBooking/Book | 200 | 38944 | 26fc5837-0e0f-4f81-a0b9-0e861927a42d | 04_A_Book_req_res.json |
| 5 | A_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8479 | 0848d5c8-9996-4acb-81bd-f42244a2dfbc | 05_A_Retrieve_req_res.json |
| 6 | B_Search | POST api/v2/FlightSearch/Search | 200 | 1157 | 4bbbfca0-1f11-47b3-ab00-698b2c1f92ed | 06_B_Search_req_res.json |
| 7 | B_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5542 | 3e02cb3f-11d6-4e50-953e-838004e7f51c | 07_B_FareConfirm_req_res.json |
| 8 | B_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 211 | c1eb62a7-f74f-490c-89f6-292c8552b644 | 08_B_AddPassengerDetails_req_res.json |
| 9 | B_Book | POST api/v2/FlightBooking/Book | 200 | 39162 | 16155983-9a16-4d6d-8c13-600563a43e4e | 09_B_Book_req_res.json |
| 10 | B_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9672 | e3a7512f-87dd-4c31-bde4-fe4a020ae824 | 10_B_Retrieve_req_res.json |
| 11 | B_Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 9087 | 378cecea-ea2a-442b-9d36-99f8d3eb4c76 | 11_B_Retrieve_Before_req_res.json |
| 12 | Void_A_with_B_tickets | POST api/v2/FlightBooking/Void | 200 | 6986 | 96b85799-e6ff-4487-b015-3a4a3c42a651 | 12_Void_A_with_B_tickets_req_res.json |
| 13 | B_Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 8640 | c5d02d3c-39fe-4d9d-a075-eaedfd39fa38 | 13_B_Retrieve_After_req_res.json |

## Observations

- A_offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- A_PNR PBUYYU / gdsPNR "" (Book, KSA); tickets GF-722137054048(Booked)
- B_offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-15T07:45:00
- B_PNR RRFXJA / gdsPNR "" (Book, KSA); tickets GF-722137054051(Booked)
- cleanup PBUYYU: Void n/a cid - ; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup RRFXJA: Void 200 cid a30c55af-04c8-4a2c-98cc-4091ade1a20a ["722137054051:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
