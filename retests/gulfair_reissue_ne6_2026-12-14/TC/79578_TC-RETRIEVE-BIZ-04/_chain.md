# 79578_TC-RETRIEVE-BIZ-04 - TC-RETRIEVE-BIZ-04 - Retrieve price breakdown reconciles after a reissue (1 ADT + 1 CHD)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RETRIEVE-BIZ-04; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SJNART (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Retrieve | Business Rule | base + tax = total, taxes add up, passenger lines add up | PASS | total 1740 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1727 | 3f5e9f13-fba3-49bd-a0f0-ae010b0f86af | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5299 | 012a1604-d143-4702-a263-d7c07fe32809 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 204 | 95bba429-87fe-4a7f-af09-7ecb0a434933 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 46046 | 47089d60-9c54-422c-8626-83b065813ca4 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12507 | 4ad2678c-82d5-4446-82a4-ab26c9b96dc7 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 10566 | 682a1e32-d7e6-4e85-b4f8-5bfe10639c9b | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10476 | b29e9ea8-0bf5-44f1-8aa2-defae219c837 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8773 | 261a38ac-abf4-4886-85d8-074077bbc4ad | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 36031 | 0cdd2a35-9b2d-491e-afc1-006f6a301d4a | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 10321 | 35d6646b-8854-487e-adf2-209f7087709d | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SJNART / gdsPNR "" (Book, UAE); tickets GF-722137052445(Booked), GF-722137052446(Booked)
- cleanup SJNART: first Void 409 (cid e1ceb1cd-e039-4d62-8e37-b111970ea8b5), retry after 20 s 409 (cid 94ed7516-bfbf-4156-9f52-e7691d24d13d)
- cleanup SJNART: Void 409 cid 94ed7516-bfbf-4156-9f52-e7691d24d13d ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
