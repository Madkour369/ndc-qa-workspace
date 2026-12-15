# MS-SPL-NEG-18 - Split Reshop without x-api-key is rejected

- Run: 2026-12-15T12:16:14.727Z -> 2026-12-15T12:17:05.771Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Headers; type: Negative
- **Verdict: PASS**
- Reshop_Split_NoApiKey 401
- PNRs: ZJFF4K (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | split Reshop without x-api-key: 401 | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header | 36c03daf-3954-4400-9606-16c7b6c17c06 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1342 | cbb37fb6-e799-43be-b132-100fcc3264b4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 914 | 8d3ae673-6e29-45b5-8947-35f77688f129 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 239 | a1e12ad6-3801-471d-8a3c-7878889f47b4 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 21439 | 211d2f86-a502-4016-beb0-2c6af1938a18 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7568 | 16d90386-8749-4f17-9fe9-cbc5596e0645 | 05_Retrieve_req_res.json |
| 6 | Reshop_Split_NoApiKey | POST api/v2/Reissue/Reshop | 401 | 176 | 36c03daf-3954-4400-9606-16c7b6c17c06 | 06_Reshop_Split_NoApiKey_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJFF4K gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758698(Booked)","PAX3":"772453758699(Booked)"}
- cleanup ZJFF4K: Void 200 cid 389f327c-a988-4722-b647-98d28cf889a2 ; after: Retrieve 409 => VOIDED/CANCELLED
