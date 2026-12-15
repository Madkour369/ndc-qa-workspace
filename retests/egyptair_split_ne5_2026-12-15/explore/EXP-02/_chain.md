# EXP-02 - Hold capability for a 2 ADT booking (CancelAfterHold cleanup path)

- Run: 2026-12-15T12:03:17.991Z -> 2026-12-15T12:03:45.936Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Exploration; type: Exploration
- **Verdict: INFO**
- Hold ZJE6J3; Retrieve status OnHold; Eligibility HTTP 200
- PNRs: ZJE6J3 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1360 | 84c7fec8-7ea7-41fb-a23f-653bb3b8b3a9 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1093 | 5cb07846-5c98-4db1-9eb8-45b4c6e9934e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 236 | 4bf78a80-b3ac-457f-a54e-2cdb7b2be1e4 | 03_AddPassengerDetails_req_res.json |
| 4 | Hold | POST api/v2/FlightBooking/Hold | 200 | 10081 | d1aa9c88-cdb6-402a-b529-f4553eca0d68 | 04_Hold_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 3179 | 926d0a79-8d8e-4002-8f1c-74d6697d8e08 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 2850 | 6c096105-5f35-4720-a5aa-cedc82afab7e | 06_Eligibility_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJE6J3 gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability None; tickets {}
- Eligibility on held booking HTTP 200 {"isChangeable":false}
- cleanup ZJE6J3: CancelAfterHold 200 cid 011115c7-029e-45a8-be6f-5f3ae651dfa3 ; after: Retrieve 409 => VOIDED/CANCELLED
