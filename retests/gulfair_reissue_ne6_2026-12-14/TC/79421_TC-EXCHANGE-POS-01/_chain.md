# 79421_TC-EXCHANGE-POS-01 - TC-EXCHANGE-POS-01 - Committing a repriced date-change offer returns the pnr, selectedOffer and new tickets

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-EXCHANGE-POS-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SAPLVV (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | HTTP 200 with pnr, selectedOffer and new tickets | PASS | HTTP 200; pnr SAPLVV; tickets null-722137052240(Booked) |
| 2 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052240(Booked) |
| 3 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052326 / exchange 722137052240 |
| 4 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 5 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052240 / exchange 722137052240 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1546 | 00202743-54ee-4e88-9471-603a76707b79 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5165 | b314b709-3d37-45c2-81cb-5ce30a67fc66 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 284 | d899284d-c403-41fb-b807-421527f2a7b3 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38305 | f352b19d-11e0-466a-8faa-208ce0170eac | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10890 | 455fcfac-759b-4b86-b07a-e0f4899019e7 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9376 | d17544f2-8b9c-4dd3-9756-45797ca07d95 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9276 | b385603a-b1f2-408c-bd45-11109e779014 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9031 | f07d9683-14a3-429e-a26c-4bee1c1d2b91 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 32435 | 3ac3726e-c03b-4d4f-bcf7-cde03718959e | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 10914 | 5866777d-1fff-4bb9-8e31-40b8517634cd | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SAPLVV / gdsPNR "" (Book, UAE); tickets GF-722137052326(Booked)
- cleanup SAPLVV: first Void 409 (cid 413261bc-40ed-4849-8fb6-1adb9e4034da), retry after 20 s 409 (cid 7053d911-c5f3-470b-8dbd-f4f3e4ea99f9)
- cleanup SAPLVV: Void 409 cid 7053d911-c5f3-470b-8dbd-f4f3e4ea99f9 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
