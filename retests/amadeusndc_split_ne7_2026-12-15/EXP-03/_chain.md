# EXP-03 - Split endpoint shape: move one adult (no infant) out of a 2 ADT + 1 CHD + 1 INF booking; Retrieve parent and new PNR (no reissue)

- Run: 2026-12-15T13:56:00.632Z -> 2026-12-15T13:57:40.361Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Exploration; type: Exploration
- **Verdict: INFO**
- Split HTTP 200
- PNRs: 9FJGGK (voided/cancelled), 9FIUYC (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3404 | ca8be06a-3b04-49db-a62b-1667b4434616 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1094 | f39ec4ba-9cc9-4ab0-b044-d488f27449fd | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 193 | f6d75c23-5ec9-4429-bfce-1cc79957a5ca | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 20488 | a5746297-6429-4cc1-8dcf-d66ce6091c36 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6534 | 4550ba6a-ed15-47ec-970c-bc6ee764dd40 | 05_Retrieve_req_res.json |
| 6 | Split_FreeAdult | POST api/v2/FlightBooking/Split | 200 | 21948 | 7312dca2-849b-495d-8c12-3fbd97bcfd6f | 06_Split_FreeAdult_req_res.json |
| 7 | Retrieve_Parent | POST api/v2/FlightBooking/Retrieve | 200 | 5222 | b87c3f3e-ed92-4c72-9341-6d7096a98773 | 07_Retrieve_Parent_req_res.json |
| 8 | Retrieve_NewPNR | POST api/v2/FlightBooking/Retrieve | 200 | 4216 | cd1c2319-ae99-4c87-8c3a-93f51cb31e37 | 08_Retrieve_NewPNR_req_res.json |

## Observations

- offer 36904.2 EGP canBeHeld true: SM475 CAI-JED 2027-01-14T06:05:00
- PNR 9FJGGK gdsPNR 9FIW9R; passengers ["PAX3:INF>PAX2","PAX2:ADT","PAX4:ADT","PAX5:CHD"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222694(Booked)","PAX3":"3812408222693(Booked)","PAX4":"3812408222695(Booked)","PAX5":"3812408222696(Booked)"}
- Split HTTP 200; keys fareType,bookedCredentialsSelector,holdExpirationDate,bookingStatus,pcc,isSplitPnrSupported,supplier,pnr,gdsPNR,bookingToken,voidCapability,creationDate,ticketingDate,tickets,passengersSelectedAncillaries,passengersSelectedSeats,journeys,flightSegments,priceClasses,baggageDetails,passengersList,contacts,selectedOffer,emdTickets,isBspCommissionApplied,diRemarks; pnr 9FIUYC gdsPNR 9FJE6G; passengers ["PAX4:ADT"]; tickets {"PAX4":"3812408222695(Booked)"}; price {"totalAncillariesAmount":{"amount":0,"currency":"EGP"},"totalPassengersAncillaries":null,"totalSelectedSeatsAmount":{"amount":0,"currency":"EGP"},"totalAmount":{"amount":10870.8,"currency":"EGP"},"totalTaxAmount":{"amount":6570.8,"currency":"EGP"},"totalBaseAmount":{"amount":4300,"currency":"EGP"},; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed
- parent: HTTP 200; passengers ["PAX3:INF","PAX2:ADT","PAX5:CHD"]; tickets {"PAX2":"3812408222694(Booked)","PAX3":"3812408222693(Booked)","PAX5":"3812408222696(Booked)"}; price {"totalAncillariesAmount":{"amount":0,"currency":"EGP"},"totalPassengersAncillaries":null,"totalSelectedSeatsAmount":{"amount":0,"currency":"EGP"},"totalAmount":{"amount":26033.4,"currency":"EGP"},"totalTaxAmount":{"amount":18078.4,"currency":"EGP"},"totalBaseAmount":{"amount":7955,"currency":"EGP"}
- new PNR: HTTP 200; passengers ["PAX4:ADT"]; tickets {"PAX4":"3812408222695(Booked)"}; price {"totalAncillariesAmount":{"amount":0,"currency":"EGP"},"totalPassengersAncillaries":null,"totalSelectedSeatsAmount":{"amount":0,"currency":"EGP"},"totalAmount":{"amount":10870.8,"currency":"EGP"},"totalTaxAmount":{"amount":6570.8,"currency":"EGP"},"totalBaseAmount":{"amount":4300,"currency":"EGP"},
- original price {"totalAncillariesAmount":{"amount":0,"currency":"EGP"},"totalPassengersAncillaries":null,"totalSelectedSeatsAmount":{"amount":0,"currency":"EGP"},"totalAmount":{"amount":36904.2,"currency":"EGP"},"totalTaxAmount":{"amount":24649.2,"currency":"EGP"},"totalBaseAmount":{"amount":12255,"currency":"EGP"
- cleanup 9FJGGK: Void 200 cid 48460a9a-7dbf-4ad3-88dd-799488fa7c9a ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup 9FIUYC: Void 200 cid 49326a41-d2c4-47d1-80b2-dbb3a6e63796 ; after: Retrieve 409 => VOIDED/CANCELLED
