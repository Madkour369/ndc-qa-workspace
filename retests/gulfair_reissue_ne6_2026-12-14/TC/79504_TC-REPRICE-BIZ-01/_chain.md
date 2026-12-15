# 79504_TC-REPRICE-BIZ-01 - TC-REPRICE-BIZ-01 - Reprice total equals the Reshop offer total

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-REPRICE-BIZ-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OPCNJY (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Business Rule | priceDetails.totalAmount and modifyPrice.totalPayable equal the Reshop offer | PASS | total 0->0, payable 0->0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1442 | b979a01d-e3c4-421a-b2f9-c18e53aaaefc | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5268 | 080d22b3-6376-4f99-a5ea-5fc87dad2ffd | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 156 | 9167bddc-69a6-4479-a7fc-1e92f79dc921 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41903 | 04ac0241-dc5a-4d9f-9cd8-fc6f3351da28 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9470 | b983d286-75cf-437d-a341-7c2e474a4059 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11241 | 05107994-dd2e-436c-bbd5-5035a00f0c02 | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8780 | bfe7c2de-5472-4029-ad01-f80caf2937af | 07_Reprice_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPCNJY / gdsPNR "" (Book, UAE); tickets GF-722137052287(Booked)
- cleanup OPCNJY: Void 200 cid 77254925-709a-4e46-8b48-720751ba0400 ["722137052287:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
