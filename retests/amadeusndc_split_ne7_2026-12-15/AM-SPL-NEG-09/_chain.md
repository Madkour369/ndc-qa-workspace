# AM-SPL-NEG-09 - An infant cannot be split away from its adult

- Run: 2026-12-15T14:09:52.028Z -> 2026-12-15T14:10:54.507Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split pairing; type: Negative
- **Verdict: PASS**
- Split_InfantOnly 409
- PNRs: 9FKA64 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | an infant alone rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: Passengers 'PAX2' and 'PAX3' are an adult and infant travelling together and must be moved together. | 1caee336-3cc5-4cbf-9a1b-5ffa4547e4b3 |
| 2 | original booking still holds every passenger and ticket | PASS | passengers ["PAX3","PAX2","PAX4"]; tickets {"PAX2":"3812408222719(Booked)","PAX3":"3812408222718(Booked)","PAX4":"3812408222720(Booked)"} | 46c294b0-9e65-4754-a7d9-f47ec2df0404 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2313 | 68ea15ef-9bb1-4d5b-84f8-1702ee8a80b5 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 968 | 899f460a-f9f4-4acb-b628-e426fe57fe5e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 208 | 32a8ba40-ed1e-4cb5-9289-05a67c1852d2 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 20948 | 5b5019c3-b849-49b4-aec6-fe5571b58542 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6234 | df36f51c-f4a1-4c9a-9811-49dd16e35b83 | 05_Retrieve_req_res.json |
| 6 | Split_InfantOnly | POST api/v2/FlightBooking/Split | 409 | 3106 | 1caee336-3cc5-4cbf-9a1b-5ffa4547e4b3 | 06_Split_InfantOnly_req_res.json |
| 7 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 5693 | 46c294b0-9e65-4754-a7d9-f47ec2df0404 | 07_Retrieve_After_req_res.json |

## Observations

- offer 27108.4 EGP canBeHeld true: SM477 CAI-JED 2027-01-14T14:00:00
- PNR 9FKA64 gdsPNR 9FKRCP; passengers ["PAX3:INF>PAX2","PAX2:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222719(Booked)","PAX3":"3812408222718(Booked)","PAX4":"3812408222720(Booked)"}
- cleanup 9FKA64: Void 200 cid c9ebbea0-e7d3-4899-afda-2b06fee61adf ; after: Retrieve 409 => VOIDED/CANCELLED
