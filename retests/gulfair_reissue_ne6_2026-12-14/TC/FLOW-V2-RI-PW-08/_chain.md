# FLOW-V2-RI-PW-08 - FLOW-V2-RI-PW-08 - Pairwise 08: origin/destination change, 2 ADT + 1 CHD + 1 INF, one-way, whole PNR

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-PW-08; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OONRGZ (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052711(Booked), null-722137052618(Booked), null-722137052619(Booked), null-722137052712(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052611,722137052612,722137052613,722137052614 / exchange 722137052711,722137052618,722137052619,722137052712 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want AUH-BAH 2027-01-20; have AUH-BAH 2027-01-20 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052711,722137052618,722137052619,722137052712 / exchange 722137052711,722137052618,722137052619,722137052712 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1661 | 5ab0d09c-d68a-4758-9c30-03068bd1343f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5304 | cea06e04-223f-4e38-8cf7-19c2531f518b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 199 | 3fd0eb71-9ccd-4202-a0b5-17cf6d4e781c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 47855 | a945ff8d-c420-4905-9d6f-8c138563d4bf | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12623 | 2becd1a9-1d7a-4d23-8f15-f348113074a5 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 12412 | 3cc21b28-90c9-440c-9027-443dde034934 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4551 | 8a9b73d8-6b69-42fc-a434-51a25087aaf6 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12004 | 17b5db04-8021-42d1-b4bd-c8d41b1c130d | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 11369 | 98b635c2-b8a9-4563-88e8-b5aa6ebb9719 | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 44287 | 42f375b9-ac49-4dd0-8e49-f7c4cfad4bf1 | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 9772 | 2070473b-0a6d-4679-9173-6e650317757a | 11_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 3360 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OONRGZ / gdsPNR "" (Book, UAE); tickets GF-722137052611(Booked), GF-722137052612(Booked), GF-722137052613(Booked), GF-722137052614(Booked)
- cleanup OONRGZ: first Void 409 (cid 4afa6339-7537-4115-86fa-c21834ac92ee), retry after 20 s 409 (cid f9978de6-7c3e-47d9-af70-d934d905c0c5)
- cleanup OONRGZ: Void 409 cid f9978de6-7c3e-47d9-af70-d934d905c0c5 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
