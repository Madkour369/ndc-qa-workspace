# AM-SPL-POS-14 - Optional identifiers: Split without gdsPNR and without surName

- Run: 2026-12-15T14:20:05.973Z -> 2026-12-15T14:20:50.580Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split; type: Positive
- **Verdict: PASS**
- HTTP 400 NDC-INT-TEC-A0001 | Invalid request. Please check the request parameters and try again. | NotEmptyValidator: GdsPNR is required for AmadeusNDC: send the Amadeus (1A) record locator of the booking.
- PNRs: 9FLEOO (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Split without gdsPNR/surName: 200, or a clear 400 naming the field | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / NotEmptyValidator: GdsPNR is required for AmadeusNDC: send the Amadeus (1A) record locator of the booking. | 5a1a37bc-b9f7-491f-a0dd-163de4de534c |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1907 | 4a161f24-7fc1-43c7-a515-425c43d5f522 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1297 | 7bb4c991-22a5-44dc-abcf-89f70dcb9eac | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 199 | a53642e7-54e4-4a77-b37a-909309904894 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 17924 | a12723ca-e0cf-4da0-b026-2ef03d8e2e7a | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5860 | ceeaf4bc-5719-4318-9270-0758a69813b3 | 05_Retrieve_req_res.json |
| 6 | Split_NoGdsPnr_NoSurname | POST api/v2/FlightBooking/Split | 400 | 126 | 5a1a37bc-b9f7-491f-a0dd-163de4de534c | 06_Split_NoGdsPnr_NoSurname_req_res.json |

## Observations

- offer 30141.6 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
- PNR 9FLEOO gdsPNR 9FLSW6; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222772(Booked)","PAX3":"3812408222773(Booked)"}
- cleanup 9FLEOO: Void 200 cid 955239e7-73f8-43e4-9c7d-dd1dbb6fcf92 ; after: Retrieve 409 => VOIDED/CANCELLED
