# 79505_TC-REPRICE-BIZ-02 - TC-REPRICE-BIZ-02 - Reprice priceDetails components add up to the total (1 ADT + 1 CHD)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-REPRICE-BIZ-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SLSLBK (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Business Rule | base + tax = total and taxesAndFees sum = totalTaxAmount | PASS | reconciles |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1626 | ca54a2e3-32ac-4031-bc58-e0da3f568c3b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5385 | 204e2a1c-be45-45b7-baff-982e1901658a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 422 | 6628ae09-e30b-41eb-891d-f57dd313d4f6 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45055 | 647cf866-99d9-4338-bae9-897311af09c6 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11150 | dbf00e32-0a20-434d-a594-a891168c0242 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11509 | 6c961911-783e-4309-9139-6f86903cb705 | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9890 | 30c87d70-6e53-4417-8f03-43a2bd72ea29 | 07_Reprice_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SLSLBK / gdsPNR "" (Book, UAE); tickets GF-722137052392(Booked), GF-722137052393(Booked)
- cleanup SLSLBK: Void 200 cid 0e10673d-1273-44ee-9b2f-003ac981f857 ["722137052392:Voided","722137052393:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
