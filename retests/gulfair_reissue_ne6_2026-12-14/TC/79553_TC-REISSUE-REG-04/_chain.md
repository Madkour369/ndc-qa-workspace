# 79553_TC-REISSUE-REG-04 - TC-REISSUE-REG-04 - Retrieve of a never-reissued booking returns the documented fields

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Regression; #66441 test cases: TC-REISSUE-REG-04; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYQAHO (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Retrieve | Regression | documented fields present | PASS | HTTP 200; missing -; keys fareType,bookedCredentialsSelector,holdExpirationDate,bookingStatus,pcc,isSplitPnrSupported,supplier,pnr,gdsPNR,bookingToken,voidCapability,creationDate,ticketingDate,tickets,passengersSelectedAncillaries,passengersSelectedSeats,journeys,flightSegments,priceClasses,baggageDetails,passengersList,contacts,selectedOffer,isBspCommissionApplied,diRemarks |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1340 | 45d03621-cf39-4a6d-b7c5-6572bde5a605 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5140 | ee39f029-02a4-44c6-9c32-114814184acb | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 161 | b551d194-a592-4aa7-aac2-46111f05d4c5 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40188 | 7b9ba309-a612-4108-9f2f-efc44b922520 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10291 | 8aabb593-e2d4-4f68-92ea-946c10a8de41 | 05_Retrieve_req_res.json |
| 6 | Retrieve_Again | POST api/v2/FlightBooking/Retrieve | 200 | 9721 | 66624489-f5aa-4cf9-8471-78f6bb29b9fa | 06_Retrieve_Again_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYQAHO / gdsPNR "" (Book, UAE); tickets GF-722137052436(Booked)
- cleanup OYQAHO: Void 200 cid 303f846c-c58f-403a-aa25-84da29e98e78 ["722137052436:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
