# AM-SPL-POS-14 - Optional identifiers: Split without gdsPNR and without surName

- Run: 2026-12-15T14:11:23.972Z -> 2026-12-15T14:11:36.222Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split; type: Positive
- **Verdict: BLOCKED**
- Book HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 119: UNABLE TO RETRIEVE PNR
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1918 | 65adc4e6-2725-442e-9b8c-575722bd7ce7 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1252 | 79e2f69e-38a8-422f-9853-fc4454c90dc1 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 178 | 63d2caf4-c9ec-4281-bb81-bff10114ed87 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 8880 | b8e85bc9-9366-47f9-b664-409d288d832e | 04_Book_req_res.json |

## Observations

- offer 21741.6 EGP canBeHeld true: SM477 CAI-JED 2027-01-14T14:00:00
