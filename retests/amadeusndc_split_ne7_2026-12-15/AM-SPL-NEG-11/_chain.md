# AM-SPL-NEG-11 - A child cannot be split alone (unaccompanied minor)

- Run: 2026-12-15T14:28:15.904Z -> 2026-12-15T14:29:47.080Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split pairing; type: Negative
- **Verdict: FAIL**
- Split_ChildOnly 200
- PNRs: 9FNPN2 (voided/cancelled), 9FOVWW (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | a child alone rejected (unaccompanied minor) | FAIL | HTTP 200; NEW PNR CREATED 9FOVWW | d63c63be-0c96-4829-bdf7-76734599671a |
| 2 | original booking still holds every passenger and ticket | FAIL | passengers ["PAX2","PAX3"]; tickets {"PAX2":"3812408222807(Booked)","PAX3":"3812408222808(Booked)"} | c8df8bcf-1c5c-495e-8c56-6dfde2cc517f |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2499 | 67f145d7-b351-4624-948c-3a3edb2e43d8 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1052 | b84af856-d51a-42f7-9272-d736dfb2609c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 178 | 7807225d-830b-4f61-92b6-93455be685b4 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18297 | 11e54ec8-4386-42d4-8963-5787979cb0c9 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6418 | 821205a6-ff98-4d50-b572-e176129a0b94 | 05_Retrieve_req_res.json |
| 6 | Split_ChildOnly | POST api/v2/FlightBooking/Split | 200 | 20998 | d63c63be-0c96-4829-bdf7-76734599671a | 06_Split_ChildOnly_req_res.json |
| 7 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 5067 | c8df8bcf-1c5c-495e-8c56-6dfde2cc517f | 07_Retrieve_After_req_res.json |

## Observations

- offer 41162.4 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
- PNR 9FNPN2 gdsPNR 9FMW79; passengers ["PAX2:ADT","PAX3:ADT","PAX4:CHD"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222807(Booked)","PAX3":"3812408222808(Booked)","PAX4":"3812408222809(Booked)"}
- Split_ChildOnly: NEW PNR 9FOVWW created with ["PAX4:CHD"]
- cleanup 9FNPN2: Void 200 cid ef442864-d4b6-4cd4-b4ad-30f4bb215d9b ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup 9FOVWW: Void 200 cid 157e1957-46fa-4695-89c2-fb1181fa2521 ; after: Retrieve 409 => VOIDED/CANCELLED
