# MS-SPL-NEG-15 - A valid and an unknown paxId mixed are rejected

- Run: 2026-12-15T12:13:08.977Z -> 2026-12-15T12:14:12.824Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Validation; type: Negative
- **Verdict: FAIL**
- Reshop_ValidPlusUnknown 200
- PNRs: ZJETL7 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | a valid paxId mixed with an unknown one rejected (79663) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT | dd1241a1-f905-4515-b2bd-5af7c7ef7fc6 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1095 | 8abece53-897c-4485-9e9a-14a59f777443 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 862 | 71fcf481-c180-421f-9126-d195029fcf35 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 265 | 9fb7a2d7-a182-42e8-abcb-da9df232fa3c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 21999 | 400e9029-872d-462d-bbe1-143c1096822c | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8701 | 7f30ab90-353e-467a-a26f-a124282e22ae | 05_Retrieve_req_res.json |
| 6 | Reshop_ValidPlusUnknown | POST api/v2/Reissue/Reshop | 200 | 9350 | dd1241a1-f905-4515-b2bd-5af7c7ef7fc6 | 06_Reshop_ValidPlusUnknown_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJETL7 gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758665(Booked)","PAX3":"772453758666(Booked)"}
- cleanup ZJETL7: Void 200 cid c9a2d033-9229-4cc7-8ea8-0f484fa65bee ; after: Retrieve 409 => VOIDED/CANCELLED
