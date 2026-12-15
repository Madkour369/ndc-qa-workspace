# TC-RI-PRICING-BIZ-13 - TC-RI-PRICING-BIZ-13 - Reissue pricing for a booking made in a different currency (KSA selector, SAR)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RI-PRICING-BIZ-13; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SLDHQV (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reissue | Business Rule | Reshop and Reprice priced in the booking currency SAR | PASS | booking SAR; reshop SAR; reprice SAR |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1230 | 91b3c1f5-6198-4d27-b8ef-818499a2e8a3 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5261 | ddf6fdeb-e45b-4654-b7d7-1c378b3fb954 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 195 | 0a919956-f161-442a-85e6-5a15448bb381 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41816 | ec39c957-5190-4dbe-9e19-2ca9c03c1db3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10757 | 47d7ee87-7932-46de-9b7f-e99018b25ace | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11195 | 90bc3044-25b5-42b7-a196-4154b3b4d4b8 | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8541 | 9babf8eb-38cb-4736-b06d-ac6c8c452b81 | 07_Reprice_req_res.json |

## Observations

- offer 730 SAR ECONOMY W ECONOMY SMART canBeHeld true: GF162 RUH-BAH 2027-01-13T06:50:00
- PNR SLDHQV / gdsPNR "" (Book, KSA); tickets GF-722137052608(Booked)
- cleanup SLDHQV: Void 200 cid e152ae45-79b6-4980-80e6-aed95e9da534 ["722137052608:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
