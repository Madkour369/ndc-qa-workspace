# 79571_TC-RESHOP-BND-12 - TC-RESHOP-BND-12 - Reissue amount for a 9-passenger booking (5 ADT + 2 CHD + 2 INF) adds up across all passengers

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-RESHOP-BND-12; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OZURZG (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Boundary | passenger quantities cover 9 passengers | PASS | ADTx5, CHDx2, INFx2 |
| 2 | Reshop | Boundary | sum(paxTotal x quantity) = totalPayable | PASS | 0 vs 0 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3589 | d9869307-9d40-482f-b0ed-2216d098f5b3 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5546 | 1e0e8191-f3fe-4b3a-9bcf-60343295fe17 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 199 | 81db916c-98c9-47fa-bde0-53e190572038 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 62927 | 58a0e4cd-b585-4e6b-8851-e197d591f7bb | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 16635 | f78dca4a-6b23-4b38-beb9-a4a58d91d3fc | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 17310 | f7a99640-ec1b-4744-94e5-99e5430b81cb | 06_Reshop_req_res.json |

## Observations

- offer 7640 AED ECONOMY S ECONOMY SMART canBeHeld true: GF505 DXB-BAH 2027-01-13T12:50:00
- PNR OZURZG / gdsPNR "" (Book, UAE); tickets GF-722137052727(Booked), GF-722137052728(Booked), GF-722137052729(Booked), GF-722137052730(Booked), GF-722137052731(Booked), GF-722137052732(Booked), GF-722137052733(Booked), GF-722137052734(Booked), GF-722137052735(Booked)
- cleanup OZURZG: Void 200 cid 95227b54-2b87-4033-998e-2e4419a07e32 ["722137052727:Voided","722137052728:Voided","722137052729:Voided","722137052730:Voided","722137052731:Voided","722137052732:Voided","722137052733:Voided","722137052734:Voided","722137052735:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
