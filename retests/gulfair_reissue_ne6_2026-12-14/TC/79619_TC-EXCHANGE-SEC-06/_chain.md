# 79619_TC-EXCHANGE-SEC-06 - TC-EXCHANGE-SEC-06 - Other HTTP methods on the four Reissue routes return 405 and cause no side effect

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-EXCHANGE-SEC-06; #66441 bug patterns: -
- **Verdict: PASS**
- all 404/405
- PNRs: OYFBEW (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | GET -> 405 (or 404) | PASS | HTTP 405  |
| 2 | Eligibility | Security | PUT -> 405 (or 404) | PASS | HTTP 405  |
| 3 | Eligibility | Security | PATCH -> 405 (or 404) | PASS | HTTP 405  |
| 4 | Eligibility | Security | DELETE -> 405 (or 404) | PASS | HTTP 405  |
| 5 | Reshop | Security | GET -> 405 (or 404) | PASS | HTTP 405  |
| 6 | Reshop | Security | PUT -> 405 (or 404) | PASS | HTTP 405  |
| 7 | Reshop | Security | PATCH -> 405 (or 404) | PASS | HTTP 405  |
| 8 | Reshop | Security | DELETE -> 405 (or 404) | PASS | HTTP 405  |
| 9 | Reprice | Security | GET -> 405 (or 404) | PASS | HTTP 405  |
| 10 | Reprice | Security | PUT -> 405 (or 404) | PASS | HTTP 405  |
| 11 | Reprice | Security | PATCH -> 405 (or 404) | PASS | HTTP 405  |
| 12 | Reprice | Security | DELETE -> 405 (or 404) | PASS | HTTP 405  |
| 13 | Exchange | Security | GET -> 405 (or 404) | PASS | HTTP 405  |
| 14 | Exchange | Security | PUT -> 405 (or 404) | PASS | HTTP 405  |
| 15 | Exchange | Security | PATCH -> 405 (or 404) | PASS | HTTP 405  |
| 16 | Exchange | Security | DELETE -> 405 (or 404) | PASS | HTTP 405  |
| 17 | Retrieve | Security | no side effect: tickets unchanged | PASS | before GF-722137052609(Booked) / after GF-722137052609(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1468 | dd054e78-81eb-4fea-91ff-e32e5bc756cd | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4843 | 6cc8ef2e-c76b-4378-8e84-fe0e0ab310ee | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 196 | 73d84772-71b7-4cd5-b456-cbff0071c3d5 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40324 | ec502af8-b29f-4597-b1d7-ea423e59bdf9 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10378 | d4e08f51-db24-4de3-9e6a-d534fa74af41 | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 9113 | c22ee14e-f0f1-4499-9f76-7b912d22a9f4 | 06_Retrieve_Before_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11495 | 3b42c661-aa45-4178-ae55-8a7a500e25e5 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8233 | ea1f8ff9-1cf0-41ed-8efa-b205cb940c18 | 08_Reprice_req_res.json |
| 9 | GET_Eligibility | GET api/v2/Reissue/Eligibility | 405 | 128 | e5814827-9c19-4c05-98ac-1e5393ec86e0 | 09_GET_Eligibility_req_res.json |
| 10 | PUT_Eligibility | PUT api/v2/Reissue/Eligibility | 405 | 606 | c975a342-bb71-48f7-be1f-f77cd1c78309 | 10_PUT_Eligibility_req_res.json |
| 11 | PATCH_Eligibility | PATCH api/v2/Reissue/Eligibility | 405 | 205 | 74b714e7-adda-4c78-bdf6-3a0b6bf9fc5d | 11_PATCH_Eligibility_req_res.json |
| 12 | DELETE_Eligibility | DELETE api/v2/Reissue/Eligibility | 405 | 198 | 7ba6fc5f-682b-46ca-b204-d3fd8447da6b | 12_DELETE_Eligibility_req_res.json |
| 13 | GET_Reshop | GET api/v2/Reissue/Reshop | 405 | 124 | d92d141b-ee80-4b2c-890f-011dc09103e9 | 13_GET_Reshop_req_res.json |
| 14 | PUT_Reshop | PUT api/v2/Reissue/Reshop | 405 | 544 | 27223a2f-7fb3-44ef-b590-862941a51616 | 14_PUT_Reshop_req_res.json |
| 15 | PATCH_Reshop | PATCH api/v2/Reissue/Reshop | 405 | 167 | a8d9a45a-171a-49ab-9bc7-ea29fb74369e | 15_PATCH_Reshop_req_res.json |
| 16 | DELETE_Reshop | DELETE api/v2/Reissue/Reshop | 405 | 191 | a4e4a6d1-14fb-469d-b77e-1e057e0be5d7 | 16_DELETE_Reshop_req_res.json |
| 17 | GET_Reprice | GET api/v2/Reissue/Reprice | 405 | 124 | 1937a363-f56c-4b0f-85e7-482ce2cd131c | 17_GET_Reprice_req_res.json |
| 18 | PUT_Reprice | PUT api/v2/Reissue/Reprice | 405 | 525 | 4484e8b9-5c94-480f-9226-25183bbaecb2 | 18_PUT_Reprice_req_res.json |
| 19 | PATCH_Reprice | PATCH api/v2/Reissue/Reprice | 405 | 208 | 1fe4db3d-ed08-40bd-b7ba-c4a06e50923b | 19_PATCH_Reprice_req_res.json |
| 20 | DELETE_Reprice | DELETE api/v2/Reissue/Reprice | 405 | 171 | 738309fe-a8bf-4ae8-a82e-573aae1c2eac | 20_DELETE_Reprice_req_res.json |
| 21 | GET_Exchange | GET api/v2/Reissue/Exchange | 405 | 122 | ceac33c9-24da-4bf0-a8ab-55db1299361b | 21_GET_Exchange_req_res.json |
| 22 | PUT_Exchange | PUT api/v2/Reissue/Exchange | 405 | 528 | f3f7b7ab-e76d-43e9-ba9b-ca67bd1af102 | 22_PUT_Exchange_req_res.json |
| 23 | PATCH_Exchange | PATCH api/v2/Reissue/Exchange | 405 | 136 | b85fc0fe-953c-4128-b5e1-a68bd077788f | 23_PATCH_Exchange_req_res.json |
| 24 | DELETE_Exchange | DELETE api/v2/Reissue/Exchange | 405 | 116 | 3d932da5-ee80-42b4-a6ac-f0ad7520be53 | 24_DELETE_Exchange_req_res.json |
| 25 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 9477 | 9727a0e5-f78b-458b-9fa3-3cd7a34f152f | 25_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYFBEW / gdsPNR "" (Book, UAE); tickets GF-722137052609(Booked)
- cleanup OYFBEW: Void 200 cid cffe7335-9ee6-4ef7-a066-b05ebf649467 ["722137052609:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
