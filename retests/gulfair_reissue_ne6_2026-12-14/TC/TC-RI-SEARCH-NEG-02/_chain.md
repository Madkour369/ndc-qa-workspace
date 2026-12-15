# TC-RI-SEARCH-NEG-02 - TC-RI-SEARCH-NEG-02 - A trip-type change from round trip to one-way is rejected (a one-leg Reshop of a round trip must keep the other leg)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RI-SEARCH-NEG-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SLWKFJ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | no offer turns the round trip into a one-way (rejected, or every offer keeps both journeys) | PASS | HTTP 200; 0/18 offers with a single journey |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3635 | 460bac55-48d1-47db-93d2-574affd0ae61 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5589 | ee1723c5-0e7d-42ea-9f24-2f77d195cc18 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 205 | 40e8c142-4088-4452-8e77-6e02f4aa44f2 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40048 | ff90671d-17f2-497c-ab73-04312d8d8445 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9726 | 25ce8480-49bd-4643-9753-b810312c998e | 05_Retrieve_req_res.json |
| 6 | Reshop_OutboundOnly | POST api/v2/Reissue/Reshop | 200 | 13658 | a986de99-ab7d-44f6-9d4b-3ab4436c239d | 06_Reshop_OutboundOnly_req_res.json |

## Observations

- offer 1520 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00 | GF512 BAH-DXB 2027-01-20T20:20:00
- PNR SLWKFJ / gdsPNR "" (Book, UAE); tickets GF-722137052610(Booked)
- cleanup SLWKFJ: Void 200 cid fce72a32-8634-423d-8482-cfcf9686ebdd ["722137052610:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
