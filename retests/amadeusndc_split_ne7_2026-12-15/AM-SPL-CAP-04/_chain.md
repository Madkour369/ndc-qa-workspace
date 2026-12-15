# AM-SPL-CAP-04 - Held (unticketed) booking: Eligibility and Split behave consistently; CancelAfterHold cleans up every PNR

- Run: 2026-12-15T14:12:10.381Z -> 2026-12-15T14:12:59.062Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Capability; type: Negative
- **Verdict: FAIL**
- Eligibility HTTP 200; Split 200
- PNRs: 9FLAZ4 (STILL ACTIVE), 9FLALU (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | held booking: Eligibility isChangeable = false (or rejected) | PASS | HTTP 200 {"isChangeable":false} | d3a9c345-8dd7-4ebb-9a13-a0994cb95e47 |
| 2 | Split of a held booking: 200 with a new held PNR, or a clear 4xx (no 5xx, no raw XML) | PASS | HTTP 200; new PNR 9FLALU status OnHold hold until 2026-12-17T14:00:00+00:00 | 95cf38b5-d9b1-4339-8f69-6b1bb7de33d5 |
| 3 | held split keeps both PNRs on hold with the same hold expiry | PASS | parent OnHold 2026-12-17T14:00:00+00:00 / new OnHold 2026-12-17T14:00:00+00:00 | ec680124-4c07-49c9-ad53-23901801da9f |
| 4 | CancelAfterHold 9FLALU 200 | FAIL | HTTP 409 OperationNotSupported / This action is not currently supported by the selected supplier. / OperationNotSupported: AmadeusNDC does not exists | ab4de0c6-7de0-4e07-aa0b-4ee098c7a908 |
| 5 | CancelAfterHold 9FLAZ4 200 | FAIL | HTTP 409 OperationNotSupported / This action is not currently supported by the selected supplier. / OperationNotSupported: AmadeusNDC does not exists | 0b8b8d68-dfeb-461c-8881-0351fc343407 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1102 | 715db92f-997c-4243-8757-44d3f28dc83e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 782 | ec9fe8a8-eb6a-476f-a8c6-847f34f96fdb | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 253 | 41f77647-4e83-4ece-9cf3-27a1c42888e5 | 03_AddPassengerDetails_req_res.json |
| 4 | Hold | POST api/v2/FlightBooking/Hold | 200 | 8584 | 700196c5-13da-40b4-8d01-d8379143c9a8 | 04_Hold_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 3087 | c2c020c0-3c51-427b-a5f7-df0a9ac9912d | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 2603 | d3a9c345-8dd7-4ebb-9a13-a0994cb95e47 | 06_Eligibility_req_res.json |
| 7 | Split_OnHold | POST api/v2/FlightBooking/Split | 200 | 18887 | 95cf38b5-d9b1-4339-8f69-6b1bb7de33d5 | 07_Split_OnHold_req_res.json |
| 8 | Retrieve_Parent | POST api/v2/FlightBooking/Retrieve | 200 | 2384 | ec680124-4c07-49c9-ad53-23901801da9f | 08_Retrieve_Parent_req_res.json |
| 9 | CancelAfterHold_9FLALU | POST api/v2/FlightBooking/CancelAfterHold | 409 | 178 | ab4de0c6-7de0-4e07-aa0b-4ee098c7a908 | 09_CancelAfterHold_9FLALU_req_res.json |
| 10 | CancelAfterHold_9FLAZ4 | POST api/v2/FlightBooking/CancelAfterHold | 409 | 296 | 0b8b8d68-dfeb-461c-8881-0351fc343407 | 10_CancelAfterHold_9FLAZ4_req_res.json |

## Observations

- offer 21741.6 EGP canBeHeld true: SM475 CAI-JED 2027-01-14T06:05:00
- PNR 9FLAZ4 gdsPNR 9FKXLC; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability None; tickets {}
- Split_OnHold: new PNR 9FLALU gdsPNR 9FLU67; passengers ["PAX3:ADT"]; tickets {}; price 10870.8 = base 4300 + tax 6570.8; isSplitPnrSupported false; voidCapability None
- parent after split: OnHold hold 2026-12-17T14:00:00+00:00; new OnHold hold 2026-12-17T14:00:00+00:00
- cleanup 9FLAZ4: CancelAfterHold 409 cid d21af41d-2e09-4aa3-8c04-68e9ea6c4b6b OperationNotSupported | This action is not currently supported by the selected supplier. | OperationNotSupported: AmadeusNDC does not exists; after: OnHold  => STILL ACTIVE
- cleanup 9FLALU: CancelAfterHold 409 cid 7d1345a3-1fea-4523-ac6f-5c857142ca03 OperationNotSupported | This action is not currently supported by the selected supplier. | OperationNotSupported: AmadeusNDC does not exists; after: OnHold  => STILL ACTIVE
