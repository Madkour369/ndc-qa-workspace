# AmadeusNDC / SUPPLIER - Reshop with supplier = -1 (source 75288 AJet)

- Run 2026-12-08 on https://ndc-integration-stg-ne-7.azurewebsites.net/ (supplier AmadeusNDC, selector EGY)
- **Verdict: FAIL**
- PNRs: 8AL6DR

## Checks

| Check | Source bug(s) | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| RESHOP-SUPPLIER-MINUS1 | 75288 | FAIL | HTTP 409 {"Status":409,"TransactionId":"29756c33-ceec-4479-b691-886768b7f920","ErrorCode":"OperationNotSupported","ErrorMessage":"This action is not currently supported by the selected supplier.","Context":[{"Name":"OperationNotSupported","Value":"-1 does not exists"}]} | 29756c33-ceec-4479-b691-886768b7f920 |

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2bb266f0-7165-4a03-9221-d37c5189b409 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 46ce06c2-2529-49d5-a2a0-e60e6f9b621c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 0df3261a-e4ca-4193-a237-3779561aba71 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 281842ad-647d-4466-b01f-2ab1c0355467 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8eab9752-cc0a-4e2a-b36e-a45ca76e8a9e | 05_Retrieve_req_res.json |
| 6 | Reshop_SupplierMinus1 | POST api/v2/Reissue/Reshop | 409 | 29756c33-ceec-4479-b691-886768b7f920 | 06_Reshop_SupplierMinus1_req_res.json |

## Observations

- booked offer: SM475 CAI-JED 2027-01-07T06:05:00 (10859.8 EGP)
- PNR 8AL6DR / gdsPNR 8AKWOU
- cleanup 8AL6DR: void 200 cid 4e8876dd-b1a9-4910-9adc-47cddb56e5de; after: no tickets (retrieve 409) => VOIDED
