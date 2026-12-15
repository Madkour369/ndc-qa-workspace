# AM-SPL-NEG-27 - Repeating the same Split after the passenger already moved

- Run: 2026-12-15T14:28:26.697Z -> 2026-12-15T14:29:59.541Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split idempotency; type: Negative
- **Verdict: PASS**
- 200/409
- PNRs: 9FOBLD (voided/cancelled), 9FORH8 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | repeating the same Split is rejected (no third PNR) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: Passenger id(s) 'PAX4' are not on booking 9FOKGB. Use the passenger ids returned by Retrieve for this booking. | 99addc0c-5615-4d2f-8ae1-e9556d29930e |
| 2 | parent still holds the other two adults | PASS | ["PAX2","PAX3"] | 4f765640-1abc-45e2-8886-3bb668c23479 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1934 | c4e4b0f6-d45c-4939-b2b6-593c9eb495b3 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1001 | b8127681-577f-4258-820b-e2fdcc7da80d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 177 | 59b8d403-1836-471d-9ba1-6110dea3c998 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18865 | 684cef46-d2c7-4281-98e6-38ae2d85cac8 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5720 | 036bcc64-7950-46c3-a1de-0d20bd70f08e | 05_Retrieve_req_res.json |
| 6 | Split_First | POST api/v2/FlightBooking/Split | 200 | 22046 | d1916413-6183-42cb-83cb-3c1d2d34b9e9 | 06_Split_First_req_res.json |
| 7 | Split_Repeat | POST api/v2/FlightBooking/Split | 409 | 2643 | 99addc0c-5615-4d2f-8ae1-e9556d29930e | 07_Split_Repeat_req_res.json |
| 8 | Retrieve_Parent | POST api/v2/FlightBooking/Retrieve | 200 | 5089 | 4f765640-1abc-45e2-8886-3bb668c23479 | 08_Retrieve_Parent_req_res.json |

## Observations

- offer 45212.4 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
- PNR 9FOBLD gdsPNR 9FOKGB; passengers ["PAX2:ADT","PAX3:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222810(Booked)","PAX3":"3812408222812(Booked)","PAX4":"3812408222811(Booked)"}
- Split_First: new PNR 9FORH8 gdsPNR 9FOH9N; passengers ["PAX4:ADT"]; tickets {"PAX4":"3812408222811(Booked)"}; price 15070.8 = base 8500 + tax 6570.8; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed
- cleanup 9FOBLD: Void 200 cid f3246d9e-49a2-402f-a55c-3876ddecba33 ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup 9FORH8: Void 200 cid cf4da7c5-9268-4026-b5e8-d5d5e7053956 ; after: Retrieve 409 => VOIDED/CANCELLED
