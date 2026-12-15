# AC-BUG-04 - Offers have no fare-family data: priceClasses and baggageDetails empty, priceClassRefId and baggageDetailsRefId null

- Retest date: 2026-12-13, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: FAIL**
- 45 offers, priceClasses 4, baggageDetails 0; segment refs resolving: priceClass 74/74, baggage 0/74
- PNRs: 94JXDN (voided)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 638cdf1b-903b-47d7-a444-9551e5ae5b0d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | b98d2764-caed-4f65-8828-0d43a5c18b25 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 97c7aa65-9b56-43b0-9ad7-0d47bb8ff846 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | badabbc8-0007-4c05-b31a-3101168a6fa5 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | d90a4a02-972f-4b25-a4e6-a6b718a305d3 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | c562c0a0-6b10-4350-8aab-61ed160c787d | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | dda2cbe8-06cc-4b05-80de-d9b18f811ebf | 07_Reshop_req_res.json |

## Observations

- booked offer 8882.8 EGP ECONOMY S PROMO: SM479 CAI-JED 2027-01-12T22:40:00
- PNR 94JXDN / gdsPNR 
- price classes: PROMO, SPECIAL, ECO FLEX, ECONOMY
- cleanup 94JXDN: Void 200 cid 9cde98c2-e3a0-4343-aa0c-8c1905eab0b2; tickets after: none; VOIDED
