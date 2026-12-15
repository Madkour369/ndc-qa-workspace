# EXP-01 - Split capability and request/response shapes on a 2 ADT + 1 CHD + 1 INF booking (no Exchange)

- Run: 2026-12-15T13:51:33.858Z -> 2026-12-15T13:52:48.708Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Exploration; type: Exploration
- **Verdict: INFO**
- Eligibility HTTP 200 isSplitSupported=; Retrieve isSplitPnrSupported=false; all-pax Reshop 200; split Reshop 409
- PNRs: 9FJ6JY (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2833 | 15b46faa-fe68-4ef8-9b1b-2a36887f20cb | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1433 | cdc33480-d9e2-465b-99cc-377d921acf6c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 331 | 12130a2a-29b4-4c19-8dec-14bb7f144870 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 25448 | a17eac0a-23ea-4b36-8a03-0e28e66d4b25 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7158 | 77af6a45-9bbf-4444-946a-77c187129f2f | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 3670 | b8cf7f29-3827-4bf2-b00e-7cce55d3c453 | 06_Eligibility_req_res.json |
| 7 | Reshop_AllPax | POST api/v2/Reissue/Reshop | 200 | 7208 | f150a34e-fd81-41f3-993b-d29be2ea72fd | 07_Reshop_AllPax_req_res.json |
| 8 | Reshop_Split_ADT2 | POST api/v2/Reissue/Reshop | 409 | 3715 | 9c29ea43-7133-4f65-a4e7-974af48604f0 | 08_Reshop_Split_ADT2_req_res.json |

## Observations

- offer 36904.2 EGP canBeHeld true: SM475 CAI-JED 2027-01-14T06:05:00
- PNR 9FJ6JY gdsPNR 9FI5UG; passengers ["PAX3:INF>PAX2","PAX2:ADT","PAX4:ADT","PAX5:CHD"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222690(Booked)","PAX3":"3812408222689(Booked)","PAX4":"3812408222691(Booked)","PAX5":"3812408222692(Booked)"}
- Retrieve keys: fareType,bookedCredentialsSelector,holdExpirationDate,bookingStatus,pcc,isSplitPnrSupported,supplier,pnr,gdsPNR,bookingToken,voidCapability,creationDate,ticketingDate,tickets,passengersSelectedAncillaries,passengersSelectedSeats,journeys,flightSegments,priceClasses,baggageDetails,passengersList,contacts,selectedOffer,emdTickets,isBspCommissionApplied,diRemarks
- Eligibility HTTP 200 body {"isChangeable":true}
- Reshop all pax HTTP 200; 24 offers; first breakdown ADTx?,CHDx?,INFx?; keys responseId,supplier,journeys,flightSegments,priceClasses,baggageDetails,offers; offer keys isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice
- Reshop split ADT PAX4: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: All passengers on the booking must change together. The booking has 2 ADT, 1 CHD, 1 INF, but the request lists 1 ADT.; 0 offers; first breakdown 
- cleanup 9FJ6JY: Void 200 cid 959a1392-c4e8-4b84-b7d7-c23b9a81b466 ; after: Retrieve 409 => VOIDED/CANCELLED
