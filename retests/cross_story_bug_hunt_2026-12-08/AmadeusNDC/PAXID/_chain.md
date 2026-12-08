# AmadeusNDC / PAXID - Reshop with special-character paxIds reflected in errors (source 74909 AJet, 80806 OmanAir)

- Run 2026-12-08 on https://ndc-integration-stg-ne-7.azurewebsites.net/ (supplier AmadeusNDC, selector EGY)
- **Verdict: PASS**
- PNRs: 8ALHKI

## Checks

| Check | Source bug(s) | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| RESHOP-PAXID-SQL | 74909, 80806 | PASS | HTTP 409; value reflected: false; {"Status":409,"TransactionId":"d95d6679-e796-4008-a1d0-6eb7382a58d7","ErrorCode":"NDC-INT-UNC-Z9999","ErrorMessage":"NDC-INT-UNC-Z9999","Context":[{"Name":"BUSINESS_CONFLICT","Value":"All passengers on the booking must change together. Changing only some of th | d95d6679-e796-4008-a1d0-6eb7382a58d7 |
| RESHOP-PAXID-HTML | 74909, 80806 | PASS | HTTP 409; value reflected: false; {"Status":409,"TransactionId":"786ba469-3d4c-4398-b799-78538485b8d8","ErrorCode":"NDC-INT-UNC-Z9999","ErrorMessage":"NDC-INT-UNC-Z9999","Context":[{"Name":"BUSINESS_CONFLICT","Value":"All passengers on the booking must change together. Changing only some of th | 786ba469-3d4c-4398-b799-78538485b8d8 |
| RESHOP-PAXID-LONG600 | 74909, 80806 | PASS | HTTP 409; value reflected: false; {"Status":409,"TransactionId":"d7df0976-21e2-411d-b1b8-fd6e697e9ca5","ErrorCode":"NDC-INT-UNC-Z9999","ErrorMessage":"NDC-INT-UNC-Z9999","Context":[{"Name":"BUSINESS_CONFLICT","Value":"All passengers on the booking must change together. Changing only some of th | d7df0976-21e2-411d-b1b8-fd6e697e9ca5 |

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | f6fbba2c-cfbe-4bb0-91f0-113298e6e3b3 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 0f239540-6f22-478f-be1d-1a281a58f702 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | b9e54d8f-cb50-4ca5-a9de-3e4d3c93a08c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | afe359c4-cdd5-4edc-8cc6-5ee48bb13a29 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | b32ec748-2e61-4a2c-bf7f-f8cb4a53e6e9 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3a83be35-3a01-4117-83ec-a048b0081cdd | 06_Eligibility_req_res.json |
| 7 | Reshop_PaxId_Sql | POST api/v2/Reissue/Reshop | 409 | d95d6679-e796-4008-a1d0-6eb7382a58d7 | 07_Reshop_PaxId_Sql_req_res.json |
| 8 | Reshop_PaxId_Html | POST api/v2/Reissue/Reshop | 409 | 786ba469-3d4c-4398-b799-78538485b8d8 | 08_Reshop_PaxId_Html_req_res.json |
| 9 | Reshop_PaxId_Long600 | POST api/v2/Reissue/Reshop | 409 | d7df0976-21e2-411d-b1b8-fd6e697e9ca5 | 09_Reshop_PaxId_Long600_req_res.json |

## Observations

- booked offer: SM475 CAI-JED 2027-01-07T06:05:00 (10859.8 EGP)
- PNR 8ALHKI / gdsPNR 8ALOK9
- cleanup 8ALHKI: void 200 cid ca2f0e20-f39b-459d-87ed-adb84e59fe5d; after: no tickets (retrieve 409) => VOIDED
