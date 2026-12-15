# 79486_TC-RESHOP-VAL-12 - TC-RESHOP-VAL-12 - offerId values are unique within one Reshop response

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-12; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYNZCE (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | unique offerIds | PASS | 20 offers, 20 unique |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1497 | 0c0d7d94-3ace-42bd-815d-f227c8ff53e5 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5196 | 8b89d1f7-0cb5-4eb9-873e-3ee366d670a3 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 189 | 77a63ddc-adc5-4207-b810-ef9cfcb27ec4 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39637 | 1a6153b6-7cad-46f7-aa15-9eab5d8db5a4 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10127 | aabfd453-2a4f-4be3-861c-9bd44b2338dd | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11506 | d1a5d022-4ade-44fd-838b-4c6e1f65e3cf | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYNZCE / gdsPNR "" (Book, UAE); tickets GF-722137052276(Booked)
- cleanup OYNZCE: Void 200 cid 178d952a-77de-46c7-a5c3-eb519a149180 ["722137052276:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
