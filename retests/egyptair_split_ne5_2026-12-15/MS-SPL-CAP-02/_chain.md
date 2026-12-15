# MS-SPL-CAP-02 - Retrieve exposes isSplitPnrSupported as a boolean on a ticketed multi-passenger booking

- Run: 2026-12-15T12:11:52.440Z -> 2026-12-15T12:12:51.727Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Capability; type: Positive
- **Verdict: PASS**
- isSplitPnrSupported false
- PNRs: ZJEJ7J (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Retrieve.isSplitPnrSupported is a boolean | PASS | isSplitPnrSupported false | 5090ea45-2391-4147-aaf8-66daa9d9cd2c |
| 2 | every passenger has a ticket | PASS | 2 passengers, tickets {"PAX2":"772453758648(Booked)","PAX3":"772453758649(Booked)"} | 5090ea45-2391-4147-aaf8-66daa9d9cd2c |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2612 | 8904c943-a6d4-46e1-8ce3-d898f3470f7a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1469 | 9ea5f7ad-3b7c-4549-a1be-b6cd6a892a4d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 224 | 67927eff-cf70-4c09-9411-aa42c257137c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 23257 | 71dcf156-abc0-451e-9cce-57e65f01cf43 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8350 | 5090ea45-2391-4147-aaf8-66daa9d9cd2c | 05_Retrieve_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJEJ7J gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758648(Booked)","PAX3":"772453758649(Booked)"}
- cleanup ZJEJ7J: Void 200 cid 3f4abb1b-d8d7-4719-a4f7-ef8fffad6a35 ; after: Retrieve 409 => VOIDED/CANCELLED
