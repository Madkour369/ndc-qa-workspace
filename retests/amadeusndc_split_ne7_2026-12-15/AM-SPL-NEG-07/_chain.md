# AM-SPL-NEG-07 - passengerId in a different letter case

- Run: 2026-12-15T14:22:32.415Z -> 2026-12-15T14:23:54.946Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split validation; type: Negative
- **Verdict: PASS** (re-graded from FAIL: harness fix, the accepted lower-case split legitimately moved PAX3)
- Split_LowerCaseId 200
- PNRs: 9FN2KE (voided/cancelled), 9FNRVZ (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | lower-case id: 4xx, or 200 moving exactly that passenger; no 5xx | PASS | HTTP 200 new PNR 9FNRVZ ["PAX3"] | 33f5c950-6d4f-4890-a0c7-ce051a705123 |
| 2 | original booking keeps every passenger not moved by the accepted split (PAX3 moved) and their tickets | PASS | passengers ["PAX2"]; tickets {"PAX2":"3812408222782(Booked)"} | 5da274a6-2c78-471c-ab7d-579ac9add8f3 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3968 | 709a0516-85b9-4c33-aeb0-aaf5028f3ff9 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 810 | 0c36a894-9315-4ca7-8d75-c68d93671677 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 182 | 7ea01c16-869d-4bb4-8682-8cef828d398b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18649 | 00a1c783-e44b-4fd2-8d26-c24138a0d5c0 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5557 | 036e86c7-a4f8-4d3b-a6d8-29b0665fd86c | 05_Retrieve_req_res.json |
| 6 | Split_LowerCaseId | POST api/v2/FlightBooking/Split | 200 | 17137 | 33f5c950-6d4f-4890-a0c7-ce051a705123 | 06_Split_LowerCaseId_req_res.json |
| 7 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 4549 | 5da274a6-2c78-471c-ab7d-579ac9add8f3 | 07_Retrieve_After_req_res.json |

## Observations

- offer 30141.6 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
- PNR 9FN2KE gdsPNR 9FMLFS; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222782(Booked)","PAX3":"3812408222783(Booked)"}
- Split_LowerCaseId: NEW PNR 9FNRVZ created with ["PAX3:ADT"]
- cleanup 9FN2KE: Void 200 cid ad93293a-105f-4ab5-9952-6648f7418334 ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup 9FNRVZ: Void 200 cid 442877de-013f-4bbd-8875-e17f8cfde258 ; after: Retrieve 409 => VOIDED/CANCELLED
