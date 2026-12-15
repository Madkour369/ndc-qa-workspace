# 79569_TC-RESHOP-BIZ-15 - TC-RESHOP-BIZ-15 - Change penalty for each fare family the supplier sells

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-15; #66441 bug patterns: GF-BUG-01
- **Verdict: FAIL**
- LIGHT fee 331, SMART fee 257, FLEX fee 0, FG_SMART fee 588, FG_FLEX fee 0
- PNRs: RTXUVO (voided/cancelled), RNANQV (voided/cancelled), RQCCYO (voided/cancelled), ROKTWR (voided/cancelled), ROVLRA (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | LIGHT (ECONOMY LIGHT): same-family penalty = fare-rule fee 331 | FAIL | HTTP 200; 5 offers; penalties 170 |
| 2 | Reshop | Business Rule | SMART (ECONOMY SMART): same-family penalty = fare-rule fee 257 | FAIL | HTTP 200; 5 offers; penalties 0 |
| 3 | Reshop | Business Rule | FLEX (ECONOMY FLEX): same-family penalty = fare-rule fee 0 | PASS | HTTP 200; 5 offers; penalties 0 |
| 4 | Reshop | Business Rule | FG_SMART (FALCON GOLD SMART): same-family penalty = fare-rule fee 588 | FAIL | HTTP 200; 5 offers; penalties 300 |
| 5 | Reshop | Business Rule | FG_FLEX (FALCON GOLD FLEX): same-family penalty = fare-rule fee 0 | PASS | HTTP 200; 5 offers; penalties 0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | LIGHT_Search | POST api/v2/FlightSearch/Search | 200 | 1606 | ea6308f4-2d12-43a9-9074-7a51311197dc | 01_LIGHT_Search_req_res.json |
| 2 | LIGHT_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4942 | 787a614f-adab-4148-9bba-9e2474d94749 | 02_LIGHT_FareConfirm_req_res.json |
| 3 | LIGHT_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 169 | 4bf8968c-8165-4d70-a59d-9a36b97f9c10 | 03_LIGHT_AddPassengerDetails_req_res.json |
| 4 | LIGHT_Book | POST api/v2/FlightBooking/Book | 200 | 42956 | 2acebc03-0cd0-4ef4-ab2a-0ee4fbd3d9b7 | 04_LIGHT_Book_req_res.json |
| 5 | LIGHT_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9913 | 1cb24914-0b9a-4290-9c16-bdad3ec5fa76 | 05_LIGHT_Retrieve_req_res.json |
| 6 | LIGHT_Reshop | POST api/v2/Reissue/Reshop | 200 | 10711 | 0cffb096-ec3e-4fe8-b95a-d130c3e49270 | 06_LIGHT_Reshop_req_res.json |
| 7 | SMART_Search | POST api/v2/FlightSearch/Search | 200 | 2135 | 72fdb945-a838-46dc-9a94-a7a423a356e4 | 07_SMART_Search_req_res.json |
| 8 | SMART_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4940 | f4f719dc-8fed-4abc-ac40-be20dcb38353 | 08_SMART_FareConfirm_req_res.json |
| 9 | SMART_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 151 | da3516d4-ca27-45f7-9b73-e9084536876e | 09_SMART_AddPassengerDetails_req_res.json |
| 10 | SMART_Book | POST api/v2/FlightBooking/Book | 200 | 41099 | 498efc64-3d2b-497c-826f-1d10725a17ff | 10_SMART_Book_req_res.json |
| 11 | SMART_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11901 | 663ef6d1-feee-46a9-a5d1-4acfd1373b0d | 11_SMART_Retrieve_req_res.json |
| 12 | SMART_Reshop | POST api/v2/Reissue/Reshop | 200 | 10517 | dff22a63-4615-4a8d-8152-dc064041d22d | 12_SMART_Reshop_req_res.json |
| 13 | FLEX_Search | POST api/v2/FlightSearch/Search | 200 | 1429 | 4729d64b-e935-4eb3-ad55-97492a0f7df4 | 13_FLEX_Search_req_res.json |
| 14 | FLEX_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4947 | 7b61cc5d-cb6d-484b-aa8d-b508ed87c233 | 14_FLEX_FareConfirm_req_res.json |
| 15 | FLEX_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 193 | 90612d3b-deab-4265-88cf-4ac647bd2bf1 | 15_FLEX_AddPassengerDetails_req_res.json |
| 16 | FLEX_Book | POST api/v2/FlightBooking/Book | 200 | 39583 | f71d46dd-0979-4593-be65-1b0c666401f9 | 16_FLEX_Book_req_res.json |
| 17 | FLEX_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9694 | 02dfa565-081c-43aa-94e6-4df1a9fb13dd | 17_FLEX_Retrieve_req_res.json |
| 18 | FLEX_Reshop | POST api/v2/Reissue/Reshop | 200 | 12897 | 66bc349a-e8be-4f5a-b982-07341d9d3c1e | 18_FLEX_Reshop_req_res.json |
| 19 | FG_SMART_Search | POST api/v2/FlightSearch/Search | 200 | 1856 | 8066986f-f005-4b1b-9d3c-b8946f9f355f | 19_FG_SMART_Search_req_res.json |
| 20 | FG_SMART_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4937 | 56f782ce-1298-4ab1-a442-f0b83f6f3457 | 20_FG_SMART_FareConfirm_req_res.json |
| 21 | FG_SMART_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 220 | a0b277fb-0ff6-4940-a44f-a7090154a139 | 21_FG_SMART_AddPassengerDetails_req_res.json |
| 22 | FG_SMART_Book | POST api/v2/FlightBooking/Book | 200 | 39565 | dc510379-d584-4679-935f-a7169a34e29d | 22_FG_SMART_Book_req_res.json |
| 23 | FG_SMART_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9031 | f2f9e393-5331-4e4f-89b6-fdccfe1c4738 | 23_FG_SMART_Retrieve_req_res.json |
| 24 | FG_SMART_Reshop | POST api/v2/Reissue/Reshop | 200 | 9680 | 735b3038-384d-4754-b954-60cb0a031b70 | 24_FG_SMART_Reshop_req_res.json |
| 25 | FG_FLEX_Search | POST api/v2/FlightSearch/Search | 200 | 1217 | 4ce6398c-8de4-4b10-86e8-b50ec8fe1ce6 | 25_FG_FLEX_Search_req_res.json |
| 26 | FG_FLEX_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5106 | 020bb064-cfd3-40e7-8735-1a478f1b0bc5 | 26_FG_FLEX_FareConfirm_req_res.json |
| 27 | FG_FLEX_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 202 | a07ec650-daa2-4258-80a3-c2df7e00388b | 27_FG_FLEX_AddPassengerDetails_req_res.json |
| 28 | FG_FLEX_Book | POST api/v2/FlightBooking/Book | 200 | 40683 | 7eea0d65-9d0d-4cff-a2e5-fdf51c81bd4f | 28_FG_FLEX_Book_req_res.json |
| 29 | FG_FLEX_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10019 | 228e5426-9480-4e4b-899f-3e14a5820f68 | 29_FG_FLEX_Retrieve_req_res.json |
| 30 | FG_FLEX_Reshop | POST api/v2/Reissue/Reshop | 200 | 11274 | 2f1694bd-b819-4c89-8b78-f46c026014bb | 30_FG_FLEX_Reshop_req_res.json |

## Observations

- LIGHT_offer 870 AED ECONOMY S ECONOMY LIGHT canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- LIGHT_PNR RTXUVO / gdsPNR "" (Book, UAE); tickets GF-722137053594(Booked)
- SMART_offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- SMART_PNR RNANQV / gdsPNR "" (Book, UAE); tickets GF-722137053489(Booked)
- FLEX_offer 1060 AED ECONOMY S ECONOMY FLEX canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- FLEX_PNR RQCCYO / gdsPNR "" (Book, UAE); tickets GF-722137053497(Booked)
- FG_SMART_offer 3695 AED BUSINESS I FALCON GOLD SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- FG_SMART_PNR ROKTWR / gdsPNR "" (Book, UAE); tickets GF-722137053596(Booked)
- FG_FLEX_offer 3905 AED BUSINESS I FALCON GOLD FLEX canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- FG_FLEX_PNR ROVLRA / gdsPNR "" (Book, UAE); tickets GF-722137053599(Booked)
- cleanup RTXUVO: Void 200 cid 18755f94-efd9-44c2-833a-f7e63b441c6b ["722137053594:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup RNANQV: Void 200 cid c56244a1-bc84-4bba-a780-03bd04b10f38 ["722137053489:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup RQCCYO: Void 200 cid 4aab70dc-7df8-4eeb-96d9-3741d9d7a187 ["722137053497:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup ROKTWR: Void 200 cid 50b3813f-ece9-4b11-b2cc-935d85981618 ["722137053596:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup ROVLRA: Void 200 cid 1f23d200-a8f7-47a3-b3d4-c33f4f3f44bf ["722137053599:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
