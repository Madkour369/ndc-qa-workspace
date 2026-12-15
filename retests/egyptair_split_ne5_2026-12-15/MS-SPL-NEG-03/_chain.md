# MS-SPL-NEG-03 - Duplicate paxIds are rejected

- Run: 2026-12-15T12:16:38.601Z -> 2026-12-15T12:17:45.090Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Validation; type: Negative
- **Verdict: FAIL**
- Reshop_DuplicatePaxIds 200
- PNRs: ZJFKAW (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | the same paxId listed twice rejected (79666) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT | d4182283-a406-4e80-9da4-3e5e473ace1c |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1460 | 756f650c-615e-454d-b07a-24c80a080f18 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1247 | fa66958d-8fa3-4628-9e0e-76bca97fe2fb | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 288 | 296d5671-c67e-4fc2-a6b9-96d778d5f843 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 21237 | 55fcc520-ad6d-43b0-9a63-8c5d45249c64 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8200 | afc4b49d-8628-4447-bc1f-c2d6331c1938 | 05_Retrieve_req_res.json |
| 6 | Reshop_DuplicatePaxIds | POST api/v2/Reissue/Reshop | 200 | 9164 | d4182283-a406-4e80-9da4-3e5e473ace1c | 06_Reshop_DuplicatePaxIds_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJFKAW gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758705(Booked)","PAX3":"772453758706(Booked)"}
- cleanup ZJFKAW: Void 200 cid 91208c94-7db4-4809-b52a-2a22c36f0d9c ; after: Retrieve 409 => VOIDED/CANCELLED
