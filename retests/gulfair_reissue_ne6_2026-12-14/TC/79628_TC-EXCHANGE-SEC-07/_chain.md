# 79628_TC-EXCHANGE-SEC-07 - TC-EXCHANGE-SEC-07 - Client-supplied price, penalty or payment fields on Exchange cannot lower what is charged

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-EXCHANGE-SEC-07; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OPFMPG (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Security | extras rejected, or charged amount equals the Reprice amount | PASS | HTTP 200; reprice payable 0; exchange payable 0; exchange total 920 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1415 | a6cefa71-f05f-4e1d-a9bf-74b70c4a723f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5170 | 4efd6e92-09a5-47f1-a1cd-cf1f3efc2d51 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 203 | 122ba14e-b63f-4f7d-bf42-bd297aec59cd | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40320 | 42386d15-d58a-4b2d-a853-4efde035c089 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9452 | 9cb55427-d469-4b90-98c0-dfe4ecd404ac | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11447 | c36003d8-38d8-446b-97cf-474ff66a8a6a | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8196 | 87649e86-1553-45cc-aca3-c614442cda18 | 07_Reprice_req_res.json |
| 8 | Exchange_WithClientPrices | POST api/v2/Reissue/Exchange | 200 | 33897 | 33b33b2e-29fa-48d9-838a-3d1539d8aa44 | 08_Exchange_WithClientPrices_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPFMPG / gdsPNR "" (Book, UAE); tickets GF-722137052486(Booked)
- cleanup OPFMPG: first Void 409 (cid 97677789-4bc1-4705-bccd-13ac789d4946), retry after 20 s 409 (cid 1480133f-e818-4320-911f-82b2199a76ff)
- cleanup OPFMPG: Void 409 cid 1480133f-e818-4320-911f-82b2199a76ff ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
