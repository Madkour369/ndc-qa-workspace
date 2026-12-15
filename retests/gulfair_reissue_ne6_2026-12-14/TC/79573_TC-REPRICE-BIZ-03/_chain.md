# 79573_TC-REPRICE-BIZ-03 - TC-REPRICE-BIZ-03 - Reprice modifyPrice equals the modifyPrice of the chosen Reshop offer

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-REPRICE-BIZ-03; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OPFMCV (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Business Rule | baseDifference, taxDifference, penalty, totalPayable equal | PASS | equal |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1421 | 95f9327d-650f-4a8e-b0a4-eecbdcd7bef2 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5420 | 5703caf8-cf02-4ce2-9980-323907499b43 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 264 | 8555cd22-2c8e-45e8-951f-18acbdb8da36 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41072 | 86a7c708-bdec-4fe8-9486-78c14f78c8ed | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10834 | 27a2fe2b-faa1-4d68-82a8-692b49d1ae0f | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10382 | 6ca8ed9e-abbd-4d75-a111-c2e356975fdb | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7546 | 002b8a6d-44bc-4e32-9250-887c8238e340 | 07_Reprice_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPFMCV / gdsPNR "" (Book, UAE); tickets GF-722137052452(Booked)
- cleanup OPFMCV: Void 200 cid 647eed8c-9130-4f7a-b991-343ace74cd1c ["722137052452:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
