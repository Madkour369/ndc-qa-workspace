# 79539_FLOW-V2-RI-01 - FLOW-V2-RI-01 - A date change completes from Book to Retrieve for 1 adult

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OXUXJW (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052541(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052534 / exchange 722137052541 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052541 / exchange 722137052541 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1418 | 054dbed2-0d71-4736-8b1d-894386432c70 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5287 | 4dd90d6e-b75e-4d77-b827-ccf0b456224d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 199 | 27b73e28-c8e1-4c88-9814-cd1932256bda | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41452 | 46dbd6f3-9301-4a72-8b89-ea423b0d825a | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10119 | 7f85dd1f-1f90-47d5-90e0-c32cc6e4b661 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 10065 | 5d5be5e6-eab9-4dfa-8580-e4889bd98c9c | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 5380 | 8a6a3f0c-51e7-4a41-957c-86a89e472138 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10119 | 2ae11e5e-bc35-4880-8a3b-d27357774f35 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8583 | 3fc82854-2ffd-43d8-ad04-bdaaf6f66dd0 | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 31906 | dd9a76ec-f298-4515-9901-deac28dbb484 | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 10032 | 8decfbf6-4b96-491d-8bc6-fd6d167c7c3f | 11_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXUXJW / gdsPNR "" (Book, UAE); tickets GF-722137052534(Booked)
- cleanup OXUXJW: first Void 409 (cid 65696296-76ba-4f7f-aac8-63e924569aad), retry after 20 s 409 (cid 5bc9b612-b353-4601-8f09-69b3f63fa43d)
- cleanup OXUXJW: Void 409 cid 5bc9b612-b353-4601-8f09-69b3f63fa43d ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
