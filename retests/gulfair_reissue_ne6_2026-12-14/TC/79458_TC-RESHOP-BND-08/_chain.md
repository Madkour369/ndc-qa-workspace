# 79458_TC-RESHOP-BND-08 - TC-RESHOP-BND-08 - A date without the time part (YYYY-MM-DD) is handled

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-RESHOP-BND-08; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SBRBVN (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Boundary | A date without the time part (YYYY-MM-DD) is handled | PASS | HTTP 200; 20 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1931 | c5d8f636-59b2-4839-8e2b-6c0208350426 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5224 | b0c9ff51-b942-4469-ae25-8441d98b99c2 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 210 | c562e297-5208-4f3f-bdba-73996817b06b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42457 | ac01e7b2-b79e-4b26-8810-7aea9ba5557f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9394 | e460852e-cc2b-4d3c-a01b-6fbde064629f | 05_Retrieve_req_res.json |
| 6 | Reshop_BND-08 | POST api/v2/Reissue/Reshop | 200 | 11232 | d74b5571-bf7a-4fbd-979b-e76d696aa5b1 | 06_Reshop_BND-08_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SBRBVN / gdsPNR "" (Book, UAE); tickets GF-722137052355(Booked)
- cleanup SBRBVN: Void 200 cid d10ffcae-869b-42fc-a402-5a96be7293d4 ["722137052355:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
