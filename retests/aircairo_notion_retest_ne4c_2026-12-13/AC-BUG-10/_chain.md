# AC-BUG-10 - Round trip: outbound moved after the inbound is accepted and priced; both-leg Reshop returns 200 with 0 offers

- Retest date: 2026-12-13, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: FAIL**
- out-of-order (both legs, outbound D+45 after inbound D+37): HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The requested dates put a journey before the one that precedes it in the booking. Each journ, 0 offers; outbound only D+45: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The requested dates put a journey before the one that precedes it in the booking. Each journ, 0 offers; both legs D+34/D+41: HTTP 200, 0 offers
- PNRs: 94K624 (voided)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 4e5b957c-c549-43eb-9347-184dd4f40642 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 486cd40f-36a8-4ccc-9c6f-5b93920489cf | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | ee25827b-3872-4b11-bcec-e78578f28106 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | b13be5ec-cfa2-42ae-87b5-4743a425298e | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | c949bb57-7ff2-42fc-897b-a2120685b663 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | ffa7c869-801b-4305-8386-7dfdba6285b5 | 06_Eligibility_req_res.json |
| 7 | Reshop_OutboundAfterInbound | POST api/v2/Reissue/Reshop | 409 | a591b55c-c35f-4f33-a203-3dbd46a714cc | 07_Reshop_OutboundAfterInbound_req_res.json |
| 8 | Reshop_OnlyOutbound_D+45 | POST api/v2/Reissue/Reshop | 409 | 9817e3a4-a858-4909-8928-46820634b885 | 08_Reshop_OnlyOutbound_D+45_req_res.json |
| 9 | Reshop_BothLegs | POST api/v2/Reissue/Reshop | 200 | d4ddccf7-d156-4951-8726-6bf02fc16ac7 | 09_Reshop_BothLegs_req_res.json |

## Observations

- booked offer 14260.8 EGP ECONOMY S PROMO: SM479 CAI-JED 2027-01-12T22:40:00 | SM472 JED-CAI 2027-01-19T05:30:00
- PNR 94K624 / gdsPNR 
- cleanup 94K624: Void 200 cid 5bb91fde-a0fb-44dc-81be-24e1ff862739; tickets after: none; VOIDED
