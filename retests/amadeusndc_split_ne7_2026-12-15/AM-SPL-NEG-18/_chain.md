# AM-SPL-NEG-18 - Split of a voided booking is rejected

- Run: 2026-12-15T14:25:52.378Z -> 2026-12-15T14:26:37.286Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split state; type: Negative
- **Verdict: FAIL**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 41494: Amadeus PNR does not contain a valid Order
- PNRs: 9FMLT8 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Split of a voided booking rejected | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 41494: Amadeus PNR does not contain a valid Order; raw supplier payload in body | 1bcae485-e438-479c-b9f5-fb0456e6ae73 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1897 | 5df1495a-e6af-49f3-a3a5-76b33740f4c2 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 754 | 22ca5c69-ee50-4337-ad2c-b6a7e334aa3f | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 134 | dee2f018-8b04-431d-a932-c3ae6fac0135 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18332 | adf70a78-d9e6-488e-bf30-1b420d898c54 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5894 | e9f06bf4-f6ce-42c1-865c-c8d079aad86f | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 4789 | 98f26ff8-a635-4445-956b-0a1f9dcff3b2 | 06_Retrieve_BeforeVoid_req_res.json |
| 7 | Void | POST api/v2/FlightBooking/Void | 200 | 11798 | 64b114b1-e33d-45d3-a4a0-73e30889eca0 | 07_Void_req_res.json |
| 8 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 409 | 565 | 8a04ee55-cb36-4e0f-8240-643c211e96ac | 08_Retrieve_AfterVoid_req_res.json |
| 9 | Split_AfterVoid | POST api/v2/FlightBooking/Split | 409 | 681 | 1bcae485-e438-479c-b9f5-fb0456e6ae73 | 09_Split_AfterVoid_req_res.json |

## Observations

- offer 30141.6 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
- PNR 9FMLT8 gdsPNR 9FNCS7; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222796(Booked)","PAX3":"3812408222797(Booked)"}
