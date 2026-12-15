# MS-SPL-POS-10 - Reshop without paxIds reissues every passenger on the same PNR (non-split control)

- Run: 2026-12-15T12:19:52.906Z -> 2026-12-15T12:21:38.365Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Whole booking (control); type: Positive
- **Verdict: PASS**
- Exchange HTTP 200
- PNRs: ZJH7QQ (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Reshop 200 priced for both adults | PASS | HTTP 200; 16 offers; ADT+ADT | e82457c0-c476-48ce-b63a-96e4d1b071d5 |
| 2 | Exchange 200 on the same PNR with originalPnr null (79700/79713) | PASS | HTTP 200; pnr ZJH7QQ; originalPnr  | 1b2dbd87-5438-4e16-8d41-d6c578da9894 |
| 3 | every passenger reissued (new ticket numbers) | PASS | before {"PAX2":"772453758750(Booked)","PAX3":"772453758751(Booked)"} after {"PAX2":"772453758756(Booked)","PAX3":"772453758757(Booked)"} | b38bd66a-1ede-42be-8e89-2c484d474ef6 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1152 | 38d6e916-1434-4977-8731-35991de36c9b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 964 | 66133d2d-f45f-4944-8d2d-44fd7d560649 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 184 | c834f99b-f131-4dbb-878c-683df8648504 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 22355 | b4388d14-9165-4721-8754-4912d7cbe0ce | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8101 | 643e0ee0-5170-4729-801d-cf85b8b834df | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4146 | 33760ea0-f3fc-454c-bc55-00300b35f89e | 06_Eligibility_req_res.json |
| 7 | Reshop_NoPaxIds | POST api/v2/Reissue/Reshop | 200 | 9080 | e82457c0-c476-48ce-b63a-96e4d1b071d5 | 07_Reshop_NoPaxIds_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 3032 | 2e653eb5-c832-4c15-9e4c-79962fde1d87 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 30584 | 1b2dbd87-5438-4e16-8d41-d6c578da9894 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 7870 | b38bd66a-1ede-42be-8e89-2c484d474ef6 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJH7QQ gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758750(Booked)","PAX3":"772453758751(Booked)"}
- advertised split capability: Retrieve.isSplitPnrSupported=false, Eligibility.isSplitSupported= (isChangeable true) -> graded as NO split support
- voidCapability after Exchange: Exchange VoidNotAllowed, Retrieve VoidNotAllowed
- cleanup ZJH7QQ: Void 409 cid 3a615b52-a062-48c9-85a8-de01b21c4375 NDC-INT-SUP-A0002 | An external technical issue occurred. Please contact the supplier. | 400: Error occurred while getting response from MS supplier; after: Booked MS-772453758756(Booked), MS-772453758757(Booked) => STILL ACTIVE
