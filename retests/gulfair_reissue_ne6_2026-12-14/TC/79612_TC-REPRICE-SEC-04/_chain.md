# 79612_TC-REPRICE-SEC-04 - TC-REPRICE-SEC-04 - Script payloads in responseId and selectedOfferId are not echoed in the error

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-REPRICE-SEC-04; #66441 bug patterns: -
- **Verdict: FAIL**
- responseId 200, selectedOfferId 409
- PNRs: SLBHUA (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Security | responseId: not echoed, rejected, no 5xx | FAIL | HTTP 200; echoed false |
| 2 | Reprice | Security | selectedOfferId: not echoed, rejected, no 5xx | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response.; echoed false |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1497 | 9ac37dca-a884-452b-9c3d-3f707b4e4e15 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5027 | 42aaeab2-e1c3-42d1-9b21-b485a7821056 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 171 | 5bbdeed4-2e81-42e1-883e-4a087fc775b0 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41997 | 4a0f7bd5-6807-40aa-89ed-37345b82a935 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9150 | 6f7d78b7-5888-4829-aa57-25398e9fa642 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11022 | 7af49532-4f58-485a-ba9d-3ece284123ec | 06_Reshop_req_res.json |
| 7 | Reprice_Script_responseId | POST api/v2/Reissue/Reprice | 200 | 7849 | e2f01638-2264-4d3e-9e46-503fa68ea23b | 07_Reprice_Script_responseId_req_res.json |
| 8 | Reprice_Script_selectedOfferId | POST api/v2/Reissue/Reprice | 409 | 129 | 3f18aeb8-a5c0-40db-915c-cb4ec7e32b80 | 08_Reprice_Script_selectedOfferId_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SLBHUA / gdsPNR "" (Book, UAE); tickets GF-722137052471(Booked)
- cleanup SLBHUA: Void 200 cid 39026357-60cd-452e-9c2f-d9c973ef3c9d ["722137052471:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
