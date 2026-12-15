# 79484_TC-RESHOP-VAL-10 - TC-RESHOP-VAL-10 - A lowercase airport code is handled

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-10; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SGOCVP (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | A lowercase airport code is handled | PASS | HTTP 200; 20 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2148 | 94c1d719-20e8-4a24-9daa-8871e11daa2e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5051 | 9cd5809a-ff45-42ab-bab1-d2b69ba57da2 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 196 | 0571bc17-3b9a-4bbb-bee3-e75752e2a250 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 37327 | a1348391-45bc-4517-9c07-a4450deb2785 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12555 | 5d301a96-6f7b-43e1-b3f7-e659ec05b87b | 05_Retrieve_req_res.json |
| 6 | Reshop_VAL-10 | POST api/v2/Reissue/Reshop | 200 | 11326 | 1cce7548-fe24-4463-aa9e-f00215181f16 | 06_Reshop_VAL-10_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SGOCVP / gdsPNR "" (Book, UAE); tickets GF-722137052263(Booked)
- cleanup SGOCVP: Void 200 cid 3e3d9086-e15f-4a99-a54f-43e0cbfb6bbc ["722137052263:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
