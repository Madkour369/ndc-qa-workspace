# MS-SPL-NEG-13 - A split Reprice with ids of another booking's Reshop is rejected

- Run: 2026-12-15T12:19:32.889Z -> 2026-12-15T12:21:41.631Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Cross-booking; type: Negative
- **Verdict: FAIL**
- HTTP 200
- PNRs: ZJGIR6 (voided/cancelled), ZJG3U4 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Reprice with A's responseId and B's offerId rejected (4xx), nothing priced | FAIL | HTTP 200; priced ADT+ADT | ec86acdb-c99c-411d-8eca-cb43b8e501ed |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | A_Search | POST api/v2/FlightSearch/Search | 200 | 1233 | 9885a6d6-e175-40f2-bbeb-5c2cb0bb8d5b | 01_A_Search_req_res.json |
| 2 | A_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 977 | e615d6d4-9e94-4091-b8ef-6bc70a102973 | 02_A_FareConfirm_req_res.json |
| 3 | A_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 197 | ce298aa0-3d7a-44b9-82e6-6fc40b28ed27 | 03_A_AddPassengerDetails_req_res.json |
| 4 | A_Book | POST api/v2/FlightBooking/Book | 200 | 22012 | dba21dee-6e92-4b55-8244-4e1834b64335 | 04_A_Book_req_res.json |
| 5 | A_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8530 | f0a63bd3-ed49-484a-abdf-f449926907f5 | 05_A_Retrieve_req_res.json |
| 6 | B_Search | POST api/v2/FlightSearch/Search | 200 | 1378 | 2c95f3cc-fc0f-4fbe-8a40-96af84814ff6 | 06_B_Search_req_res.json |
| 7 | B_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1072 | 2e2ff8a2-4e04-4e4a-80d4-1e2734b9daa2 | 07_B_FareConfirm_req_res.json |
| 8 | B_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 207 | 8ee90238-421e-4846-a20d-f13ca7910806 | 08_B_AddPassengerDetails_req_res.json |
| 9 | B_Book | POST api/v2/FlightBooking/Book | 200 | 25191 | 07d9ad55-84e5-403a-83d1-cdf6dea3a7a1 | 09_B_Book_req_res.json |
| 10 | B_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7967 | 752cb6bc-5454-4eb8-bd3d-adba86220652 | 10_B_Retrieve_req_res.json |
| 11 | A_Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 7992 | 1b840826-eaac-4453-ac18-d9f62fc5335e | 11_A_Reshop_Split_req_res.json |
| 12 | B_Reshop | POST api/v2/Reissue/Reshop | 200 | 8441 | 454128c0-e5de-4330-a416-fd32a77b9a85 | 12_B_Reshop_req_res.json |
| 13 | Reprice_ResponseA_OfferB | POST api/v2/Reissue/Reprice | 200 | 2986 | ec86acdb-c99c-411d-8eca-cb43b8e501ed | 13_Reprice_ResponseA_OfferB_req_res.json |

## Observations

- A_offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- A_PNR ZJGIR6 gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758744(Booked)","PAX3":"772453758745(Booked)"}
- B_offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- B_PNR ZJG3U4 gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758752(Booked)","PAX3":"772453758753(Booked)"}
- cleanup ZJGIR6: Void 200 cid 3eb64225-f5a1-41eb-9168-81dbf3f09fc1 ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup ZJG3U4: Void 200 cid 8fb94a76-976b-4cba-9bce-21368daf386f ; after: Retrieve 409 => VOIDED/CANCELLED
