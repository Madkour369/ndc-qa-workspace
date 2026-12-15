# 79547_FLOW-V2-RI-01-NEGHOP7 - FLOW-V2-RI-01-NEGHOP7 - The chain stops cleanly when Reshop gets an invalid id

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: FLOW-V2-RI-01-NEGHOP7; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 NDC-INT-TEC-A0001 | Invalid request. Please check the request parameters and try again. | bookingToken: Booking Token is an invalid token for TPC provider.
- PNRs: SIIONJ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | Reshop with an invalid id rejected (4xx), clean error | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is an invalid token for TPC provider. |
| 2 | Retrieve | Negative | booking unchanged after the stopped chain | PASS | before GF-722137052553(Booked) / after GF-722137052553(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1581 | 4db116bc-2c77-4352-a79b-54a06c5d5d60 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5161 | 61977f01-33a1-4c51-ba81-99b42819bf24 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 204 | 04ed6c63-d756-4638-b8da-cc7f101007cc | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41737 | 91cedf52-e37b-453e-8583-710501c15ec4 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10018 | 7bc1aea7-c7b4-4b6e-8c23-2b28ac4b8f02 | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 9446 | f10cc7ca-eea0-40f5-8658-b1d3b8c74f27 | 06_Retrieve_Before_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3666 | 4823b7bb-2e8c-4c0d-8ab1-68d9303ff653 | 07_Eligibility_req_res.json |
| 8 | Reshop_InvalidId | POST api/v2/Reissue/Reshop | 400 | 134 | 851a4307-f543-44c8-a68a-2a49745aaa93 | 08_Reshop_InvalidId_req_res.json |
| 9 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 8874 | 5be2a830-65eb-4567-89bd-748c6d2dc7e0 | 09_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SIIONJ / gdsPNR "" (Book, UAE); tickets GF-722137052553(Booked)
- cleanup SIIONJ: Void 200 cid 2e94a46b-2b1c-48dc-a7b5-8a5bbc45c7e8 ["722137052553:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
