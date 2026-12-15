# 79485_TC-RESHOP-VAL-11 - TC-RESHOP-VAL-11 - Every offer matches the requested origin, destination and date

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-11; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYLDJX (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | all offers on DXB-BAH D+37 | PASS | 0/20 off; e.g. - |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1450 | d57864ae-a72c-44a4-986d-e44f0a1ea5ed | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5164 | fd64d8fe-eaf3-4b1c-a98e-d1a9eaf4e278 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 213 | 26d424d8-75a4-43c5-b2e2-46044854de76 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40115 | ae0c5067-1f3a-4b17-928b-4c750d8905ec | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10354 | af87f9eb-de60-4def-b3c1-f4a11e251002 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10299 | 363ed877-5654-489c-a2a3-2fa308dbb9b6 | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYLDJX / gdsPNR "" (Book, UAE); tickets GF-722137052388(Booked)
- cleanup OYLDJX: Void 200 cid 39f0ff93-3a2e-4c3e-880f-e9f9fd8e5682 ["722137052388:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
