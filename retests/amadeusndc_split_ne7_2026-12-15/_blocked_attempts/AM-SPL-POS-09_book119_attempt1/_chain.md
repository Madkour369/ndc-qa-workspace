# AM-SPL-POS-09 - Split one of two adults, then reissue the PARENT PNR; the new PNR is unchanged

- Run: 2026-12-15T14:11:30.864Z -> 2026-12-15T14:11:56.389Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split + Reissue; type: End-to-end
- **Verdict: BLOCKED**
- Book HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 119: UNABLE TO RETRIEVE PNR
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 13658 | d911bad6-5a67-4746-a812-43edb8eac937 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1704 | fb73d412-2437-4c5f-a10d-724ef820141e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 193 | aadea4a5-e0b5-4796-8db8-e34613023f67 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 409 | 9948 | 1060dee5-d871-4d26-b484-f31f2fab2bf8 | 04_Book_req_res.json |

## Observations

- offer 19741.6 EGP canBeHeld true: SM471 CAI-JED 2027-01-17T02:25:00
