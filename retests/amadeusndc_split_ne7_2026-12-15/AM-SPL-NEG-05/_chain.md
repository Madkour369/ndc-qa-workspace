# AM-SPL-NEG-05 - passengerTypeCode does not match the type of the passengerId

- Run: 2026-12-15T14:13:06.964Z -> 2026-12-15T14:14:06.041Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split validation; type: Negative
- **Verdict: PASS**
- Split_CHD_with_ADT_Id 409
- PNRs: 9FLHNA (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | an ADT id listed as CHD rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: Passenger type does not match booking 9FL3VE: 'PAX3' is ADT, not CHD. List each passenger id under its own passenger type. | cd1e71d6-36eb-4ac1-8ab7-69a553cc0380 |
| 2 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3","PAX4"]; tickets {"PAX2":"3812408222741(Booked)","PAX3":"3812408222742(Booked)","PAX4":"3812408222743(Booked)"} | 235a0464-f5a0-4d24-839c-271bebb6f59e |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2042 | 9cf1a0ca-d7ff-49ec-8f3b-15fe035cb0f1 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1683 | 379019cd-b106-497c-b9b9-4585a948953e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 223 | ea85bffc-e32d-4f23-99b7-aa2cfe99d13e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 20472 | c005693b-b8d0-40ed-87c2-689307527ba3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7213 | 68490ce6-4ffa-4e00-a2be-eff2acf570e8 | 05_Retrieve_req_res.json |
| 6 | Split_CHD_with_ADT_Id | POST api/v2/FlightBooking/Split | 409 | 2784 | cd1e71d6-36eb-4ac1-8ab7-69a553cc0380 | 06_Split_CHD_with_ADT_Id_req_res.json |
| 7 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 5671 | 235a0464-f5a0-4d24-839c-271bebb6f59e | 07_Retrieve_After_req_res.json |

## Observations

- offer 31537.4 EGP canBeHeld true: SM479 CAI-JED 2027-01-14T22:40:00
- PNR 9FLHNA gdsPNR 9FL3VE; passengers ["PAX2:ADT","PAX3:ADT","PAX4:CHD"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222741(Booked)","PAX3":"3812408222742(Booked)","PAX4":"3812408222743(Booked)"}
- cleanup 9FLHNA: Void 200 cid cb8e28d6-2858-493b-8b39-522499138a95 ; after: Retrieve 409 => VOIDED/CANCELLED
