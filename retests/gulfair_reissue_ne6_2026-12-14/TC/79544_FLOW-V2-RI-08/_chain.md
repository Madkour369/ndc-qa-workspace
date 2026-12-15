# 79544_FLOW-V2-RI-08 - FLOW-V2-RI-08 - A combined date and destination change completes end to end

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-08; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OPFEIN (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052545(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052428 / exchange 722137052545 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want BAH-AUH 2027-01-23; have BAH-AUH 2027-01-23 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052545 / exchange 722137052545 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1824 | 844a9eaf-7059-431e-bfc2-dff63c66dfc2 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5366 | 97098e38-74dd-4ec9-b500-95b58f39efed | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 210 | 9cb073a8-d50e-4dfd-ba72-2f59c7db5af8 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41356 | b6c52d8c-7530-466b-9f66-d3c461646d55 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9460 | 866e07d3-b27c-4123-9de3-eccc2b43f298 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 12003 | f282e43e-74ad-4ca9-a3ba-64f867b2202b | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4027 | 7cf2c8dd-bd31-4675-af63-e32e149d42a4 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11267 | fd5d07f6-e80b-4bee-850d-12892ff518c8 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7864 | a8eed5c5-1f25-4d89-9221-3532ee0dd384 | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 32471 | dd3a984f-1358-4afe-b9f4-dc8d5af60d97 | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 11629 | 28ffb545-852b-45f6-a05f-af2d0f4106f6 | 11_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 1015 AED ECONOMY W ECONOMY SMART canBeHeld true: GF500 BAH-DXB 2027-01-13T01:10:00
- PNR OPFEIN / gdsPNR "" (Book, UAE); tickets GF-722137052428(Booked)
- cleanup OPFEIN: first Void 409 (cid 8bc5c042-8ad3-4b19-8ef3-fb15f6c5f8d4), retry after 20 s 409 (cid bdf3590b-4ceb-4a09-82ed-850f36fb8f92)
- cleanup OPFEIN: Void 409 cid bdf3590b-4ceb-4a09-82ed-850f36fb8f92 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
