# 79569_TC-RESHOP-BIZ-15 - TC-RESHOP-BIZ-15 - Change penalty for each fare family the supplier sells

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-15; #66441 bug patterns: GF-BUG-01
- **Verdict: FAIL**
- LIGHT fee 331, SMART fee 257, FLEX fee 0, FG_SMART fee 588, FG_FLEX fee 0
- PNRs: OPENLY (voided/cancelled), OPGAMS (voided/cancelled), OXCUFZ (voided/cancelled), OYIVUO (voided/cancelled), SBKZAQ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | LIGHT (ECONOMY LIGHT): same-family penalty = fare-rule fee 331 | FAIL | HTTP 200; 5 offers; penalties 0 |
| 2 | Reshop | Business Rule | SMART (ECONOMY SMART): same-family penalty = fare-rule fee 257 | FAIL | HTTP 200; 5 offers; penalties 0 |
| 3 | Reshop | Business Rule | FLEX (ECONOMY FLEX): same-family penalty = fare-rule fee 0 | PASS | HTTP 200; 5 offers; penalties 0 |
| 4 | Reshop | Business Rule | FG_SMART (FALCON GOLD SMART): same-family penalty = fare-rule fee 588 | FAIL | HTTP 200; 5 offers; penalties 0 |
| 5 | Reshop | Business Rule | FG_FLEX (FALCON GOLD FLEX): same-family penalty = fare-rule fee 0 | PASS | HTTP 200; 5 offers; penalties 0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | LIGHT_Search | POST api/v2/FlightSearch/Search | 200 | 1343 | d51d311c-6aee-44f1-b2e9-a26f24b07bb5 | 01_LIGHT_Search_req_res.json |
| 2 | LIGHT_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5065 | 85676004-484b-4fd2-9735-9c5fd9e787e7 | 02_LIGHT_FareConfirm_req_res.json |
| 3 | LIGHT_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 156 | 8455fcc4-b65f-4a4c-a8b7-22b4c2372f40 | 03_LIGHT_AddPassengerDetails_req_res.json |
| 4 | LIGHT_Book | POST api/v2/FlightBooking/Book | 200 | 39520 | 87171c1a-a423-422c-870f-e32dce826f34 | 04_LIGHT_Book_req_res.json |
| 5 | LIGHT_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10466 | e6d3ec47-687c-4dbe-b556-f0fca00904dd | 05_LIGHT_Retrieve_req_res.json |
| 6 | LIGHT_Reshop | POST api/v2/Reissue/Reshop | 200 | 11123 | 2c45ce2b-144f-43ac-aa45-b2aa66c18f04 | 06_LIGHT_Reshop_req_res.json |
| 7 | SMART_Search | POST api/v2/FlightSearch/Search | 200 | 1438 | 955265bf-15fd-4ef5-b461-fbe94aa546b2 | 07_SMART_Search_req_res.json |
| 8 | SMART_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5035 | 66c27803-bda0-4e0f-ad9e-8e1a9875bf91 | 08_SMART_FareConfirm_req_res.json |
| 9 | SMART_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 192 | 9925101c-73de-4993-93b0-d43b73e089fc | 09_SMART_AddPassengerDetails_req_res.json |
| 10 | SMART_Book | POST api/v2/FlightBooking/Book | 200 | 41684 | 84ba9384-64d3-481a-b315-c5bdd0a901d1 | 10_SMART_Book_req_res.json |
| 11 | SMART_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10267 | ef9e2ce7-823a-4546-9483-bd29c08306d3 | 11_SMART_Retrieve_req_res.json |
| 12 | SMART_Reshop | POST api/v2/Reissue/Reshop | 200 | 10800 | 8fee3d28-06d7-4b1f-ab83-d4ae6af1280c | 12_SMART_Reshop_req_res.json |
| 13 | FLEX_Search | POST api/v2/FlightSearch/Search | 200 | 1526 | ec48f9b2-0869-4513-99c2-5b2228c26049 | 13_FLEX_Search_req_res.json |
| 14 | FLEX_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4961 | 063cd233-5fdb-4b2d-a42e-f0daad793dfa | 14_FLEX_FareConfirm_req_res.json |
| 15 | FLEX_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 191 | 867b14fa-38c7-4831-9698-3d86064dcac2 | 15_FLEX_AddPassengerDetails_req_res.json |
| 16 | FLEX_Book | POST api/v2/FlightBooking/Book | 200 | 40440 | fc68f004-3fd1-4efe-85a0-83c92bb96045 | 16_FLEX_Book_req_res.json |
| 17 | FLEX_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10508 | 66de41df-97e2-43a6-89e9-e4320d9ca999 | 17_FLEX_Retrieve_req_res.json |
| 18 | FLEX_Reshop | POST api/v2/Reissue/Reshop | 200 | 10401 | f1379c0a-7e37-4ba3-b98d-b4091f634760 | 18_FLEX_Reshop_req_res.json |
| 19 | FG_SMART_Search | POST api/v2/FlightSearch/Search | 200 | 1428 | 6441f805-e01b-454e-a9b3-9fa56bbf2144 | 19_FG_SMART_Search_req_res.json |
| 20 | FG_SMART_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4981 | 45f0f8ed-8b53-4299-9d04-9f5c2b13643b | 20_FG_SMART_FareConfirm_req_res.json |
| 21 | FG_SMART_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 167 | 354918ad-7416-4f19-9884-65eaf461a424 | 21_FG_SMART_AddPassengerDetails_req_res.json |
| 22 | FG_SMART_Book | POST api/v2/FlightBooking/Book | 200 | 41511 | c42b7fe0-dddc-4527-9dc5-9f880633b805 | 22_FG_SMART_Book_req_res.json |
| 23 | FG_SMART_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8480 | 040ebc61-d8ea-41d4-a181-ac582b587201 | 23_FG_SMART_Retrieve_req_res.json |
| 24 | FG_SMART_Reshop | POST api/v2/Reissue/Reshop | 200 | 10072 | a91a037e-7326-4d2f-a5ea-c3ecf445ed66 | 24_FG_SMART_Reshop_req_res.json |
| 25 | FG_FLEX_Search | POST api/v2/FlightSearch/Search | 200 | 1408 | 6fefd476-3ad3-4202-bc07-31cf43fa0b05 | 25_FG_FLEX_Search_req_res.json |
| 26 | FG_FLEX_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4970 | 679d25be-1217-4bad-9140-08b4b2cce75e | 26_FG_FLEX_FareConfirm_req_res.json |
| 27 | FG_FLEX_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 170 | 8ecd3960-2c29-42e4-81c8-b7c6c0d01414 | 27_FG_FLEX_AddPassengerDetails_req_res.json |
| 28 | FG_FLEX_Book | POST api/v2/FlightBooking/Book | 200 | 47291 | 07c9129b-2c16-4c15-be66-074fb6a0f970 | 28_FG_FLEX_Book_req_res.json |
| 29 | FG_FLEX_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10616 | c3cdc420-c7ed-434a-ac78-865d906444e0 | 29_FG_FLEX_Retrieve_req_res.json |
| 30 | FG_FLEX_Reshop | POST api/v2/Reissue/Reshop | 200 | 12252 | 5df4b26e-3b62-4239-9811-8a10aeb1b777 | 30_FG_FLEX_Reshop_req_res.json |

## Observations

- LIGHT_offer 870 AED ECONOMY S ECONOMY LIGHT canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- LIGHT_PNR OPENLY / gdsPNR "" (Book, UAE); tickets GF-722137052451(Booked)
- SMART_offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- SMART_PNR OPGAMS / gdsPNR "" (Book, UAE); tickets GF-722137052565(Booked)
- FLEX_offer 1060 AED ECONOMY S ECONOMY FLEX canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- FLEX_PNR OXCUFZ / gdsPNR "" (Book, UAE); tickets GF-722137052574(Booked)
- FG_SMART_offer 3695 AED BUSINESS I FALCON GOLD SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- FG_SMART_PNR OYIVUO / gdsPNR "" (Book, UAE); tickets GF-722137052459(Booked)
- FG_FLEX_offer 3905 AED BUSINESS I FALCON GOLD FLEX canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- FG_FLEX_PNR SBKZAQ / gdsPNR "" (Book, UAE); tickets GF-722137052463(Booked)
- cleanup OPENLY: Void 200 cid 59d8ed18-22de-410f-8d63-163d9f72a426 ["722137052451:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup OPGAMS: Void 200 cid c410d39d-7849-4290-b639-a47cdcbc7f98 ["722137052565:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup OXCUFZ: Void 200 cid 4a37cd40-8c3e-422b-a69e-bb53476aa45e ["722137052574:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup OYIVUO: Void 200 cid f551bcb4-e85c-4514-9fe5-4a9ea903b053 ["722137052459:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup SBKZAQ: Void 200 cid 0790e867-a20d-401e-bc0b-4aa5c1e968d6 ["722137052463:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
