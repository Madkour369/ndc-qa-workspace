# 79548_FLOW-V2-RI-01-NEGHOP8 - FLOW-V2-RI-01-NEGHOP8 - The chain stops cleanly when Reprice gets an invalid id

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: FLOW-V2-RI-01-NEGHOP8; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response.
- PNRs: OZWQAA (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Negative | Reprice with an invalid id rejected (4xx), clean error | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response. |
| 2 | Retrieve | Negative | booking unchanged after the stopped chain | PASS | before GF-722137052550(Booked) / after GF-722137052550(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1355 | c34959cc-8fb9-4f90-a737-f3b8b119362a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4894 | 5d425cb1-0908-47c1-bd00-9924f3cb5b56 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 198 | 7c1b1039-626c-499d-b44c-2437f4f513fd | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39892 | fd9233a9-671e-4020-b32c-c32cb321162e | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9418 | 78abc2ae-0c94-4297-babd-08e5b20b1169 | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 9881 | 28b944b0-41a5-4106-994d-9bcfdf23c71a | 06_Retrieve_Before_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4197 | e4ba535b-7a55-4f04-aad1-fd0a15d2a53e | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10804 | 5e9a0d9a-b9e3-49a3-8e31-42b34b4b0dfe | 08_Reshop_req_res.json |
| 9 | Reprice_InvalidId | POST api/v2/Reissue/Reprice | 409 | 137 | db2cf44e-a55d-4041-a51f-00f4538ebc46 | 09_Reprice_InvalidId_req_res.json |
| 10 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 11562 | 66fbc875-0d54-45a3-b0ae-0121ef1fba5f | 10_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZWQAA / gdsPNR "" (Book, UAE); tickets GF-722137052550(Booked)
- cleanup OZWQAA: Void 200 cid d025599e-c102-423b-af3e-38c33944e775 ["722137052550:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
