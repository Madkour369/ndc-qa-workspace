# 79538_TC-EXCHANGE-INT-02 - TC-EXCHANGE-INT-02 - A reissued ticket can be voided

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Integration; #66441 test cases: TC-EXCHANGE-INT-02; #66441 bug patterns: GF-BUG-07
- **Verdict: FAIL**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
- PNRs: OYFKLB (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Void | Integration | Void of the reissued ticket: HTTP 200 and tickets Voided | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / Unknown: Error description not available; after: GF-722137052430(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1354 | 3a9ea2e8-c582-475e-868b-84cea845fda9 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5001 | 1894930e-f975-4b23-96fa-a15423660b9f | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 204 | 4fc60a4a-f9cb-45ce-a4d6-39453dd13be3 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43676 | 4e377934-bbc9-4c75-939e-11fe9ce323d9 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10145 | e6f3c9d8-8d2e-418b-bb1b-20e077c8b65b | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9578 | 71293c8e-0212-4d8c-b88f-ebfb2ab529ad | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10581 | 55530064-0150-4ffa-abe8-b9a656d9e76c | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7842 | 9ce6252a-9156-411c-8c3e-a29e7458f9c4 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 33399 | f5bb87b3-3fa9-4e58-a9b2-47e5b9735063 | 09_Exchange_req_res.json |
| 10 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 9562 | 9f9acd93-0669-44ab-9387-edb7ebc432f0 | 10_Retrieve_BeforeVoid_req_res.json |
| 11 | Void | POST api/v2/FlightBooking/Void | 409 | 414 | 4c7211fe-5b1c-4001-861f-22c966c55f48 | 11_Void_req_res.json |
| 12 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 200 | 10515 | 48a7b575-8d51-41b7-8409-0b022b71c47f | 12_Retrieve_AfterVoid_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYFKLB / gdsPNR "" (Book, UAE); tickets GF-722137052540(Booked)
- cleanup OYFKLB: Void 409 cid 4c7211fe-5b1c-4001-861f-22c966c55f48 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
- cleanup OYFKLB: first Void 409 (cid 915ce3a6-631c-4521-b96c-2f920c83844f), retry after 20 s 409 (cid 515b237a-0ebc-4b76-a45d-d3e055c4a88a)
- cleanup OYFKLB: Void 409 cid 515b237a-0ebc-4b76-a45d-d3e055c4a88a ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
