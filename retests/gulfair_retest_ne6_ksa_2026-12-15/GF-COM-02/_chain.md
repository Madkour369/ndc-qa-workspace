# GF-COM-02 - Exchange after the original ticket was voided (after Reprice)

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Negative; #66441 test cases: TC-RI-COMMIT-NEG-08; #66441 bug patterns: -
- **Verdict: PASS**
- Exchange after void HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1
- PNRs: RXZHJE (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Negative | Exchange rejected after the original ticket was voided (TC-RI-COMMIT-NEG-08) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1  |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1309 | fd8ece01-e9ad-4132-8658-864f81b7abc5 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5174 | e5808250-fa2a-4b4f-b899-820f23dcf7fd | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 166 | 484e2ce9-72ab-4a53-b907-ad453ae34b6b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39057 | 242bf160-5b31-4723-a5e2-20266681681f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9628 | 0c5132bb-49f6-49e1-b0e3-059e75bf9b9f | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3888 | c0a8d7ba-2fd8-4cb5-972b-0ecdd5e6d2b4 | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9998 | f6054cc0-3b35-42db-92b0-814b0fa6b4f2 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8165 | 0b6b9fb2-6d47-4a88-b1c5-520ef5de234b | 08_Reprice_req_res.json |
| 9 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 8977 | 424f54e9-04e3-46dd-8e0b-70993a3cd67c | 09_Retrieve_BeforeVoid_req_res.json |
| 10 | Void | POST api/v2/FlightBooking/Void | 200 | 6709 | a4529960-42e2-42c9-97b7-6fcc79c6c7c9 | 10_Void_req_res.json |
| 11 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 409 | 3041 | 19823551-45be-451f-9f66-cb313c2f5df7 | 11_Retrieve_AfterVoid_req_res.json |
| 12 | Exchange_AfterVoid | POST api/v2/Reissue/Exchange | 409 | 3508 | 21545d06-0e35-46c5-933c-533f8035c00a | 12_Exchange_AfterVoid_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RXZHJE / gdsPNR "" (Book, KSA); tickets GF-722137054052(Booked)
- cleanup RXZHJE: Void 200 cid a4529960-42e2-42c9-97b7-6fcc79c6c7c9 ["722137054052:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
