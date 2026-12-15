# FLOW-V2-RI-PW-02 - FLOW-V2-RI-PW-02 - Pairwise 02: date change, 1 ADT + 1 CHD, round trip, whole PNR

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-PW-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OPGBYF (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052632(Booked), null-722137052721(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052629,722137052630 / exchange 722137052632,722137052721 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-15 / BAH-DXB 2027-01-22; have DXB-BAH 2027-01-15 / BAH-DXB 2027-01-22 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052632,722137052721 / exchange 722137052632,722137052721 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 4057 | de3796b6-0adb-40a8-8ea2-a84dcbdcb13c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 6076 | c88c17a4-085a-40b5-b51e-f60768029f8b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 205 | 02369429-5d07-474c-b027-e37ef6216c27 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43589 | 2aecedc2-11e6-4f29-820e-e3a455733348 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10259 | 7336fa7b-9115-4ba9-8492-cd03bbb881ca | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 10208 | be45a5fb-edb4-4f14-80ea-ef28b3b02671 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3958 | d95d34f4-f96f-4814-93de-deee67893d73 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 13571 | c8cf89ac-5cd5-4881-aea9-45f4f96f6afe | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9325 | d2c15eb4-27c2-4dd5-85ae-e4478532537f | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 36166 | fa9b9f82-429d-4087-b072-ad91e0791bfb | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 9413 | 6eb45f08-8a31-4098-bbb8-318b6f99e132 | 11_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 3040 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00 | GF504 BAH-DXB 2027-01-20T09:40:00
- PNR OPGBYF / gdsPNR "" (Book, UAE); tickets GF-722137052629(Booked), GF-722137052630(Booked)
- cleanup OPGBYF: first Void 409 (cid 4f54e5f0-6ac4-4bc8-8ebb-f3ef5412d6f4), retry after 20 s 409 (cid 8bfb6afa-495b-4df0-aeba-378c2237aa11)
- cleanup OPGBYF: Void 409 cid 8bfb6afa-495b-4df0-aeba-378c2237aa11 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
