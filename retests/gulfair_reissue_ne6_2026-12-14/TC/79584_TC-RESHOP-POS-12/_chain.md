# 79584_TC-RESHOP-POS-12 - TC-RESHOP-POS-12 - A change to another flight on the same route and the same day completes

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RESHOP-POS-12; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OOJPSN (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052466(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052462 / exchange 722137052466 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-13; have DXB-BAH 2027-01-13 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052466 / exchange 722137052466 |
| 5 | Retrieve | Positive | flight changed on the same day | PASS | before GF0501 2027-01-13T07:45:00 / after GF0505 2027-01-13T12:50:00 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1240 | 79f115b4-7dec-455c-b67f-683088ecaa76 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5029 | eac800fb-670f-45d0-b778-adbb57239cbc | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 157 | 68257dbe-a5c0-4ac6-a9ca-b4eee225b530 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41039 | 32892925-fa46-4f8a-8ed1-ad4eb57005b5 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11583 | 307fa9b3-99dc-480e-9f87-304397827a49 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 11574 | 6a6e1077-4a60-43c6-9ce5-ee9a3f26baa7 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11624 | 817dafbd-a303-40ee-94a4-fcb1c6cfbcfd | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9592 | b207ca3c-b982-472b-9cb2-c131bc8963ea | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 35971 | 7fee314e-f747-40d5-b4cc-944b363d1876 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 10131 | b4313d7d-be7b-485f-b807-307d45bcf8b5 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OOJPSN / gdsPNR "" (Book, UAE); tickets GF-722137052462(Booked)
- cleanup OOJPSN: first Void 409 (cid 047b479d-8fc0-4a5d-b138-6acc5fea121e), retry after 20 s 409 (cid b71288c2-b38c-4637-ae1a-2ab7a011f1e2)
- cleanup OOJPSN: Void 409 cid b71288c2-b38c-4637-ae1a-2ab7a011f1e2 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
