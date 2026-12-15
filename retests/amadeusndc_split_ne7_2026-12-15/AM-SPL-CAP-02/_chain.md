# AM-SPL-CAP-02 - Retrieve advertises split support (isSplitPnrSupported = true) on a ticketed multi-passenger booking, consistent with the Split endpoint

- Run: 2026-12-15T14:08:59.785Z -> 2026-12-15T14:10:27.574Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Capability; type: Positive
- **Verdict: FAIL**
- isSplitPnrSupported false; Split 200
- PNRs: 9FJSBJ (voided/cancelled), 9FKRXI (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | every passenger has a ticket | PASS | 2 passengers, tickets {"PAX2":"3812408222704(Booked)","PAX3":"3812408222705(Booked)"} | 4c0c412a-b1b0-40e7-b416-34e8ea2f8be1 |
| 2 | isSplitPnrSupported is a boolean | PASS | isSplitPnrSupported false | 4c0c412a-b1b0-40e7-b416-34e8ea2f8be1 |
| 3 | isSplitPnrSupported matches what the Split endpoint does (true when Split succeeds) | FAIL | Retrieve isSplitPnrSupported false; Split HTTP 200 -> new PNR 9FKRXI | 4f3618ca-64ab-4caa-8551-826bf09e7cf3 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3163 | d591e1a6-e00c-449e-b989-edfec2cc32da | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 2577 | 95dd4614-90ee-4f4d-bdc9-cd31ad05fc0e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 276 | d9d4bdf1-b25c-4d73-8c99-3a662eaf4e02 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 21844 | a2fec518-5639-43e1-a840-b2bba00d091b | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5875 | 4c0c412a-b1b0-40e7-b416-34e8ea2f8be1 | 05_Retrieve_req_res.json |
| 6 | Split_1of2 | POST api/v2/FlightBooking/Split | 200 | 20121 | 4f3618ca-64ab-4caa-8551-826bf09e7cf3 | 06_Split_1of2_req_res.json |

## Observations

- offer 21741.6 EGP canBeHeld true: SM475 CAI-JED 2027-01-14T06:05:00
- PNR 9FJSBJ gdsPNR 9FKQX4; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222704(Booked)","PAX3":"3812408222705(Booked)"}
- Split_1of2: new PNR 9FKRXI gdsPNR 9FLLQE; passengers ["PAX3:ADT"]; tickets {"PAX3":"3812408222705(Booked)"}; price 10870.8 = base 4300 + tax 6570.8; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed
- cleanup 9FJSBJ: Void 200 cid df8f0f8f-673a-456c-8f54-d1d3c3e08590 ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup 9FKRXI: Void 200 cid 815471f4-d77d-4eb0-9d4f-8eb9aa9faf24 ; after: Retrieve 409 => VOIDED/CANCELLED
