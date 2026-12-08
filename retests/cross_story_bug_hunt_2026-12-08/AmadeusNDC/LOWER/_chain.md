# AmadeusNDC / LOWER - Reshop with lowercase airport codes (source 75239 AJet, 69131 Aegean)

- Run 2026-12-08 on https://ndc-integration-stg-ne-7.azurewebsites.net/ (supplier AmadeusNDC, selector EGY)
- **Verdict: PASS**
- PNRs: 8AJT4M

## Checks

| Check | Source bug(s) | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| RESHOP-LOWERCASE | 75239, 69131 | PASS | uppercase 200/36 offers; lowercase 200/36 offers  | 790a685f-edab-4a2e-9642-ef2ec28ca630 |

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 03a585cf-4bfb-461d-9b7f-da2597199ef7 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | e4082a7b-d43d-47fc-8481-67dd12a82669 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 816f0e28-1dea-4ef4-b555-811c56ec07e1 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 427042a7-ff1f-4e85-85fc-49fdb8367245 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | c1922293-763d-4467-bbf8-47657546734f | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | f18a5ca0-5309-414e-a546-a703cdb3ac3b | 06_Eligibility_req_res.json |
| 7 | Reshop_Uppercase | POST api/v2/Reissue/Reshop | 200 | 38e2f4e9-1182-4093-ad2e-e5970c94aa9e | 07_Reshop_Uppercase_req_res.json |
| 8 | Reshop_Lowercase | POST api/v2/Reissue/Reshop | 200 | 790a685f-edab-4a2e-9642-ef2ec28ca630 | 08_Reshop_Lowercase_req_res.json |

## Observations

- booked offer: SM475 CAI-JED 2027-01-07T06:05:00 (10859.8 EGP)
- PNR 8AJT4M / gdsPNR 8AJ78W
- cleanup 8AJT4M: void 200 cid 6a033be7-d110-4eea-9919-8c873fc523a7; after: no tickets (retrieve 409) => VOIDED
