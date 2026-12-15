# AM-SPL-NEG-29 - Reshop for part of a booking without a split is still rejected (split must go through FlightBooking/Split)

- Run: 2026-12-15T14:12:38.344Z -> 2026-12-15T14:13:35.471Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue partial; type: Negative
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: All passengers on the booking must change together. The booking has 2 ADT, but the request lists 1 ADT.
- PNRs: 9FMG9B (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Reshop for part of the booking rejected 409 (must split first) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: All passengers on the booking must change together. The booking has 2 ADT, but the request lists 1 ADT.; 0 offers | cdcdb47a-0b8e-461a-aa7b-a9b25ada4a57 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1634 | 395ffc42-0e2d-4b0d-8863-3877524b25a7 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 892 | 0390f8da-a103-4c8f-bbab-d8a7ce54b872 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 139 | 9c069a42-17b0-4d99-a4a0-79c91cda1431 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 26293 | ef535354-3ccf-4707-a3ba-c06d5dbd6d51 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5292 | d486bf15-ea42-484b-b4b9-cefa9e77eed6 | 05_Retrieve_req_res.json |
| 6 | Reshop_1of2_NoSplit | POST api/v2/Reissue/Reshop | 409 | 2596 | cdcdb47a-0b8e-461a-aa7b-a9b25ada4a57 | 06_Reshop_1of2_NoSplit_req_res.json |

## Observations

- offer 21741.6 EGP canBeHeld true: SM477 CAI-JED 2027-01-14T14:00:00
- PNR 9FMG9B gdsPNR 9FL7R7; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222738(Booked)","PAX3":"3812408222739(Booked)"}
- cleanup 9FMG9B: Void 200 cid d6f74694-5bbd-454a-b94d-6d30a7f8c2a9 ; after: Retrieve 409 => VOIDED/CANCELLED
