# AM-SPL-NEG-23 - Split of an AmadeusNDC PNR with supplier GulfAir

- Run: 2026-12-15T14:31:54.773Z -> 2026-12-15T14:32:45.770Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split supplier; type: Negative
- **Verdict: PASS**
- Split_SupplierGulfAir 409
- PNRs: 9FOSMO (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | AmadeusNDC PNR with supplier GulfAir rejected | PASS | HTTP 409 OperationNotSupported / This action is not currently supported by the selected supplier. / OperationNotSupported: GulfAir does not exists | 7945fd39-50c6-4553-b738-715d878d4d88 |
| 2 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3"]; tickets {"PAX2":"3812408222823(Booked)","PAX3":"3812408222824(Booked)"} | dac187b0-da3f-435f-a3b7-0dab516ed82a |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1527 | 610469a9-7aab-4f0d-89b4-796cfede6c3e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 771 | 77f86959-7807-469b-8cd6-9adaa68c82f6 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 165 | 17011982-deaf-40c6-acfe-5f7476f98bd5 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18916 | b3c2a385-158a-4f26-b651-6a29c7d032de | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6192 | 077e0911-ec03-4c03-bb84-660b27bef316 | 05_Retrieve_req_res.json |
| 6 | Split_SupplierGulfAir | POST api/v2/FlightBooking/Split | 409 | 153 | 7945fd39-50c6-4553-b738-715d878d4d88 | 06_Split_SupplierGulfAir_req_res.json |
| 7 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 4845 | dac187b0-da3f-435f-a3b7-0dab516ed82a | 07_Retrieve_After_req_res.json |

## Observations

- offer 28741.6 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
- PNR 9FOSMO gdsPNR 9FOEDR; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222823(Booked)","PAX3":"3812408222824(Booked)"}
- cleanup 9FOSMO: Void 200 cid 52c54462-4ac4-4c7a-90c6-7073308aaafa ; after: Retrieve 409 => VOIDED/CANCELLED
