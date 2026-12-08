# BUG-03 - Reshop - A one-way booking can be reshopped as a round trip

- Retest date: 2026-12-08, environment ne4 (https://ndc-integration-stg-ne-4.azurewebsites.net/), supplier EgyptAir, selector EGY
- **Verdict: PASS**
- Round-trip Reshop on one-way booking: HTTP 409, 0 offers, 0 journeys in first offer

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | d74df129-205c-471c-83f0-8500854b2d8f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | c9a874b9-4f62-40e5-80df-c304e603829a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 61ceb7aa-8ebf-460b-97eb-31c55c5c66cd | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | b1ff6e01-adf5-47cc-9b45-ab0abd26afee | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7e1070ea-2af2-445a-b420-a3f1c8127aa0 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | ab337031-5fe5-4bd0-9470-f468ff58cf86 | 06_Eligibility_req_res.json |
| 7 | Reshop_RoundTripOnOneWay | POST api/v2/Reissue/Reshop | 409 | 86cc0da0-c3ec-4c2d-becd-d3e220ee18d0 | 07_Reshop_RoundTripOnOneWay_req_res.json |

## Observations

- booked offer: MS905 CAI-DXB 2027-01-07T13:45:00
- PNR YE5QPQ / gdsPNR 
- Reshop round-trip criteria on one-way PNR -> HTTP 409, offers 0, journeys in first offer 0 {"Status":409,"TransactionId":"86cc0da0-c3ec-4c2d-becd-d3e220ee18d0","ErrorCode":"NDC-INT-UNC-Z9999","ErrorMessage":"NDC-INT-UNC-Z9999","Context":[{"Name":"BUSINESS_CONFLICT","Value":"The request lists 2 journeys but the booking has only 1."}]}
- cleanup YE5QPQ: void 200 cid 515b372e-b5a0-447d-b148-7b5e5796cd69, tickets after: none, bookingStatus undefined => VOIDED
