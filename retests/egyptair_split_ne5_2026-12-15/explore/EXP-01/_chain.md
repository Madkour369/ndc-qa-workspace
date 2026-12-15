# EXP-01 - Split capability and request/response shapes on a 2 ADT + 1 CHD + 1 INF booking (no Exchange)

- Run: 2026-12-15T12:03:54.209Z -> 2026-12-15T12:05:26.249Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Exploration; type: Exploration
- **Verdict: INFO**
- Eligibility HTTP 200 isSplitSupported=; Retrieve isSplitPnrSupported=false; all-pax Reshop 200; split Reshop 200
- PNRs: ZJDOAH (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1924 | 7911ddd6-b139-4422-b3de-f679635f0dd7 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1074 | 834f6368-6fc7-4b85-9bfa-79f8f0159bc7 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 254 | 9677585a-ac88-4cf3-840c-20527c379795 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 24721 | 8ebed083-a989-4f20-a415-1762b57d1982 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8749 | a41b6ea0-1c78-42bd-a63d-c4958adf9f0b | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4943 | 1d8d36b6-2962-48d4-8f1f-dd0eeecc726b | 06_Eligibility_req_res.json |
| 7 | Reshop_AllPax | POST api/v2/Reissue/Reshop | 200 | 9471 | 610ad877-cb28-4393-9083-0cc989b5589b | 07_Reshop_AllPax_req_res.json |
| 8 | Reshop_Split_ADT2 | POST api/v2/Reissue/Reshop | 200 | 9166 | fbd79fca-7797-4732-955a-d5284570ecab | 08_Reshop_Split_ADT2_req_res.json |
| 9 | Reprice_Split_ADT2 | POST api/v2/Reissue/Reprice | 200 | 3516 | d078e10c-05c3-43c4-aa7f-43b639bf23bd | 09_Reprice_Split_ADT2_req_res.json |

## Observations

- offer 37404 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJDOAH gdsPNR ; passengers ["PAX3:INF>PAX2","PAX2:ADT","PAX4:ADT","PAX5:CHD"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758642(Booked)","PAX3":"772453758641(Booked)","PAX4":"772453758643(Booked)","PAX5":"772453758644(Booked)"}
- Retrieve keys: fareType,bookedCredentialsSelector,holdExpirationDate,bookingStatus,pcc,isSplitPnrSupported,supplier,pnr,gdsPNR,bookingToken,voidCapability,creationDate,ticketingDate,tickets,passengersSelectedAncillaries,passengersSelectedSeats,journeys,flightSegments,priceClasses,baggageDetails,passengersList,contacts,selectedOffer,isBspCommissionApplied,diRemarks
- Eligibility HTTP 200 body {"isChangeable":true}
- Reshop all pax HTTP 200; 16 offers; first breakdown ADTx?,ADTx?,CHDx?,INFx?; keys responseId,supplier,journeys,flightSegments,priceClasses,baggageDetails,offers; offer keys isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice
- Reshop split ADT PAX4: HTTP 200; 16 offers; first breakdown ADTx?,ADTx?,CHDx?,INFx?
- Reprice split HTTP 200; keys responseId,supplier,journeys,flightSegments,priceClasses,baggageDetails,selectedOffer; selectedOffer breakdown ADTx?,ADTx?,CHDx?,INFx?; modifyPrice {"totalPayableWithoutPenalty":{"amount":52,"currency":"EGP"},"taxDifference":{"amount":52,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":4500,"currency":"EGP"},"totalPayable":{"amount":4552,"currency":"EGP"},"taxesAndFees":[{"code":"Q7","amount":{"amount":8,"currency":"EGP"}},{"code":"XL","amount":{"amount":44,"currency":"EGP"}}],"passengerFareBreakdown":[{"pa
- cleanup ZJDOAH: Void 200 cid 4c84846e-ac63-4b73-bb3b-17a81a4c72d9 ; after: Retrieve 409 => VOIDED/CANCELLED
