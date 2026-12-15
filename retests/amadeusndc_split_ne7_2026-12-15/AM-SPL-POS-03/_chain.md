# AM-SPL-POS-03 - Split two of three adults together

- Run: 2026-12-15T14:15:19.002Z -> 2026-12-15T14:16:29.046Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split; type: Positive
- **Verdict: FAIL**
- Split HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 43286: Unable to Split the Order - Multiple passenger split is not allowed. Please try again with single passenger.
- PNRs: 9FLA6M (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Split 200 with a new PNR | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 43286: Unable to Split the Order - Multiple passenger split is not allowed. Please try again with single passenger. | fc8ae9a5-a8af-48ea-a6b1-d9fc8452ec0a |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 11694 | 611d1773-1819-4824-8b5b-3c408ee35eb8 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1036 | c29f8fad-422d-427e-a7d1-57fddb2d74a0 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 180 | 1b2d4c4b-e733-44e0-acc3-240399087e7b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 25016 | f3a102f3-2143-4e6d-8a46-0d13b93ab415 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7271 | 5d5e2760-2982-40ac-9227-7793fedae7ce | 05_Retrieve_req_res.json |
| 6 | Split_2of3 | POST api/v2/FlightBooking/Split | 409 | 4556 | fc8ae9a5-a8af-48ea-a6b1-d9fc8452ec0a | 06_Split_2of3_req_res.json |

## Observations

- offer 45212.4 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
- PNR 9FLA6M gdsPNR 9FL7T5; passengers ["PAX2:ADT","PAX3:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222756(Booked)","PAX3":"3812408222758(Booked)","PAX4":"3812408222757(Booked)"}
- cleanup 9FLA6M: Void 200 cid cccadcdc-3b10-4bdd-b5f0-9182afa2361e ; after: Retrieve 409 => VOIDED/CANCELLED
