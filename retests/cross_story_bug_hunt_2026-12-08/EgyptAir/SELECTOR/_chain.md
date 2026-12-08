# EgyptAir / SELECTOR - Eligibility with an unknown credentialsSelector (source 69129 Aegean)

- Run 2026-12-08 on https://ndc-integration-stg-ne-4.azurewebsites.net/ (supplier EgyptAir, selector EGY)
- **Verdict: PASS**
- PNRs: YEQ3PV

## Checks

| Check | Source bug(s) | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| ELIGIBILITY-UNKNOWN-SELECTOR | 69129 | PASS | HTTP 400 {"status":400,"transactionId":"94630106-507d-47d3-ba89-435faf13d353","errorCode":"1001","errorMessage":"Validation errors occurred. Please check your request.","context":[{"name":"request","value":"The request field is required."},{"name":"$.credentialsSelector","value":"The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.SharedTypes.CredentialsSelector. Path: $.credenti | 94630106-507d-47d3-ba89-435faf13d353 |

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | c4056ca6-7256-43aa-8c9e-3c23737ec0df | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | fa1351e8-6a38-4270-8868-cde53047a633 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | d9e025be-3f9d-4104-ba5d-11854f916dcd | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | a6125a43-17cb-487e-a42c-04e195da7d05 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 2c8fc634-0312-4f7e-b0db-54d57c2d37b3 | 05_Retrieve_req_res.json |
| 6 | Eligibility_UnknownSelector | POST api/v2/Reissue/Eligibility | 400 | 94630106-507d-47d3-ba89-435faf13d353 | 06_Eligibility_UnknownSelector_req_res.json |

## Observations

- booked offer: MS905 CAI-DXB 2027-01-07T13:45:00 (11321 EGP)
- PNR YEQ3PV / gdsPNR -
- cleanup YEQ3PV: void 200 cid 4857046c-ef52-434f-83c8-c9e62914b3dc; after: no tickets (retrieve 409) => VOIDED
