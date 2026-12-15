# AC-BUG-04 - Offers have no fare-family data: priceClasses and baggageDetails empty, priceClassRefId and baggageDetailsRefId null

- Retest date: 2026-12-15, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: PASS**
- 36 offers, priceClasses 3, baggageDetails 3; segment refs resolving: priceClass 63/63, baggage 63/63
- PNRs: 9ECJN7 (voided)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 576d1975-95bb-47a4-902c-05123e80fbbd | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1dc2e228-2da6-401f-aa3a-812b1cd371b2 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 5378e41b-c5a3-4f84-9186-43a82f6602f9 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 66cd082a-3b6d-4e75-ab74-656d08c100bb | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 08c55f6f-f1ce-40a6-88fe-64acd6007e17 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 460435a3-7752-427a-82bd-5ccd33e05dbb | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | ec46db50-10b7-4355-9366-6a431003e482 | 07_Reshop_req_res.json |

## Observations

- booked offer 8882.8 EGP ECONOMY S PROMO: SM479 CAI-JED 2027-01-14T22:40:00
- PNR 9ECJN7 / gdsPNR 
- price classes: SPECIAL, ECO FLEX, ECONOMY
- cleanup 9ECJN7: Void 200 cid 9398e45e-da58-4be3-98f3-cd998062eaf8; tickets after: none; VOIDED

## QC grading note

QC: fixed. Reshop now returns priceClasses SPECIAL / ECO FLEX / ECONOMY (7 rules each) and baggageDetails for each (CarryOn 1 HANDBAG 7Kg, Checked 1 PC); every offer segment has priceClassRefId and baggageDetailsRefId that resolve (63/63). On 2026-12-13 baggageDetails was still empty (0/74).
