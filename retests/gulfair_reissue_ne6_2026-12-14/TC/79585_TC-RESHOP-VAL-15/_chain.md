# 79585_TC-RESHOP-VAL-15 - TC-RESHOP-VAL-15 - A multi-airport city code as destination (LON) is handled

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-15; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SBARYA (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | A multi-airport city code as destination (LON) is handled | PASS | HTTP 200; 40 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1348 | 7b038e32-3e36-413a-a0d3-94aac1bb47e4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5014 | d65ef954-aa49-4cc4-8e14-6a78ed08b7fd | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 160 | 96df1606-307f-41be-8b9a-1cba149b62ec | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40387 | 91462875-880c-49ac-a6d5-353d6e4b27a5 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11738 | 949aa1ee-2f1d-4c1e-a22c-06c3732990fb | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-15 | POST api/v2/Reissue/Reshop | 200 | 10951 | 879c25f3-f2a7-4d0b-8143-f0fbab66e616 | 06_Reshop_VAL-15_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SBARYA / gdsPNR "" (Book, UAE); tickets GF-722137052476(Booked)
- cleanup SBARYA: Void 200 cid 045924fa-06af-4a89-95e6-af8bdbbb650f ["722137052476:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
