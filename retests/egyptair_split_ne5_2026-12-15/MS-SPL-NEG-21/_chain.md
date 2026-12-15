# MS-SPL-NEG-21 - Split Reshop on an EgyptAir PNR with supplier GulfAir is rejected

- Run: 2026-12-15T12:19:02.190Z -> 2026-12-15T12:19:53.498Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Supplier; type: Negative
- **Verdict: PASS**
- Reshop_Split_SupplierGulfAir 409
- PNRs: ZJG6PU (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | EgyptAir PNR with supplier GulfAir rejected (4xx, no offers) | PASS | HTTP 409 OperationNotSupported / This action is not currently supported by the selected supplier. / OperationNotSupported: GulfAir does not exists; 0 offers | c4f2e8f6-dd05-4041-9073-e0b6225fd88f |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1203 | 23a3b1da-3fd1-4236-a406-19f335e51d85 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 958 | 45823ea0-d2bd-48be-b034-3d4d3453c0ae | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 231 | aa57c591-2cef-46df-bba0-16d96de567e2 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 20907 | 78f4e9b7-dba5-464d-a131-c61141d3c291 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8026 | e0867a75-b328-4c29-9791-82dfe6983204 | 05_Retrieve_req_res.json |
| 6 | Reshop_Split_SupplierGulfAir | POST api/v2/Reissue/Reshop | 409 | 123 | c4f2e8f6-dd05-4041-9073-e0b6225fd88f | 06_Reshop_Split_SupplierGulfAir_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJG6PU gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758742(Booked)","PAX3":"772453758743(Booked)"}
- cleanup ZJG6PU: Void 200 cid 19f4ddec-d633-40d2-863e-68b98a4435df ; after: Retrieve 409 => VOIDED/CANCELLED
