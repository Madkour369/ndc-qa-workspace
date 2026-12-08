# EgyptAir / SUPPLIER - Reshop with supplier = -1 (source 75288 AJet)

- Run 2026-12-08 on https://ndc-integration-stg-ne-4.azurewebsites.net/ (supplier EgyptAir, selector EGY)
- **Verdict: FAIL**
- PNRs: YEPAXO

## Checks

| Check | Source bug(s) | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| RESHOP-SUPPLIER-MINUS1 | 75288 | FAIL | HTTP 409 {"Status":409,"TransactionId":"71184136-dbf1-45c6-b3c7-02a52c15c6f1","ErrorCode":"OperationNotSupported","ErrorMessage":"This action is not currently supported by the selected supplier.","Context":[{"Name":"OperationNotSupported","Value":"-1 does not exists"}]} | 71184136-dbf1-45c6-b3c7-02a52c15c6f1 |

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | cf6a5150-06e2-4804-9dd2-a6d89a558f3f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 26691507-4d60-4a34-b283-1e2f31d93ca6 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 1a0f6d1e-aaea-4c2e-9088-3a2607351044 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 85aa221d-4991-43d1-b9d5-12b2f7156052 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 93556304-af44-4f41-a1da-73d09543d153 | 05_Retrieve_req_res.json |
| 6 | Reshop_SupplierMinus1 | POST api/v2/Reissue/Reshop | 409 | 71184136-dbf1-45c6-b3c7-02a52c15c6f1 | 06_Reshop_SupplierMinus1_req_res.json |

## Observations

- booked offer: MS905 CAI-DXB 2027-01-07T13:45:00 (11321 EGP)
- PNR YEPAXO / gdsPNR -
- cleanup YEPAXO: void 200 cid f2a8d1d7-614f-4da4-9950-6d95382df4d3; after: no tickets (retrieve 409) => VOIDED
