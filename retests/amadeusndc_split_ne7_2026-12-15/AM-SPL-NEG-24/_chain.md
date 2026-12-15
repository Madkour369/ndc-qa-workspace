# AM-SPL-NEG-24 - Unknown PNR (ZZZZZZ) with a valid token, and a 10-character PNR

- Run: 2026-12-15T14:27:35.081Z -> 2026-12-15T14:28:26.695Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split identifiers; type: Negative
- **Verdict: FAIL**
- Split_UnknownPnr 409, Split_TenCharPnr 400
- PNRs: 9FOGN3 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | unknown PNR rejected | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 119: UNABLE TO RETRIEVE PNR; raw supplier payload in body | a7d788ad-2831-4cc1-a946-4a5322c792fd |
| 2 | 10-character PNR rejected 400 (maxLength 9) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / PNR: Maximum length of a PNR is 9 characters | 31d37d50-70d4-4aca-9d45-66bfff104f36 |
| 3 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3"]; tickets {"PAX2":"3812408222805(Booked)","PAX3":"3812408222806(Booked)"} | ce943033-c1b9-4ecf-8988-c08a3d758b88 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1867 | 1536cb40-6ec3-4ab3-86d3-2a6e3038374f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 935 | ec8b6393-5b5f-470e-bdc6-7074cbb53498 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 176 | 5d8ce5b3-3a78-4c32-bde5-95ec186d6384 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 20164 | 6744443e-9a11-4a20-aada-96cbde44b9b8 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5268 | aea9a615-09a3-4249-8d36-b4fb7b4fae5a | 05_Retrieve_req_res.json |
| 6 | Split_UnknownPnr | POST api/v2/FlightBooking/Split | 409 | 808 | a7d788ad-2831-4cc1-a946-4a5322c792fd | 06_Split_UnknownPnr_req_res.json |
| 7 | Split_TenCharPnr | POST api/v2/FlightBooking/Split | 400 | 123 | 31d37d50-70d4-4aca-9d45-66bfff104f36 | 07_Split_TenCharPnr_req_res.json |
| 8 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 4369 | ce943033-c1b9-4ecf-8988-c08a3d758b88 | 08_Retrieve_After_req_res.json |

## Observations

- offer 30141.6 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
- PNR 9FOGN3 gdsPNR 9FO6BH; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222805(Booked)","PAX3":"3812408222806(Booked)"}
- cleanup 9FOGN3: Void 200 cid 91659e2b-a6f3-4b86-981d-13ddf660f31a ; after: Retrieve 409 => VOIDED/CANCELLED
