# 79422_TC-RETRIEVE-POS-01 - TC-RETRIEVE-POS-01 - Retrieve after Exchange shows the reissued itinerary and the tickets returned by Exchange

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RETRIEVE-POS-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYDWAU (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Retrieve | Positive | new itinerary shown | PASS | want DXB-BAH 2027-01-20 have DXB-BAH 2027-01-20 |
| 2 | Retrieve | Positive | Exchange tickets shown | PASS | exchange null-722137052341(Booked) / retrieve GF-722137052341(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1938 | 0c43ea6b-0eef-4cd1-97e8-b8bc2426c1bf | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5293 | a1883049-197d-4d6e-bce6-548642640b0d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 292 | b58bc130-8a7a-4c5c-b6f0-75b0f7f1ed1d | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42603 | 56a7445c-e779-4a1f-b941-37d8b08ba444 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9621 | f73707ff-4e52-41b5-ba4a-20a0b3529188 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9634 | c3cd0d9a-ee95-47c0-a002-3c342c2c2650 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 13159 | e8292e9c-37fb-49fa-a158-2002b63483e5 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8322 | b274d637-6fd5-498d-9641-0dab278965c6 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 34177 | 5488d017-7267-4a0b-828d-19af90b49725 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 9483 | 4a4b5856-3b7a-41a0-8f5e-6f598ea6ece5 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYDWAU / gdsPNR "" (Book, UAE); tickets GF-722137052336(Booked)
- cleanup OYDWAU: first Void 409 (cid 0122937b-9c3b-4629-9971-5a5d59ed62ed), retry after 20 s 409 (cid 83970f40-5ae6-4eb4-beb8-699745d4d77b)
- cleanup OYDWAU: Void 409 cid 83970f40-5ae6-4eb4-beb8-699745d4d77b ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
