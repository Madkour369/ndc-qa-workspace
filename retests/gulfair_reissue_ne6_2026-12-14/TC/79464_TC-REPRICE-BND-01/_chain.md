# 79464_TC-REPRICE-BND-01 - TC-REPRICE-BND-01 - Repricing the same Reshop offer twice returns the same price

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-REPRICE-BND-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYEOXF (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Boundary | second Reprice: HTTP 200 and same totals | PASS | HTTP 200; total 0/0, payable 0/0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1835 | c1a6b3e3-d5d8-4d7a-a08d-01ac3295edd3 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4954 | 18b5fb62-2f01-4038-b797-adec5e32df9c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 152 | 67493604-bcc8-4a8a-a99a-d0b7e1ce992e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39143 | d8ff34d9-9f13-425a-ae7d-19c5df85fbe7 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10855 | 838ae436-13e8-4ff5-9a7a-8a1f982114e6 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 13314 | 3d01f2ed-cce5-48dd-9bb5-75cf30b14eb9 | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7957 | deab255b-02ae-461c-b9a1-41789879a8b6 | 07_Reprice_req_res.json |
| 8 | Reprice_Second | POST api/v2/Reissue/Reprice | 200 | 7474 | 4b275855-5c9d-4d71-99b1-f5c35a8ba413 | 08_Reprice_Second_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYEOXF / gdsPNR "" (Book, UAE); tickets GF-722137052373(Booked)
- cleanup OYEOXF: Void 200 cid 0fa1e780-01e3-466a-8c57-e26b3a4bbe74 ["722137052373:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
