# 79629_TC-EXCHANGE-SEC-08 - TC-EXCHANGE-SEC-08 - Altered or swapped responseId and selectedOfferId are rejected and nothing is exchanged

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-EXCHANGE-SEC-08; #66441 bug patterns: -
- **Verdict: FAIL**
- swapped 409, altered_responseId 200, altered_offerId 200
- PNRs: PBTBUX (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Security | swapped rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response. |
| 2 | Exchange | Security | altered_responseId rejected | FAIL | HTTP 200 |
| 3 | Exchange | Security | altered_offerId rejected | FAIL | HTTP 200 |
| 4 | Retrieve | Security | nothing exchanged (tickets unchanged) | FAIL | before GF-722137053582(Booked) / after GF-722137053481(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 5260 | 02a94605-1df2-489b-950d-869f6db75ada | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 6208 | 3181db38-1340-4d16-8080-76d264aefc52 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 166 | 7c3e6fba-dcb4-4888-ad6c-1d259ad670e6 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40790 | 47cd4373-9699-47df-8450-836058e7fda0 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11140 | 343748d0-c218-4705-8a7a-538e18854d4f | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 11623 | dc160bb7-1598-4643-8e67-eb6346dc7f93 | 06_Retrieve_Before_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 13627 | be27090c-d2da-4753-ad71-4acbd249156f | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8521 | 9705fb3f-6621-4c67-b6cc-db4aeb3910c9 | 08_Reprice_req_res.json |
| 9 | Exchange_swapped | POST api/v2/Reissue/Exchange | 409 | 162 | e3c65269-bc94-4a9a-904e-c1bca90a4c0b | 09_Exchange_swapped_req_res.json |
| 10 | Exchange_altered_responseId | POST api/v2/Reissue/Exchange | 200 | 34946 | 5a8924f9-e03b-4497-b24a-05e3e4a6c236 | 10_Exchange_altered_responseId_req_res.json |
| 11 | Exchange_altered_offerId | POST api/v2/Reissue/Exchange | 200 | 27928 | 98c377d7-8167-43c8-865d-7bbb0b1c698c | 11_Exchange_altered_offerId_req_res.json |
| 12 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 9139 | 5c9860d6-43cd-4f1a-917e-71ce47f5c2d8 | 12_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR PBTBUX / gdsPNR "" (Book, UAE); tickets GF-722137053582(Booked)
- cleanup PBTBUX: first Void 409 (cid 6562ba8a-9f2c-4c51-b552-d70b71f16146), retry after 20 s 409 (cid f5821f35-e69b-4284-8ad9-49b58bb7653e)
- cleanup PBTBUX: Void 409 cid f5821f35-e69b-4284-8ad9-49b58bb7653e ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 403: Void not allowed on exchanged ticket. Please contact airline
