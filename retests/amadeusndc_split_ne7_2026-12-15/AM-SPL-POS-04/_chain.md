# AM-SPL-POS-04 - An adult who travels with an infant is split: the infant moves with the adult (adult listed only)

- Run: 2026-12-15T14:13:18.039Z -> 2026-12-15T14:14:10.392Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split; type: Positive
- **Verdict: FAIL**
- Split HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: Passengers 'PAX2' and 'PAX3' are an adult and infant travelling together and must be moved together.
- PNRs: 9FLO3V (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Split 200 with a new PNR | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: Passengers 'PAX2' and 'PAX3' are an adult and infant travelling together and must be moved together. | d03c501f-e916-475e-bb56-db6f3ba45e55 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2039 | 06a2512f-20ff-49f3-8a05-7ad2afcce074 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1327 | 73ea6a08-8ee9-4ac5-8596-1c8279426b91 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 171 | 0ed21e66-285d-46cd-b100-23373c416757 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 20566 | 35c42c81-3875-44cf-9b56-039ba29f1a0e | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5724 | be2c9d20-70cb-44bf-8989-1be9d4450093 | 05_Retrieve_req_res.json |
| 6 | Split_AdultOnly_InfantFollows | POST api/v2/FlightBooking/Split | 409 | 2852 | d03c501f-e916-475e-bb56-db6f3ba45e55 | 06_Split_AdultOnly_InfantFollows_req_res.json |

## Observations

- offer 27108.4 EGP canBeHeld true: SM475 CAI-JED 2027-01-14T06:05:00
- PNR 9FLO3V gdsPNR 9FL2QH; passengers ["PAX3:INF>PAX2","PAX2:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222747(Booked)","PAX3":"3812408222746(Booked)","PAX4":"3812408222748(Booked)"}
- cleanup 9FLO3V: Void 200 cid 6324e470-4ce8-4733-8311-2716bc14f26a ; after: Retrieve 409 => VOIDED/CANCELLED
