# 79445_TC-EXCHANGE-NEG-01 - TC-EXCHANGE-NEG-01 - Exchange with Reshop ids (Reprice skipped) is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-EXCHANGE-NEG-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response.
- PNRs: SHBHYO (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Negative | Reshop ids rejected by Exchange | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response. |
| 2 | Retrieve | Negative | tickets unchanged | PASS | before GF-722137052354(Booked) / after GF-722137052354(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1339 | 76006daa-f9cd-4e56-8288-8484de1d4288 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5350 | 71e0b297-1848-4187-ad33-6d4b9eec6d34 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 230 | 6211665a-beaf-4091-8bee-3db051f62ccb | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40319 | 4a8cdb7f-c755-4f68-aef7-a9e6d9a81c57 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9761 | 678792c2-3c5a-4031-931c-31c92f6f47c9 | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 10771 | 12fb90f4-e58a-430d-a91c-0b3bee687633 | 06_Retrieve_Before_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11838 | 4279ba54-12b1-46b4-98bb-49cddf6865f6 | 07_Reshop_req_res.json |
| 8 | Exchange_ReshopIds | POST api/v2/Reissue/Exchange | 409 | 169 | d51367a9-e623-4e90-812c-a5887896b576 | 08_Exchange_ReshopIds_req_res.json |
| 9 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 10345 | 7e1d3fff-2fbc-4047-9193-5f3a06036497 | 09_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SHBHYO / gdsPNR "" (Book, UAE); tickets GF-722137052354(Booked)
- cleanup SHBHYO: Void 200 cid 2f474395-159c-45b7-858c-a8255ebfa5d1 ["722137052354:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
