# 79694_TC-SPLIT-NEG-05 - TC-SPLIT-NEG-05 - Exchange is rejected when the selected passenger already left the parent PNR

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-SPLIT-NEG-05; #66441 bug patterns: -
- **Verdict: FAIL**
- partial selection accepted: HTTP 200; 20 offers priced for ADTx2 | A HTTP 200 / B HTTP 200 | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053039","PAX2":"722137053040"} after {"PAX1":"722137053052","PAX2":"722137053133"}; r
- PNRs: OXEPVT (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | partial paxIds selection rejected with 409 (Gulf Air has no split support) (TC-SPLIT-NEG-10) | FAIL | HTTP 200; 20 offers priced for ADTx2 |
| 2 | Reprice | Business Rule | Reprice of the partial-selection offer (informational) | INFO | HTTP 200; priced for ADTx2 |
| 3 | Exchange | Negative | Exchange of offer B rejected after offer A moved the passenger | FAIL | A HTTP 200 / B HTTP 200 |
| 4 | Exchange | Business Rule | Exchange of a partial selection does not reissue the passengers that were not selected (TC-SPLIT-NEG-10) | FAIL | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053039","PAX2":"722137053040"} after {"PAX1":"722137053052","PAX2":"722137053133"}; reissued PAX1,PAX2; Exchange pnr OXEPVT (parent OXEPVT); originalPnr absent |
| 5 | Exchange | Integration | split output (informational on a supplier without split support): new PNR in pnr, parent in originalPnr | INFO | pnr OXEPVT; parent OXEPVT; originalPnr absent |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1278 | c5f79674-a647-4875-8f08-04f022797a54 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5108 | c3ac692b-f583-4cc8-85f0-f97019e969bf | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 201 | d31fa463-2ae7-430b-b4c9-a8371e783d54 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42002 | 39a3b2b8-2851-45c6-84e5-7af4313de0a7 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10003 | 4d22ccdb-8746-4028-8fc7-d59dfcc21bc5 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeSplit | POST api/v2/FlightBooking/Retrieve | 200 | 10368 | fe852c85-7928-4edb-8ac5-825b3b426cb9 | 06_Retrieve_BeforeSplit_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 11994 | 4edaf5d7-1ddb-4745-8e9f-1c37f717a91e | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 9008 | 3b7f7bab-8707-4d35-8381-79317aac9b63 | 08_Reprice_Split_req_res.json |
| 9 | Retrieve_BeforeSplit_B | POST api/v2/FlightBooking/Retrieve | 200 | 10207 | 30191377-753b-4811-9da0-4d2ce6164208 | 09_Retrieve_BeforeSplit_B_req_res.json |
| 10 | Reshop_Split_B | POST api/v2/Reissue/Reshop | 200 | 11694 | 2bf1a255-3944-4b65-a393-e3908fc032c1 | 10_Reshop_Split_B_req_res.json |
| 11 | Reprice_Split_B | POST api/v2/Reissue/Reprice | 200 | 8820 | 249b5da5-5fdd-4ea6-b363-0c4fcb79860c | 11_Reprice_Split_B_req_res.json |
| 12 | Exchange_OfferA | POST api/v2/Reissue/Exchange | 200 | 34099 | 1f958a47-38ee-41d1-8019-66bdf3c1b5f4 | 12_Exchange_OfferA_req_res.json |
| 13 | Exchange_OfferB | POST api/v2/Reissue/Exchange | 200 | 21568 | 2c9fde46-5fff-48c2-a508-21910e22eeed | 13_Exchange_OfferB_req_res.json |
| 14 | Retrieve_AfterAB | POST api/v2/FlightBooking/Retrieve | 200 | 9522 | 013fea5c-cd3c-48a3-b814-50342862caef | 14_Retrieve_AfterAB_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXEPVT / gdsPNR "" (Book, UAE); tickets GF-722137053039(Booked), GF-722137053040(Booked)
- booking passengers [{"id":"PAX1","type":"ADT"},{"id":"PAX2","type":"ADT"}]; infant link []; selection [{"passengerTypeCode":"ADT","count":1,"paxIds":["PAX2"]}]
- cleanup OXEPVT: first Void 409 (cid d46218ea-f278-4cb6-9021-d39a2d75e9f9), retry after 20 s 409 (cid 366be00d-e292-4ce0-b8f0-807986919557)
- cleanup OXEPVT: Void 409 cid 366be00d-e292-4ce0-b8f0-807986919557 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
