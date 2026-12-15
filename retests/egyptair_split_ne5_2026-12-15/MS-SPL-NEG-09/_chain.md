# MS-SPL-NEG-09 - An infant cannot be split away from its adult

- Run: 2026-12-15T12:14:02.743Z -> 2026-12-15T12:15:04.920Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Pairing; type: Negative
- **Verdict: PASS**
- Reshop_InfantOnly 400
- PNRs: ZJFFT2 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | an infant selected without its adult rejected (79675) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: INF count must be less than or equal to ADT count.; 0 offers | 56d311d5-da7c-485c-9209-2e32d4711baa |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1309 | cf4c02ad-2c3e-4acf-97b0-ca70b11085ec | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 926 | 09d0371e-9c9c-4202-82f1-e731e2a81b48 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 321 | 9c130ece-5526-42ed-88f5-b3802142a069 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 23470 | 8e6fc5d6-0a16-4e6d-a33a-77277ae6c6f0 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8622 | bacace6b-a209-41f2-836b-59ff6c35c68b | 05_Retrieve_req_res.json |
| 6 | Reshop_InfantOnly | POST api/v2/Reissue/Reshop | 400 | 131 | 56d311d5-da7c-485c-9209-2e32d4711baa | 06_Reshop_InfantOnly_req_res.json |

## Observations

- offer 26580 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJFFT2 gdsPNR ; passengers ["PAX3:INF>PAX2","PAX2:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758670(Booked)","PAX3":"772453758669(Booked)","PAX4":"772453758671(Booked)"}
- cleanup ZJFFT2: Void 200 cid 79efcbd3-f1c1-4db6-b02f-30c81138b27a ; after: Retrieve 409 => VOIDED/CANCELLED
