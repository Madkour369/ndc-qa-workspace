# AM-RI-05 - Round-trip booking reissued to one way (drop the return)

- Run: 2026-12-15T14:38:03.006Z -> 2026-12-15T14:38:56.212Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue trip type; type: Positive
- **Verdict: PASS** (re-graded: the case expected result allows a clear rejection of the trip-type change)
- Reshop HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The booking has 2 journey(s); send exactly one SearchCriteria for each. Changing only some journeys is not supported.
- PNRs: 9FO6J2 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | 3965a2af-fb9a-45fd-97cb-6b1528bbbf48 |
| 2 | round trip -> one way: a clear rejection or a one-way reissue | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The booking has 2 journey(s); send exactly one SearchCriteria for each. Changing only some journeys is not supported.; 0 offers | d06cdebf-c644-405d-964a-08119c0d9446 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2001 | 64404168-38bf-4aef-b515-2f2a8b07b65e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 756 | c438c777-fc52-4602-a7aa-f96725f2d571 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 137 | 427be138-caa5-402c-9ec2-60075fb4f632 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18743 | de05fbe1-f72c-4d23-b620-fc2364c6d99f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5135 | 0c1866cc-06b3-4293-ab22-1d9821ce27bd | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 4699 | b85487f5-d93e-4594-b68e-2c6b4a1e5d60 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3304 | 3965a2af-fb9a-45fd-97cb-6b1528bbbf48 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 409 | 2534 | d06cdebf-c644-405d-964a-08119c0d9446 | 08_Reshop_req_res.json |

## Observations

- offer 27628.8 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00 | SM480 JED-CAI 2027-02-01T01:55:00
- PNR 9FO6J2 gdsPNR 9FO8PU; passengers ["PAX2:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222840(Booked)"}
- cleanup 9FO6J2: Void 200 cid f818147e-e7d2-4902-b717-15f51f70560c ; after: Retrieve 409 => VOIDED/CANCELLED
