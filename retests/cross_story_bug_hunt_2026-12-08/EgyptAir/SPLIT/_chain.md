# EgyptAir / SPLIT - Split one of two adults via Reshop paxIds (source 74413 AJet, 80774/80784/80981 OmanAir; TC 79714/79699)

- Run 2026-12-08 on https://ndc-integration-stg-ne-4.azurewebsites.net/ (supplier EgyptAir, selector EGY)
- **Verdict: PASS**
- PNRs: YEN7W6

## Checks

| Check | Source bug(s) | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| SPLIT-REJECTED-WHEN-UNSUPPORTED | 79699 (TC), 80981 | PASS | isSplitSupported=false; partial Reshop -> HTTP 409, 0 offers {"Status":409,"TransactionId":"186ab186-e800-4388-9978-a600677e2f26","ErrorCode":"NDC-INT-UNC-Z9999","ErrorMessage":"NDC-INT-UNC-Z9999","Context":[{"Name":"BUSINESS_CONFLICT","Value":"The passengers must equal the booked passengers (type and count). All passengers change together."}]} | 186ab186-e800-4388-9978-a600677e2f26 |

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | e1876b4c-def4-4058-a103-f58db2ef0107 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5325ff8f-4166-484b-b378-3d39c531fa4b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 84cddfb6-420a-4660-8de7-14f36bea4584 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 2e5fdb86-4982-46fe-84e7-f6d8b11aa89e | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 4db2b778-237d-4027-9574-b5bcf193441b | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 7d2eae62-4cca-4e76-a672-5ce6124510e5 | 06_Eligibility_req_res.json |
| 7 | Reshop_Split_1of2 | POST api/v2/Reissue/Reshop | 409 | 186ab186-e800-4388-9978-a600677e2f26 | 07_Reshop_Split_1of2_req_res.json |

## Observations

- booked offer: MS905 CAI-DXB 2027-01-07T13:45:00 (22642 EGP)
- PNR YEN7W6 / gdsPNR -
- passengers in Retrieve: [["PAX2","ADT"],["PAX3","ADT"]]; isSplitPnrSupported=undefined
- Eligibility 200 {"isChangeable":true,"isSplitSupported":false}
- cleanup YEN7W6: void 200 cid 797e95f1-ccee-417c-b55c-97b6fe937913; after: no tickets (retrieve 409) => VOIDED
