# 79579_TC-REISSUE-BIZ-11 - TC-REISSUE-BIZ-11 - How paid baggage and seat amounts are treated in the reissue price

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-REISSUE-BIZ-11; #66441 bug patterns: -
- **Verdict: BLOCKED**
- by design: booking with paid seat/baggage cannot be reissued on Gulf Air (Eligibility {"isChangeable":false}, Reshop HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The booking holds ancillaries (paid bags, seats, ...). TPConnects does not exchange orders with ancillaries.)
- PNRs: SDNKMR (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1390 | 43db6c86-531c-42af-8b17-a363dd01c2a0 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4798 | 3df254e0-9f36-460e-836e-7d2368595a62 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 157 | 06e451d3-2712-4281-98f8-5424e5e61340 | 03_AddPassengerDetails_req_res.json |
| 4 | GetAncillary | POST api/v2/Ancillary/GetAncillary | 200 | 2717 | dabe64dd-8eb4-4166-8b62-b7111e889670 | 04_GetAncillary_req_res.json |
| 5 | SeatMap | POST api/v2/SeatMap/Seat | 200 | 3337 | 0467b9aa-ece4-4ae0-a9df-545e10b6c321 | 05_SeatMap_req_res.json |
| 6 | Book | POST api/v2/FlightBooking/Book | 200 | 54983 | ecb30e06-7217-4137-9d1b-661b459ae61b | 06_Book_req_res.json |
| 7 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9900 | 429b3930-9161-42db-9e2a-e303a1e87373 | 07_Retrieve_req_res.json |
| 8 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4949 | 167e5e53-a89e-4240-a88a-6f12ef44a3d3 | 08_Eligibility_req_res.json |
| 9 | Reshop | POST api/v2/Reissue/Reshop | 409 | 4277 | 7778dac8-301f-4ba2-aad5-246874831b2c | 09_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- ancillaries chosen: Baggage:BG-ATP 150 AED
- seat chosen: 17A (AvailableFree)
- PNR SDNKMR / gdsPNR "" (Book, UAE); tickets GF-722137052575(Booked)
- cleanup SDNKMR: Void 200 cid 6e45371a-308b-4f50-95a2-cbb917de3cd7 ["722137052575:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
