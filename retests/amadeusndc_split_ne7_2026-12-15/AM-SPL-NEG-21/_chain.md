# AM-SPL-NEG-21 - Split with an unknown or missing credentialsSelector

- Run: 2026-12-15T14:09:52.867Z -> 2026-12-15T14:10:44.009Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split selector; type: Negative
- **Verdict: PASS** (re-graded from FAIL: raw-payload detector fix)
- Split_SelectorXXX 400, Split_NoSelector 400
- PNRs: 9FLCFT (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | selector XXX: 400 | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / splitBookingRequestDto: The splitBookingRequestDto field is required. / $.credentialsSelector: The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.SharedTypes.CredentialsSelector. Path: $.credentialsSelector / LineNumber: 0 / BytePositionInLine: 52. | cba87d2a-6ee9-4cdc-962f-b036fe52c936 |
| 2 | missing selector: 400 | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / CredentialsSelector: Select a valid CredentialsSelector | 6caf0fbe-5fc6-4d02-b783-69dff0f37aa1 |
| 3 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3"]; tickets {"PAX2":"3812408222716(Booked)","PAX3":"3812408222717(Booked)"} | bbf27d42-e61e-47fc-8901-4f21e713c599 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2085 | 702ecd1d-b28e-4476-b701-295ea0163a25 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1370 | c459f6f6-8a8a-404e-b8e5-4f8de54a21f7 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 180 | 35ee9467-bd3b-4da4-a388-bc61ab9ef039 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18729 | a23671f6-736e-466b-8d97-0d60391e9da1 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5407 | 81de7df6-d584-4e53-b553-e367156932bf | 05_Retrieve_req_res.json |
| 6 | Split_SelectorXXX | POST api/v2/FlightBooking/Split | 400 | 151 | cba87d2a-6ee9-4cdc-962f-b036fe52c936 | 06_Split_SelectorXXX_req_res.json |
| 7 | Split_NoSelector | POST api/v2/FlightBooking/Split | 400 | 122 | 6caf0fbe-5fc6-4d02-b783-69dff0f37aa1 | 07_Split_NoSelector_req_res.json |
| 8 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 4890 | bbf27d42-e61e-47fc-8901-4f21e713c599 | 08_Retrieve_After_req_res.json |

## Observations

- offer 21741.6 EGP canBeHeld true: SM477 CAI-JED 2027-01-14T14:00:00
- PNR 9FLCFT gdsPNR 9FLBJL; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222716(Booked)","PAX3":"3812408222717(Booked)"}
- cleanup 9FLCFT: Void 200 cid 6449e0aa-c37c-4b2c-96d7-bb4714a44a80 ; after: Retrieve 409 => VOIDED/CANCELLED
