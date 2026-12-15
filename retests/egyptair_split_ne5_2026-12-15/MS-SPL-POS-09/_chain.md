# MS-SPL-POS-09 - paxIds that cover every passenger are a whole-booking reissue; Exchange returns originalPnr null

- Run: 2026-12-15T12:18:08.257Z -> 2026-12-15T12:19:52.901Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Whole booking via paxIds; type: Positive
- **Verdict: PASS**
- Exchange HTTP 200
- PNRs: ZJFMJD (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Reshop 200 priced for both adults | PASS | HTTP 200; 16 offers; ADT+ADT | 3e6b13ad-3f52-42a3-a67e-fab790192f00 |
| 2 | Exchange 200 on the same PNR with originalPnr null (79700/79713) | PASS | HTTP 200; pnr ZJFMJD; originalPnr  | 162b5ae4-7250-467c-a7d0-d7eb0daf5579 |
| 3 | every passenger reissued (new ticket numbers) | PASS | before {"PAX2":"772453758732(Booked)","PAX3":"772453758733(Booked)"} after {"PAX2":"772453758737(Booked)","PAX3":"772453758738(Booked)"} | f962f79e-b90c-412b-8c7b-c9842041ec64 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1236 | eb04752e-2813-4037-b90c-4ecc623f5a10 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 906 | 58a6fa0d-d121-4bcc-a759-1d6c48d3cddc | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 214 | ec537091-7202-46d7-afd1-4fb97dd5674b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 21656 | b2fc23d5-8fb4-4831-aa14-130df45fc62a | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7841 | 67a23727-d80c-4905-af23-e4882a10b075 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 5048 | 5503ff98-30fe-481d-99ca-49fa21ae1fb4 | 06_Eligibility_req_res.json |
| 7 | Reshop_AllPaxIds | POST api/v2/Reissue/Reshop | 200 | 8513 | 3e6b13ad-3f52-42a3-a67e-fab790192f00 | 07_Reshop_AllPaxIds_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 2898 | 1ebdc889-890d-414d-a6e9-b1bd769a71f9 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 30107 | 162b5ae4-7250-467c-a7d0-d7eb0daf5579 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 8182 | f962f79e-b90c-412b-8c7b-c9842041ec64 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJFMJD gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758732(Booked)","PAX3":"772453758733(Booked)"}
- advertised split capability: Retrieve.isSplitPnrSupported=false, Eligibility.isSplitSupported= (isChangeable true) -> graded as NO split support
- voidCapability after Exchange: Exchange VoidNotAllowed, Retrieve VoidNotAllowed
- cleanup ZJFMJD: Void 409 cid 21cb2bb4-4f6d-4c99-981f-5aefbf57fb3f NDC-INT-SUP-A0002 | An external technical issue occurred. Please contact the supplier. | 400: Error occurred while getting response from MS supplier; after: Booked MS-772453758737(Booked), MS-772453758738(Booked) => STILL ACTIVE
