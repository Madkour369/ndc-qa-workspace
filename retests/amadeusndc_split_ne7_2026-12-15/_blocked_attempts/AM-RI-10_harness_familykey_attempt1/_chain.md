# AM-RI-10 - Reshop of the booked date: the same flight and fare has a 0 difference

- Run: 2026-12-15T14:41:07.500Z -> 2026-12-15T14:41:54.103Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue same fare; type: Positive
- **Verdict: BLOCKED**
- booked flight/family not offered
- PNRs: 9FP2Y2 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2179 | b4bab42c-7d72-4a02-8f4a-899319da5073 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 742 | 2a7b4491-c7ba-466b-a145-43bad0040ff5 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 130 | 77b7bb71-16ac-484d-93e9-32fef8f933ac | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 17323 | e7242c73-cf0e-41e3-8aca-9a89ffde0e71 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 4932 | 792e281a-cbf9-4793-a1dd-30f69d3ba893 | 05_Retrieve_req_res.json |
| 6 | Reshop_SameDate | POST api/v2/Reissue/Reshop | 200 | 5804 | b481de52-5cfd-4e58-9cbb-793f64ed9854 | 06_Reshop_SameDate_req_res.json |

## Observations

- offer 14370.8 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
- PNR 9FP2Y2 gdsPNR 9FQ8TQ; passengers ["PAX2:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222847(Booked)"}
- booked ["SM471 CAI-JED 2027-01-26T01:25"] family VEGOW-ADT; same-flight offer not found
- cleanup 9FP2Y2: Void 200 cid 25eea20c-547b-4bd1-a1a2-dbfddb78fdcd ; after: Retrieve 409 => VOIDED/CANCELLED
