# 79710_TC-SPLIT-INT-07 - TC-SPLIT-INT-07 - A second split from the same parent creates a second new PNR

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Integration; #66441 test cases: TC-SPLIT-INT-07; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 20 offers priced for ADTx3 | HTTP 200; selected PAX3; tickets before {"PAX1":"722137053049","PAX2":"722137053050","PAX3":"722137053051"} after {"PAX1":"722137053055","PA
- PNRs: SHNOKE (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 20 offers priced for ADTx3 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx3 |
| 3 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX3; tickets before {"PAX1":"722137053049","PAX2":"722137053050","PAX3":"722137053051"} after {"PAX1":"722137053055","PAX2":"722137053150","PAX3":"722137053056"}; reissued PAX1,PAX2,PAX3; Exchange pnr SHNOKE (parent SHNOKE); originalPnr absent |
| 4 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr SHNOKE; parent SHNOKE; originalPnr absent |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1336 | 94cf52ac-5659-4614-9a9a-3513960d7968 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4991 | c6624d87-5b98-4cb0-80b7-ec743e4d096b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 194 | 1e8e298e-cbcb-4c5c-82be-00ca3570f6a4 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 44779 | 73c61872-2105-4d09-8cf5-1ce3bd3762bf | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11508 | 881c9937-e008-446a-902b-8e15e21a9f7b | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 10613 | 3b5837e8-72f7-4299-9210-eaba23154cdf | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 11551 | d98df4c7-afa4-4625-a588-91fa9c45932d | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 10173 | e938aba4-6a1f-4ddf-b186-a280e25ad831 | 08_Reprice_Split_req_res.json |
| 9 | Exchange_Split | POST api/v2/Reissue/Exchange | 200 | 40099 | 1fdead4c-db51-45c0-bf55-216241be1308 | 09_Exchange_Split_req_res.json |
| 10 | Retrieve_AfterSplit | POST api/v2/FlightBooking/Retrieve | 200 | 10448 | ea8f3983-a573-4b53-bb83-c39eb930410c | 10_Retrieve_AfterSplit_req_res.json |

## Observations

- offer 2760 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SHNOKE / gdsPNR "" (Book, UAE); tickets GF-722137053049(Booked), GF-722137053050(Booked), GF-722137053051(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"},{"id":"PAX3","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX3"]}]
- cleanup SHNOKE: first Void 409 (cid 511c94a9-0305-4142-8975-886c4d0f2cd0), retry after 20 s 409 (cid f38ee5e6-9819-4d3d-850d-ba168fce9e36)
- cleanup SHNOKE: Void 409 cid f38ee5e6-9819-4d3d-850d-ba168fce9e36 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
