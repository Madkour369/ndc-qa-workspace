# BUG-09 - Reshop - Reshop returns no offers for any booking with more than one passenger

- Retest date: 2026-12-08, environment ne4 (https://ndc-integration-stg-ne-4.azurewebsites.net/), supplier EgyptAir, selector EGY
- **Verdict: PASS**
- 2 ADT Reshop returned HTTP 200 with 16 offers (eligibility 200)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 5f72d186-8bbe-49ee-8bfb-60833d1599f6 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | b751617b-0b0e-4453-b010-aa720c5be91e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | f8112196-9fdd-4942-a4f7-ee78a1db6064 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | b9656ef0-eb2f-42a0-a637-497649be469d | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6a9a5afb-e8d6-4688-97fc-624cd1839ab4 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | e8acdeb8-1c98-420f-a48c-dba7092fdce4 | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | d6a4c747-bfd5-4a50-b656-1bce40af66eb | 07_Reshop_req_res.json |

## Observations

- booked offer: MS905 CAI-DXB 2027-01-07T13:45:00
- PNR YE5SLD / gdsPNR 
- Reshop (2 ADT) -> HTTP 200, offers 16
- cleanup YE5SLD: void 200 cid b72c1b3a-9d88-4699-a9a8-bfe8fccb4726, tickets after: none, bookingStatus undefined => VOIDED
