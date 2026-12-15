# MS-SPL-CAP-03 - Eligibility returns isChangeable and isSplitSupported, consistent with Retrieve.isSplitPnrSupported

- Run: 2026-12-15T12:12:51.729Z -> 2026-12-15T12:13:52.121Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Capability; type: Positive
- **Verdict: FAIL**
- Eligibility {"isChangeable":true}
- PNRs: ZJE67H (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Eligibility 200 with isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | c36ed813-2c01-4348-9901-0299cdf97950 |
| 2 | Eligibility returns isSplitSupported as a boolean (79655/79656) | FAIL | body {"isChangeable":true} | c36ed813-2c01-4348-9901-0299cdf97950 |
| 3 | Eligibility.isSplitSupported equals Retrieve.isSplitPnrSupported | FAIL | Eligibility  vs Retrieve false | c36ed813-2c01-4348-9901-0299cdf97950 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1115 | 7c5598e5-3443-40b0-a62a-6b6883c3c003 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 940 | 8bdaa059-cb80-47b7-a6ad-2dbbefb8dbb1 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 174 | f8989904-2ee0-4166-b084-56939959b5e0 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 22551 | db8d3fcb-f5a6-49e5-9c0a-ee8e3aef65a9 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7452 | 36e8f89c-e716-4d6f-a1e3-6defd712a129 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 5422 | c36ed813-2c01-4348-9901-0299cdf97950 | 06_Eligibility_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJE67H gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758657(Booked)","PAX3":"772453758658(Booked)"}
- advertised split capability: Retrieve.isSplitPnrSupported=false, Eligibility.isSplitSupported= (isChangeable true) -> graded as NO split support
- cleanup ZJE67H: Void 200 cid f835e05f-6960-4526-a7bd-5758c6925836 ; after: Retrieve 409 => VOIDED/CANCELLED
