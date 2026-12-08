# AmadeusNDC / SPLIT - Split one of two adults via Reshop paxIds (source 74413 AJet, 80774/80784/80981 OmanAir; TC 79714/79699)

- Run 2026-12-08 on https://ndc-integration-stg-ne-7.azurewebsites.net/ (supplier AmadeusNDC, selector EGY)
- **Verdict: PASS**
- PNRs: 8AKAX6

## Checks

| Check | Source bug(s) | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| SPLIT-REJECTED-WHEN-UNSUPPORTED | 79699 (TC), 80981 | PASS | isSplitSupported=false; partial Reshop -> HTTP 409, 0 offers {"Status":409,"TransactionId":"a51582e8-78b6-47bb-98a8-4b990100eaff","ErrorCode":"NDC-INT-UNC-Z9999","ErrorMessage":"NDC-INT-UNC-Z9999","Context":[{"Name":"BUSINESS_CONFLICT","Value":"All passengers on the booking must change together. Changing only some of them is not supported."}]} | a51582e8-78b6-47bb-98a8-4b990100eaff |

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | bd378c68-498e-4701-97b3-e72c00296352 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 410e782c-bc26-450d-adbc-70419814d99b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 66c01175-6dfe-4d8f-ac44-e498da2884f5 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | db278967-7e22-4500-b872-6abdcbf60506 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9558d55b-b046-4441-82f9-69bc0ee5e8d3 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 55a4b961-71a0-4cb3-9543-5b2366e08059 | 06_Eligibility_req_res.json |
| 7 | Reshop_Split_1of2 | POST api/v2/Reissue/Reshop | 409 | a51582e8-78b6-47bb-98a8-4b990100eaff | 07_Reshop_Split_1of2_req_res.json |

## Observations

- booked offer: SM475 CAI-JED 2027-01-07T06:05:00 (21719.6 EGP)
- PNR 8AKAX6 / gdsPNR 8AKB8F
- passengers in Retrieve: [["PAX2","ADT"],["PAX3","ADT"]]; isSplitPnrSupported=undefined
- Eligibility 200 {"isChangeable":true,"isSplitSupported":false}
- cleanup 8AKAX6: void 200 cid 20ada256-bf27-4d21-8086-218210f27e82; after: no tickets (retrieve 409) => VOIDED
