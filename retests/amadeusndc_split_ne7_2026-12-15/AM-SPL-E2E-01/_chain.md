# AM-SPL-E2E-01 - After a split, voiding the new PNR leaves the parent ticket open, and the parent can be voided afterwards

- Run: 2026-12-15T14:31:35.886Z -> 2026-12-15T14:33:00.007Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Void after split; type: End-to-end
- **Verdict: PASS**
- 200/200
- PNRs: 9FOAWW (voided/cancelled), 9FNQ96 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Void of the new PNR 200 | PASS | HTTP 200 | c2a44752-ef1f-42b0-abc2-37a629aae99b |
| 2 | parent ticket still open after the new PNR was voided | PASS | parent HTTP 200 SM-3812408222821(Booked) | a9ddb803-d67a-4aaa-9898-7c9f073c803c |
| 3 | Void of the parent 200 | PASS | HTTP 200 | b20342e6-384f-462a-9dc0-647fe83886b4 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2031 | 7c58a916-50de-49a7-b96e-24be59c11692 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1186 | 7bace8bf-297b-41b7-95b2-6bd3cae38543 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 133 | 0f82fea0-08a2-469c-a4f8-99f2ca33a682 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18569 | 1131c6ca-0bb4-42ab-b6a9-f6544a35f3ef | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6456 | 7c44a493-16f8-413e-8b6f-e1e8b3a6fae4 | 05_Retrieve_req_res.json |
| 6 | Split | POST api/v2/FlightBooking/Split | 200 | 18859 | c1f022bf-d443-4ab1-89b1-75d1aa4e853f | 06_Split_req_res.json |
| 7 | New_Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 5200 | 054f9a02-3b30-4322-9205-e6c19b287a1d | 07_New_Retrieve_BeforeVoid_req_res.json |
| 8 | New_Void | POST api/v2/FlightBooking/Void | 200 | 10450 | c2a44752-ef1f-42b0-abc2-37a629aae99b | 08_New_Void_req_res.json |
| 9 | New_Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 409 | 893 | 86b09425-4c2a-4360-a08d-922258cf3908 | 09_New_Retrieve_AfterVoid_req_res.json |
| 10 | Retrieve_Parent_AfterChildVoid | POST api/v2/FlightBooking/Retrieve | 200 | 4244 | a9ddb803-d67a-4aaa-9898-7c9f073c803c | 10_Retrieve_Parent_AfterChildVoid_req_res.json |
| 11 | Parent_Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 4394 | ea1aa339-e8a4-407b-9b86-eba30baf97db | 11_Parent_Retrieve_BeforeVoid_req_res.json |
| 12 | Parent_Void | POST api/v2/FlightBooking/Void | 200 | 10842 | b20342e6-384f-462a-9dc0-647fe83886b4 | 12_Parent_Void_req_res.json |
| 13 | Parent_Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 409 | 757 | 4036cf5f-07f7-4508-95dd-006c12a6395e | 13_Parent_Retrieve_AfterVoid_req_res.json |

## Observations

- offer 30141.6 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
- PNR 9FOAWW gdsPNR 9FOO7V; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222821(Booked)","PAX3":"3812408222822(Booked)"}
- Split: new PNR 9FNQ96 gdsPNR 9FO369; passengers ["PAX3:ADT"]; tickets {"PAX3":"3812408222822(Booked)"}; price 15070.8 = base 8500 + tax 6570.8; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed
