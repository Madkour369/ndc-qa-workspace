# AM-SPL-NEG-12 - A child cannot be left alone on the parent PNR (both adults moved)

- Run: 2026-12-15T14:12:05.712Z -> 2026-12-15T14:13:12.061Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split pairing; type: Negative
- **Verdict: FAIL**
- Split_BothAdults_ChildLeftAlone 409
- PNRs: 9FLEVY (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | both adults moved, child left alone on the parent: rejected | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 43286: Unable to Split the Order - Multiple passenger split is not allowed. Please try again with single passenger.; raw supplier payload in body | a9d1c071-f10d-47fb-843a-7261ed396155 |
| 2 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3","PAX4"]; tickets {"PAX2":"3812408222734(Booked)","PAX3":"3812408222735(Booked)","PAX4":"3812408222736(Booked)"} | 98c44544-678d-469a-9b16-f74cc1b16a59 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1836 | 345d8a1e-5146-437b-b4d4-35f5c617e55c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 977 | d11bcc3e-06ea-4209-b8e7-9a1eee9f5016 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 171 | 6b29f1d4-2219-4d42-86de-0331275b952d | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 24452 | 66a3d7e7-23d5-40b1-9f7c-2f9c12d5c737 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7053 | e2f6382b-901a-49e5-9777-b26ab132bdb5 | 05_Retrieve_req_res.json |
| 6 | Split_BothAdults_ChildLeftAlone | POST api/v2/FlightBooking/Split | 409 | 4711 | a9d1c071-f10d-47fb-843a-7261ed396155 | 06_Split_BothAdults_ChildLeftAlone_req_res.json |
| 7 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 5165 | 98c44544-678d-469a-9b16-f74cc1b16a59 | 07_Retrieve_After_req_res.json |

## Observations

- offer 31537.4 EGP canBeHeld true: SM475 CAI-JED 2027-01-14T06:05:00
- PNR 9FLEVY gdsPNR 9FKWJ5; passengers ["PAX2:ADT","PAX3:ADT","PAX4:CHD"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222734(Booked)","PAX3":"3812408222735(Booked)","PAX4":"3812408222736(Booked)"}
- cleanup 9FLEVY: Void 200 cid 75ff8dee-7944-4817-bb7a-e40ba38ecf8a ; after: Retrieve 409 => VOIDED/CANCELLED
