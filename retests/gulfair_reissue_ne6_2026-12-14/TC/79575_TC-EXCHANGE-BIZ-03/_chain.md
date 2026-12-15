# 79575_TC-EXCHANGE-BIZ-03 - TC-EXCHANGE-BIZ-03 - Exchange priceDetails reconcile: totalBaseAmount + totalTaxAmount = totalAmount and taxesAndFees add up

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-EXCHANGE-BIZ-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYTBCI (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Business Rule | priceDetails reconcile | PASS | HTTP 200; reconciles |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1351 | ade6c143-0dc9-4523-a82d-038f9700b0f1 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5594 | 758abc02-99a7-4d7a-a75b-e1b67bf18c6c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 166 | b661c630-339b-4e7a-b12d-c7496eefcd89 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42047 | 2b554028-5335-4de7-932e-86cbfc43e3ca | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10203 | 59159ee5-d50b-48d5-b8ce-25e87507df8c | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 12352 | de6c78d9-83cb-4bad-a1d4-101f601e4be3 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12386 | f5a96984-7ca2-4d43-8a51-71741aba236e | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8387 | 4f9c587a-a85b-407b-ab9f-baa5fd699af3 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 31030 | 0706f6d3-0e04-4556-bf3d-05bb670e74f8 | 09_Exchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYTBCI / gdsPNR "" (Book, UAE); tickets GF-722137052583(Booked)
- cleanup OYTBCI: first Void 409 (cid 654d055a-c6e6-4dbb-92b9-d7fc20adc361), retry after 20 s 409 (cid 7fc4cb09-ed1e-4852-b86e-fea2e4f03df3)
- cleanup OYTBCI: Void 409 cid 7fc4cb09-ed1e-4852-b86e-fea2e4f03df3 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
