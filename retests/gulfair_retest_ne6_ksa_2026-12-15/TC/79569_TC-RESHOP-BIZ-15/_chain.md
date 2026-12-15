# 79569_TC-RESHOP-BIZ-15 - TC-RESHOP-BIZ-15 - Change penalty for each fare family the supplier sells

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-15; #66441 bug patterns: GF-BUG-01
- **Verdict: FAIL**
- LIGHT fee 338, SMART fee 263, FLEX fee 0, FG_SMART fee 601, FG_FLEX fee 0
- PNRs: ROJONU (voided/cancelled), RXKLHR (voided/cancelled), PAOCCR (voided/cancelled), RWKRAH (voided/cancelled), PBTPUW (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | LIGHT (ECONOMY LIGHT): same-family penalty = fare-rule fee 338 | FAIL | HTTP 200; 5 offers; penalties 169 |
| 2 | Reshop | Business Rule | SMART (ECONOMY SMART): same-family penalty = fare-rule fee 263 | FAIL | HTTP 200; 5 offers; penalties 0 |
| 3 | Reshop | Business Rule | FLEX (ECONOMY FLEX): same-family penalty = fare-rule fee 0 | PASS | HTTP 200; 5 offers; penalties 0 |
| 4 | Reshop | Business Rule | FG_SMART (FALCON GOLD SMART): same-family penalty = fare-rule fee 601 | FAIL | HTTP 200; 4 offers; penalties 301 |
| 5 | Reshop | Business Rule | FG_FLEX (FALCON GOLD FLEX): same-family penalty = fare-rule fee 0 | PASS | HTTP 200; 4 offers; penalties 0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | LIGHT_Search | POST api/v2/FlightSearch/Search | 200 | 1684 | cddaa649-d9bb-485f-8ebb-8ab998f65b69 | 01_LIGHT_Search_req_res.json |
| 2 | LIGHT_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5290 | b4778732-23df-4db5-87ab-969e9380ef5b | 02_LIGHT_FareConfirm_req_res.json |
| 3 | LIGHT_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 166 | 59fa7b22-5118-4d8d-984f-f91c0f054d78 | 03_LIGHT_AddPassengerDetails_req_res.json |
| 4 | LIGHT_Book | POST api/v2/FlightBooking/Book | 200 | 41266 | dcbafa72-a592-4698-8b4b-8b9aca2db2bf | 04_LIGHT_Book_req_res.json |
| 5 | LIGHT_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10269 | 9d24c3f2-6586-4f30-aec5-1b657abcdaa8 | 05_LIGHT_Retrieve_req_res.json |
| 6 | LIGHT_Reshop | POST api/v2/Reissue/Reshop | 200 | 12219 | d4f6b619-46b0-409f-b343-7863d20d7053 | 06_LIGHT_Reshop_req_res.json |
| 7 | SMART_Search | POST api/v2/FlightSearch/Search | 200 | 1378 | be753a60-5d47-489d-9ba5-0cb932d73d65 | 07_SMART_Search_req_res.json |
| 8 | SMART_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 7572 | d1a54fc2-4889-4657-af6b-046f1751c71b | 08_SMART_FareConfirm_req_res.json |
| 9 | SMART_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 210 | 54486dda-cf00-436c-aad5-52fc2be5d378 | 09_SMART_AddPassengerDetails_req_res.json |
| 10 | SMART_Book | POST api/v2/FlightBooking/Book | 200 | 42538 | 0424f0b5-3a3f-4dd4-b831-1eaa965b5b99 | 10_SMART_Book_req_res.json |
| 11 | SMART_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10926 | 5746f2a8-e521-4e69-9598-d57fc62e6b19 | 11_SMART_Retrieve_req_res.json |
| 12 | SMART_Reshop | POST api/v2/Reissue/Reshop | 200 | 9784 | 5c8f9b82-76f4-4c2c-879a-603af88eb6c7 | 12_SMART_Reshop_req_res.json |
| 13 | FLEX_Search | POST api/v2/FlightSearch/Search | 200 | 1423 | 3269d58b-8891-473b-9c73-0049ae3cb5e9 | 13_FLEX_Search_req_res.json |
| 14 | FLEX_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5193 | f3f23927-8910-4cd6-a721-883b8fd0b459 | 14_FLEX_FareConfirm_req_res.json |
| 15 | FLEX_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 171 | 7ba8d651-0209-46d9-bec2-8ef1588242dc | 15_FLEX_AddPassengerDetails_req_res.json |
| 16 | FLEX_Book | POST api/v2/FlightBooking/Book | 200 | 41753 | 291c362d-ccd9-4358-871f-e6fa02c6780c | 16_FLEX_Book_req_res.json |
| 17 | FLEX_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9861 | 8ef80637-7f2a-484e-b1db-335ed2856042 | 17_FLEX_Retrieve_req_res.json |
| 18 | FLEX_Reshop | POST api/v2/Reissue/Reshop | 200 | 10222 | d56ddf96-68c1-46d4-b9c0-0e40a92b6bd0 | 18_FLEX_Reshop_req_res.json |
| 19 | FG_SMART_Search | POST api/v2/FlightSearch/Search | 200 | 1557 | f737fa81-db39-400e-9d97-7aacee1463c0 | 19_FG_SMART_Search_req_res.json |
| 20 | FG_SMART_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5350 | 53ff6fcc-1f1f-4834-b361-ec493d8770e6 | 20_FG_SMART_FareConfirm_req_res.json |
| 21 | FG_SMART_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 164 | 70b4c187-9825-49b0-8c4d-1d7b848cf975 | 21_FG_SMART_AddPassengerDetails_req_res.json |
| 22 | FG_SMART_Book | POST api/v2/FlightBooking/Book | 200 | 43036 | 2ce5899a-c4e2-4d1d-9331-9759afe6fa49 | 22_FG_SMART_Book_req_res.json |
| 23 | FG_SMART_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12060 | 2e76e207-86eb-4284-8955-6b789fc83582 | 23_FG_SMART_Retrieve_req_res.json |
| 24 | FG_SMART_Reshop | POST api/v2/Reissue/Reshop | 200 | 11713 | 9ddfb31c-a4ff-4754-8830-83a693830fb6 | 24_FG_SMART_Reshop_req_res.json |
| 25 | FG_FLEX_Search | POST api/v2/FlightSearch/Search | 200 | 1318 | 52ff6505-fb29-4850-b899-2240d2f52e8c | 25_FG_FLEX_Search_req_res.json |
| 26 | FG_FLEX_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5116 | d5ceb522-9dd2-4e59-9e03-5f4dfb602da9 | 26_FG_FLEX_FareConfirm_req_res.json |
| 27 | FG_FLEX_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 174 | 1271995b-575f-439a-85b5-ba89be9ab7cb | 27_FG_FLEX_AddPassengerDetails_req_res.json |
| 28 | FG_FLEX_Book | POST api/v2/FlightBooking/Book | 200 | 38226 | bae4d5b4-b487-4a65-a4e0-5143d6e0d8ef | 28_FG_FLEX_Book_req_res.json |
| 29 | FG_FLEX_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9425 | a8192382-3c71-4cc4-82e7-87b8adae5414 | 29_FG_FLEX_Retrieve_req_res.json |
| 30 | FG_FLEX_Reshop | POST api/v2/Reissue/Reshop | 200 | 9975 | 9950a2a4-42f9-42ee-aba6-387217f35072 | 30_FG_FLEX_Reshop_req_res.json |

## Observations

- LIGHT_offer 914 SAR ECONOMY S ECONOMY LIGHT canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- LIGHT_PNR ROJONU / gdsPNR "" (Book, KSA); tickets GF-722137053876(Booked)
- SMART_offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- SMART_PNR RXKLHR / gdsPNR "" (Book, KSA); tickets GF-722137053881(Booked)
- FLEX_offer 1109 SAR ECONOMY S ECONOMY FLEX canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- FLEX_PNR PAOCCR / gdsPNR "" (Book, KSA); tickets GF-722137054042(Booked)
- FG_SMART_offer 3792 SAR BUSINESS I FALCON GOLD SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- FG_SMART_PNR RWKRAH / gdsPNR "" (Book, KSA); tickets GF-722137054045(Booked)
- FG_FLEX_offer 4007 SAR BUSINESS I FALCON GOLD FLEX canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- FG_FLEX_PNR PBTPUW / gdsPNR "" (Book, KSA); tickets GF-722137053890(Booked)
- cleanup ROJONU: Void 200 cid ae4bdafc-7ac2-49e9-8ed1-1777c056887c ["722137053876:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup RXKLHR: Void 200 cid e9dd1e1e-677a-493e-ae80-5718fb8f87d5 ["722137053881:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup PAOCCR: Void 200 cid 525acea4-09ba-4095-9d1c-466ac198936c ["722137054042:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup RWKRAH: Void 200 cid 2140b7aa-5fc9-4b8e-bdec-5e996856c8a3 ["722137054045:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup PBTPUW: Void 200 cid f4b1e7cd-da54-4d10-a138-8439ca9163e6 ["722137053890:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
