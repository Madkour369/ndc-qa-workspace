# MS-SPL-NEG-19 - Split Reshop with an unknown or missing credentialsSelector is rejected

- Run: 2026-12-15T12:17:05.773Z -> 2026-12-15T12:18:03.606Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Selector; type: Negative
- **Verdict: PASS**
- Reshop_Split_SelectorXXX 400, Reshop_Split_NoSelector 400
- PNRs: ZJFWWE (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | unknown credentialsSelector XXX: 400 | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.credentialsSelector: The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.SharedTypes.CredentialsSelector. Path: $.credentialsSelector / LineNumber: 0 / BytePositionInLine: 50. | 624f38d9-1c07-4902-9e80-aaaad8f9a8a4 |
| 2 | missing credentialsSelector: 400 | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / CredentialsSelector: Select a valid CredentialsSelector | e7c30856-1956-4b88-95f0-7bc7d49ae201 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1265 | 1e6d42d5-0fbb-4639-bc75-acf7f71b4509 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1075 | ea069896-9cbc-4750-9d80-754a6c3a0db9 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 282 | c08f4964-f6a5-4fd2-a49a-9e9399424ffb | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 23882 | 822fb066-f8ae-4055-863a-1cf013c7a5bf | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6682 | fdc5cf0a-b0be-49ab-94fa-a1b89315e711 | 05_Retrieve_req_res.json |
| 6 | Reshop_Split_SelectorXXX | POST api/v2/Reissue/Reshop | 400 | 122 | 624f38d9-1c07-4902-9e80-aaaad8f9a8a4 | 06_Reshop_Split_SelectorXXX_req_res.json |
| 7 | Reshop_Split_NoSelector | POST api/v2/Reissue/Reshop | 400 | 120 | e7c30856-1956-4b88-95f0-7bc7d49ae201 | 07_Reshop_Split_NoSelector_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJFWWE gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758712(Booked)","PAX3":"772453758713(Booked)"}
- cleanup ZJFWWE: Void 200 cid 0e77946b-39d9-45dd-8491-b8dec400adb2 ; after: Retrieve 409 => VOIDED/CANCELLED
