# AM-SPL-POS-06 - An adult and a child are split together, leaving the other adult on the parent

- Run: 2026-12-15T14:16:29.049Z -> 2026-12-15T14:17:23.007Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split; type: Positive
- **Verdict: FAIL**
- Split HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 43286: Unable to Split the Order - Multiple passenger split is not allowed. Please try again with single passenger.
- PNRs: 9FLZGT (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Split 200 with a new PNR | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 43286: Unable to Split the Order - Multiple passenger split is not allowed. Please try again with single passenger. | 24b49fe5-3bab-4a71-83c0-05c514c8bd48 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1952 | 8d2c2ac0-5f01-406b-89a9-4cb9f9241255 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 828 | a128bd56-4028-44d8-9f44-53862349ac8c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 173 | 756bb4d7-139d-45bc-8c50-b7dddd8e8f7e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18894 | 5fa1bf83-6b21-4bb8-8fac-e4857ee6d791 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6531 | 989cd3b9-3c76-42e5-bf2b-e6c2de65f782 | 05_Retrieve_req_res.json |
| 6 | Split_AdultAndChild | POST api/v2/FlightBooking/Split | 409 | 4452 | 24b49fe5-3bab-4a71-83c0-05c514c8bd48 | 06_Split_AdultAndChild_req_res.json |

## Observations

- offer 43087.4 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
- PNR 9FLZGT gdsPNR 9FKW56; passengers ["PAX2:ADT","PAX3:ADT","PAX4:CHD"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222759(Booked)","PAX3":"3812408222760(Booked)","PAX4":"3812408222761(Booked)"}
- cleanup 9FLZGT: Void 200 cid 965d2c7e-b305-4f77-9da5-b9ae61ada034 ; after: Retrieve 409 => VOIDED/CANCELLED
