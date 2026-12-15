# AM-SPL-NEG-30 - After a split, the parent cannot split a passenger that already moved, and the new PNR cannot split the parent's passenger

- Run: 2026-12-15T14:29:59.543Z -> 2026-12-15T14:31:35.884Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split cross-booking; type: Negative
- **Verdict: PASS**
- 409/409
- PNRs: 9FOSAR (voided/cancelled), 9FOB4I (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | parent cannot split a passenger that already moved | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: Passenger id(s) 'PAX4' are not on booking 9FNVWU. Use the passenger ids returned by Retrieve for this booking. | 75ce7a50-aecd-4ffa-ad13-3af4851e8bd7 |
| 2 | new PNR cannot split a passenger of the parent | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: Passenger id(s) 'PAX3' are not on booking 9FOW9W. Use the passenger ids returned by Retrieve for this booking. | 82ad9730-152d-472e-b29c-a8ead028bc83 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1538 | 17a6f650-2691-4a63-bb8e-8ecce15f9d3e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 968 | 387b672a-ff5c-403d-9755-847108e3b1b1 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 179 | 6c6024a8-26cc-4c06-bbf0-804a5942716e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 21148 | 639a3310-2d48-42e6-abd1-ab233c5c94bd | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6245 | 9cb9a9b3-0f29-4c29-ba9b-1b5bca10c608 | 05_Retrieve_req_res.json |
| 6 | Split_First | POST api/v2/FlightBooking/Split | 200 | 22059 | a4c412a2-9f35-4fa4-8bf8-19ba5898c505 | 06_Split_First_req_res.json |
| 7 | Split_Parent_MovedId | POST api/v2/FlightBooking/Split | 409 | 3142 | 75ce7a50-aecd-4ffa-ad13-3af4851e8bd7 | 07_Split_Parent_MovedId_req_res.json |
| 8 | Split_NewPNR_ParentId | POST api/v2/FlightBooking/Split | 409 | 2624 | 82ad9730-152d-472e-b29c-a8ead028bc83 | 08_Split_NewPNR_ParentId_req_res.json |

## Observations

- offer 45212.4 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
- PNR 9FOSAR gdsPNR 9FNVWU; passengers ["PAX2:ADT","PAX3:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222813(Booked)","PAX3":"3812408222815(Booked)","PAX4":"3812408222814(Booked)"}
- Split_First: new PNR 9FOB4I gdsPNR 9FOW9W; passengers ["PAX4:ADT"]; tickets {"PAX4":"3812408222814(Booked)"}; price 15070.8 = base 8500 + tax 6570.8; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed
- cleanup 9FOSAR: Void 200 cid 27a05ef6-6968-4dc5-ba02-337a11619142 ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup 9FOB4I: Void 200 cid 57e94f38-43c3-448c-ab8f-84cc74f980c3 ; after: Retrieve 409 => VOIDED/CANCELLED
