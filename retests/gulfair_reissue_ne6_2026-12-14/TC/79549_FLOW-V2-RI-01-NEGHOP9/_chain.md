# 79549_FLOW-V2-RI-01-NEGHOP9 - FLOW-V2-RI-01-NEGHOP9 - The chain stops cleanly when Exchange gets an invalid id

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: FLOW-V2-RI-01-NEGHOP9; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response.
- PNRs: OZCOWN (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Negative | Exchange with an invalid id rejected (4xx), clean error | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response. |
| 2 | Retrieve | Negative | booking unchanged after the stopped chain | PASS | before GF-722137052546(Booked) / after GF-722137052546(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1426 | c0dd0a49-0241-4c83-ab1d-275f180add0b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4828 | 2352787c-803a-4294-8331-3942e1777aa4 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 163 | 5e354f54-3698-444c-a6a5-827a25c55840 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41848 | a37b05db-a06e-42aa-8742-eb94068dff67 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11218 | aeb30cc5-f191-4d96-ab9a-1d536dde9c2b | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 8734 | add7e17d-f705-4cb2-a81b-94bf5368e177 | 06_Retrieve_Before_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4138 | 18e8a237-af1f-4d42-8d9d-0a87710f2c97 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11837 | f43030ab-fbeb-432c-84dc-b3daddcf6e65 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7696 | 8367fbb4-9e3b-45ea-af3f-6874ebb68234 | 09_Reprice_req_res.json |
| 10 | Exchange_InvalidId | POST api/v2/Reissue/Exchange | 409 | 131 | 04f05824-479f-4473-8ab1-3a16129205c7 | 10_Exchange_InvalidId_req_res.json |
| 11 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 10665 | 47dd3426-b9ab-4606-89c8-ebc326bc8859 | 11_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZCOWN / gdsPNR "" (Book, UAE); tickets GF-722137052546(Booked)
- cleanup OZCOWN: Void 200 cid ae29f408-7ab1-4f94-9910-66a2801bf3d8 ["722137052546:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
