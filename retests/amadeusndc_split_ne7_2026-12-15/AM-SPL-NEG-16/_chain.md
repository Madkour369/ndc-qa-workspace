# AM-SPL-NEG-16 - Very long or special-character passengerId: no 5xx and not echoed

- Run: 2026-12-15T14:24:51.321Z -> 2026-12-15T14:25:52.377Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split validation; type: Boundary
- **Verdict: FAIL**
- Split_SpecialCharId 409, Split_LongId 409
- PNRs: 9FNPI7 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | special/long id rejected, no 5xx | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: Passenger id(s) 'PAX<script>alert(1)</script>' are not on booking 9FMQMP. Use the passenger ids returned by Retrieve for this booking. | fdbc2223-9df0-4681-ba4e-702cd05018ab |
| 2 | the sent id is not echoed back | FAIL | reflected: true | fdbc2223-9df0-4681-ba4e-702cd05018ab |
| 3 | special/long id rejected, no 5xx | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: Passenger id(s) 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA' are not on booking 9FM | 85d7db1f-6934-4483-ab03-2c7090106161 |
| 4 | the sent id is not echoed back | FAIL | reflected: true | 85d7db1f-6934-4483-ab03-2c7090106161 |
| 5 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3"]; tickets {"PAX2":"3812408222790(Booked)","PAX3":"3812408222791(Booked)"} | e2092805-3540-4d98-b9d9-8318c5b226bc |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1858 | 1060d2ef-15a8-464d-8aec-365f457a2925 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 901 | 8cf16af6-4e58-4d4c-8fd3-752b823cae20 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 159 | 8d601c58-7077-4f94-a13d-9203f1bf3acd | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 21645 | 238a5973-d4b2-4682-97d2-9c2408010294 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6045 | aea4b00d-66c4-4377-bde3-c1732b8d4713 | 05_Retrieve_req_res.json |
| 6 | Split_SpecialCharId | POST api/v2/FlightBooking/Split | 409 | 2577 | fdbc2223-9df0-4681-ba4e-702cd05018ab | 06_Split_SpecialCharId_req_res.json |
| 7 | Split_LongId | POST api/v2/FlightBooking/Split | 409 | 2894 | 85d7db1f-6934-4483-ab03-2c7090106161 | 07_Split_LongId_req_res.json |
| 8 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 4559 | e2092805-3540-4d98-b9d9-8318c5b226bc | 08_Retrieve_After_req_res.json |

## Observations

- offer 30141.6 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
- PNR 9FNPI7 gdsPNR 9FMQMP; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222790(Booked)","PAX3":"3812408222791(Booked)"}
- cleanup 9FNPI7: Void 200 cid 1aab9cbf-fb8c-4bb0-9d32-9cc97f133426 ; after: Retrieve 409 => VOIDED/CANCELLED
