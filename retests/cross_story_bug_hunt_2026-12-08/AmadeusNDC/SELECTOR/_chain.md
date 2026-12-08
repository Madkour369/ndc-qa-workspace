# AmadeusNDC / SELECTOR - Eligibility with an unknown credentialsSelector (source 69129 Aegean)

- Run 2026-12-08 on https://ndc-integration-stg-ne-7.azurewebsites.net/ (supplier AmadeusNDC, selector EGY)
- **Verdict: PASS**
- PNRs: 8AKDMX

## Checks

| Check | Source bug(s) | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| ELIGIBILITY-UNKNOWN-SELECTOR | 69129 | PASS | HTTP 400 {"status":400,"transactionId":"bf0bdd97-a527-4b69-85f8-ef8735630416","errorCode":"1001","errorMessage":"Validation errors occurred. Please check your request.","context":[{"name":"request","value":"The request field is required."},{"name":"$.credentialsSelector","value":"The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.SharedTypes.CredentialsSelector. Path: $.credenti | bf0bdd97-a527-4b69-85f8-ef8735630416 |

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | c6f6767a-550f-4c7e-9065-713581d76111 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | daa8e24d-7366-412c-876e-8f9539bf887d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | a67cc6e1-f5a7-4977-90d1-e0b3b62d34b8 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 29be05b9-cea1-4cec-90a9-5b2182463761 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | bda8e96a-4894-41f8-88c4-21c7b4d85024 | 05_Retrieve_req_res.json |
| 6 | Eligibility_UnknownSelector | POST api/v2/Reissue/Eligibility | 400 | bf0bdd97-a527-4b69-85f8-ef8735630416 | 06_Eligibility_UnknownSelector_req_res.json |

## Observations

- booked offer: SM475 CAI-JED 2027-01-07T06:05:00 (10859.8 EGP)
- PNR 8AKDMX / gdsPNR 8AJ9NT
- cleanup 8AKDMX: void 200 cid 6077fdbd-f241-4a30-89f0-788db76f081f; after: no tickets (retrieve 409) => VOIDED
