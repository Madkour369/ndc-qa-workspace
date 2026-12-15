# 79606_TC-REISSUE-REG-07 - TC-REISSUE-REG-07 - The response time of each Reissue step is recorded as a build baseline

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Regression; #66441 test cases: TC-REISSUE-REG-07; #66441 bug patterns: -
- **Verdict: PASS**
- Eligibility 4718 ms (200); Reshop 10335 ms (200); Reprice 9238 ms (200); Exchange 33186 ms (200)
- PNRs: SBMJFU (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reissue | Regression | durations recorded for Eligibility, Reshop, Reprice, Exchange | PASS | Eligibility 4718 ms (200); Reshop 10335 ms (200); Reprice 9238 ms (200); Exchange 33186 ms (200) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1441 | dbc97622-0234-43f8-ad1f-72ffa44967c0 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4940 | 488dd474-5680-4272-8749-30788400a984 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 200 | 63930c10-c15d-4244-9192-04e7cb3dd972 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43445 | 67ef75da-f7bd-410a-a1b1-d30aafc4e277 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10233 | e72f15d6-925a-4555-a81d-3b956808c59c | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 11177 | 45dbe9f7-a763-4625-b12c-0553f1f9ae4b | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4718 | bace6240-7920-44de-a18b-15445cff1802 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10335 | 51d56334-f0e3-49bd-adba-044ee22ec0d5 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9238 | 12d12cb9-f384-4fae-acd8-3eb54fd79fa8 | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 33186 | 24b32e76-161a-4f4f-8b2e-2eeb610805c2 | 10_Exchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SBMJFU / gdsPNR "" (Book, UAE); tickets GF-722137052594(Booked)
- cleanup SBMJFU: first Void 409 (cid d6ca69c1-9646-4ac0-bd61-0f0c2d37271c), retry after 20 s 409 (cid 2f06976d-145c-4644-88ad-ad3a818c8530)
- cleanup SBMJFU: Void 409 cid 2f06976d-145c-4644-88ad-ad3a818c8530 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
