# FLOW-V2-RI-PW-07 - FLOW-V2-RI-PW-07 - Pairwise 07: origin/destination change, 1 ADT + 1 INF, round trip, whole PNR

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-PW-07; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SJZCXN (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052631(Booked), null-722137052720(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052627,722137052628 / exchange 722137052631,722137052720 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want AUH-BAH 2027-01-15 / BAH-AUH 2027-01-22; have AUH-BAH 2027-01-15 / BAH-AUH 2027-01-22 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052631,722137052720 / exchange 722137052631,722137052720 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3880 | 6bf640f2-17b5-4587-999e-a8c52077fc25 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5709 | c97da9a6-5f10-402a-9b52-49dbd33f96c1 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 202 | 7db0cbc4-7f5d-4405-97c9-a18d34ffca51 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43435 | 0996cafc-1115-46e5-b973-adb168b827c3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9638 | 8408f6d7-9b66-4661-93a1-20732e4c4ab8 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 10210 | 18ee481f-5dbb-4430-b473-424c02a925e7 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4206 | 8477036e-e41b-426b-a3eb-77bb9a189367 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 15120 | 822dedf6-f715-4212-bcd5-f3560aa8f09b | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9255 | c1f1a621-2606-4726-a899-322ff0aba0cc | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 35990 | 75de7149-21fb-40bb-bf8f-a985e664bcc3 | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 8606 | eb29c878-e0d4-4502-b52b-97316f30f6d1 | 11_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 2410 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00 | GF504 BAH-DXB 2027-01-20T09:40:00
- PNR SJZCXN / gdsPNR "" (Book, UAE); tickets GF-722137052627(Booked), GF-722137052628(Booked)
- cleanup SJZCXN: first Void 409 (cid ea3b7939-939c-490d-95f2-5bc960baf577), retry after 20 s 409 (cid 8b5804e5-dfc7-45ad-8b30-6b4716d4ed0a)
- cleanup SJZCXN: Void 409 cid 8b5804e5-dfc7-45ad-8b30-6b4716d4ed0a ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
