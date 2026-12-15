# AM-SPL-POS-02 - Split one of three adults

- Run: 2026-12-15T14:12:59.063Z -> 2026-12-15T14:13:05.982Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split; type: Positive
- **Verdict: BLOCKED**
- Book HTTP 409 NDC-INT-BYP-A0001 | The requested flight or class is no longer available. | 40517: GDS ERROR: UNABLE TO CREATE THE ORDER - NOT AVAILABLE AND WAITLIST IS CLOSED, NOT AVAILABLE AND WAITLIST CLOSED (AIRLINE SM)
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2927 | e6a64b5e-d8e5-4f35-970a-805f4c6fb8a0 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 925 | e84229e3-40cb-4551-994b-9b63b696a478 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 139 | 2a0b68f4-ef2a-4979-98cd-5ad86d481c89 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 2893 | ae078ed2-bf95-479f-aa78-6d149ef8eeb0 | 04_Book_req_res.json |

## Observations

- offer 32612.4 EGP canBeHeld true: SM477 CAI-JED 2027-01-14T14:00:00
