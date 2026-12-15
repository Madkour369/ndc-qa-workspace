# 79558_TC-EXCHANGE-REG-01 - TC-EXCHANGE-REG-01 - Exchange response keeps the documented fields

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Regression; #66441 test cases: TC-EXCHANGE-REG-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SATGVQ (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Regression | documented fields present | PASS | HTTP 200; missing -; keys holdExpirationDate,supplier,pnr,gdsPNR,bookingToken,voidCapability,creationDate,ticketingDate,tickets,passengersSelectedAncillaries,passengersSelectedSeats,journeys,flightSegments,priceClasses,baggageDetails,passengersList,contacts,selectedOffer,isBspCommissionApplied,diRemarks,emdTickets |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1466 | fff460c0-4f9a-48de-92c1-631cfba2f16b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5320 | 38e955aa-a80c-4221-9ddf-0dd17c283ba9 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 214 | 4db81e48-cea9-4a43-ae87-40d1d630fefa | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40218 | b13de93e-083e-48fa-9d96-147b0de8c087 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9522 | 7e87afae-7219-4329-a1dd-1a3545f20403 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 10157 | 3a6e169d-267a-4dc5-b480-b26ce4733297 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10290 | ed445403-e0da-4391-b9ae-f80ae0030f9f | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7866 | 29f1f26e-2d6a-48c9-b666-bc9f040b5b2b | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 32655 | e9b9e1fe-20fa-4e71-855f-bfb72d47dd41 | 09_Exchange_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SATGVQ / gdsPNR "" (Book, UAE); tickets GF-722137052551(Booked)
- cleanup SATGVQ: first Void 409 (cid 35204067-f936-4f43-91a0-3640067473d8), retry after 20 s 409 (cid 2a209423-ef85-4e00-8890-be0d161d4904)
- cleanup SATGVQ: Void 409 cid 2a209423-ef85-4e00-8890-be0d161d4904 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
