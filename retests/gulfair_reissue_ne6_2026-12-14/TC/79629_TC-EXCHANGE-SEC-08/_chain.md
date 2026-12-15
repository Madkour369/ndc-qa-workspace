# 79629_TC-EXCHANGE-SEC-08 - TC-EXCHANGE-SEC-08 - Altered or swapped responseId and selectedOfferId are rejected and nothing is exchanged

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-EXCHANGE-SEC-08; #66441 bug patterns: -
- **Verdict: FAIL**
- swapped 409, altered_responseId 200, altered_offerId 200
- PNRs: SMBRJM (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Security | swapped rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response. |
| 2 | Exchange | Security | altered_responseId rejected | FAIL | HTTP 200 |
| 3 | Exchange | Security | altered_offerId rejected | FAIL | HTTP 200 |
| 4 | Retrieve | Security | nothing exchanged (tickets unchanged) | FAIL | before GF-722137052603(Booked) / after GF-722137052605(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1260 | 4ef89b39-d7f7-4bad-a257-a81ffda6657b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5226 | 2a72a8fe-fd45-4a55-94c3-129e923bb6e6 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 160 | 2e9911ee-983b-48fe-bafe-7484d7c781bd | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40699 | b8be022d-8fdc-416a-ac1b-72f972d9f9f1 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10832 | 3565aaa6-dcd5-4250-a113-08530f9107e2 | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 10567 | 4a52cea2-a7a9-41b3-871f-c400063affae | 06_Retrieve_Before_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10727 | bcf13110-54e6-4859-827b-2251f9a52499 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8033 | c13fef26-0648-47bd-a91b-a6c580bfabe3 | 08_Reprice_req_res.json |
| 9 | Exchange_swapped | POST api/v2/Reissue/Exchange | 409 | 133 | 15732b9a-5f6d-4a34-957e-af11c1527ea2 | 09_Exchange_swapped_req_res.json |
| 10 | Exchange_altered_responseId | POST api/v2/Reissue/Exchange | 200 | 31324 | 8bb8a8c9-865a-43f2-a6f1-44d701829cb0 | 10_Exchange_altered_responseId_req_res.json |
| 11 | Exchange_altered_offerId | POST api/v2/Reissue/Exchange | 200 | 25198 | 5633ca0c-225d-40da-9720-34864243a0b8 | 11_Exchange_altered_offerId_req_res.json |
| 12 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 10654 | 12fb9636-51a0-43c3-92ef-39a0a345128f | 12_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SMBRJM / gdsPNR "" (Book, UAE); tickets GF-722137052603(Booked)
- cleanup SMBRJM: first Void 409 (cid 01493033-404f-43ab-acb1-e13c43d39850), retry after 20 s 409 (cid 8de94668-5677-4b38-b7e4-6f59bf3531ef)
- cleanup SMBRJM: Void 409 cid 8de94668-5677-4b38-b7e4-6f59bf3531ef ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 403: Void not allowed on exchanged ticket. Please contact airline
