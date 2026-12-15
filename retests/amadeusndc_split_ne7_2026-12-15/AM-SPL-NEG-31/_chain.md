# AM-SPL-NEG-31 - A child cannot be left alone on the parent by two single-adult splits in a row

- Run: 2026-12-15T14:37:45.321Z -> 2026-12-15T14:39:44.963Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split pairing; type: Negative
- **Verdict: FAIL**
- Split_FirstAdult 200, Split_SecondAdult_ChildLeftAlone 200
- PNRs: 9FOIXM (voided/cancelled), 9FP8BC (voided/cancelled), 9FPHQS (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | first adult split allowed (the other adult stays with the child): 200 with a new PNR | PASS | HTTP 200 | 6195bb64-5b34-4c6d-8f68-fd0947bc7344 |
| 2 | second adult split rejected: the child would be left alone on the parent | FAIL | HTTP 200; NEW PNR CREATED 9FPHQS | b3ea5cfb-fe93-4314-af33-bc5304ca6e08 |
| 3 | original booking keeps every passenger not moved by the accepted split (PAX2 moved) and their tickets | FAIL | passengers ["PAX4"]; tickets {"PAX4":"3812408222839(Booked)"} | e5d6b936-3b9c-4c5f-8b05-61ab3070f0bf |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3665 | 646697ca-b3b9-4a9c-bb4f-c15bf8fe5c3e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 781 | 9c42c508-f797-4928-a72b-e185526bd6c0 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 183 | f5e4c6ba-d6a1-4602-8c6c-488fe291975e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18519 | caf72d0c-ed79-4e5e-9ad1-60cf8b74a746 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6027 | 85eb14af-2afc-4b85-96c8-6eae75cccd3f | 05_Retrieve_req_res.json |
| 6 | Split_FirstAdult | POST api/v2/FlightBooking/Split | 200 | 20036 | 6195bb64-5b34-4c6d-8f68-fd0947bc7344 | 06_Split_FirstAdult_req_res.json |
| 7 | Split_SecondAdult_ChildLeftAlone | POST api/v2/FlightBooking/Split | 200 | 18270 | b3ea5cfb-fe93-4314-af33-bc5304ca6e08 | 07_Split_SecondAdult_ChildLeftAlone_req_res.json |
| 8 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 4508 | e5d6b936-3b9c-4c5f-8b05-61ab3070f0bf | 08_Retrieve_After_req_res.json |

## Observations

- offer 43087.4 EGP canBeHeld true: SM471 CAI-JED 2027-02-09T01:25:00
- PNR 9FOIXM gdsPNR 9FPJ2N; passengers ["PAX2:ADT","PAX3:ADT","PAX4:CHD"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222837(Booked)","PAX3":"3812408222838(Booked)","PAX4":"3812408222839(Booked)"}
- Split_FirstAdult: NEW PNR 9FP8BC created with ["PAX2:ADT"]
- Split_SecondAdult_ChildLeftAlone: NEW PNR 9FPHQS created with ["PAX3:ADT"]
- cleanup 9FOIXM: Void 200 cid 900dd0fc-f387-49e1-a6e2-f3abb54a2120 ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup 9FP8BC: Void 200 cid 8cbba092-b868-42ae-b4ee-71190a53499b ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup 9FPHQS: Void 200 cid aca4537d-6129-4d68-8147-98252e5dec56 ; after: Retrieve 409 => VOIDED/CANCELLED
