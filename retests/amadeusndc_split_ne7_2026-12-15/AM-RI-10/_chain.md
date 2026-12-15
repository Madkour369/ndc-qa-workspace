# AM-RI-10 - Reshop of the booked date: the same flight and fare has a 0 difference

- Run: 2026-12-15T14:43:01.477Z -> 2026-12-15T14:43:49.681Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue same fare; type: Positive
- **Verdict: FAIL** (graded post-run on the same-family, same-price offer SM475)
- same fare re-priced with taxDifference 128.8 (expected 0)
- PNRs: 9FPBO5 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | same fare (same family, same base and tax, same date: SM475 SPECIALEU 15070.8 = 8500 + 6570.8, the booked SM471 no longer sells SPECIAL): baseDifference 0, taxDifference 0, totalPayable = penalty | FAIL | modifyPrice baseDifference 0, taxDifference 128.8, penalty 1622, totalPayable 1750.8, totalPayableWithoutPenalty 128.8 (booked fare 15070.8 = base 8500 + tax 6570.8; offer fare 15070.8 = base 8500 + tax 6570.8) | f0494c8d-a2f1-4adb-ae2f-a61ec444a85d |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2149 | 3547bfb8-6b0e-4772-8c35-4410fae2fe1f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 725 | 41114881-7921-4dd1-9796-cc014250a74a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 175 | d5c6cd5e-cd46-4289-a9a1-afa957f3982e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 17234 | 1f28082a-a541-4ae7-a02b-ee688064a070 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6086 | 712a667a-15b4-4c45-b29d-5fcc2f91a46e | 05_Retrieve_req_res.json |
| 6 | Reshop_SameDate | POST api/v2/Reissue/Reshop | 200 | 5114 | f0494c8d-a2f1-4adb-ae2f-a61ec444a85d | 06_Reshop_SameDate_req_res.json |

## Observations

- post-run: the booked flight SM471 offers only ECONOMYEU on the same date; same family and price is offered on SM475 (SPECIALEU/K 15070.8); its modifyPrice still charges taxDifference 128.8
- offer 15070.8 EGP canBeHeld true: SM471 CAI-JED 2027-02-16T01:25:00
- PNR 9FPBO5 gdsPNR 9FQHKH; passengers ["PAX2:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222853(Booked)"}
- booked ["SM471 CAI-JED 2027-02-16T01:25"] family SPECIALEU; same-flight offer not found
- cleanup 9FPBO5: Void 200 cid 702c7aab-6ce7-4836-b07e-8a97fa4cfe80 ; after: Retrieve 409 => VOIDED/CANCELLED
