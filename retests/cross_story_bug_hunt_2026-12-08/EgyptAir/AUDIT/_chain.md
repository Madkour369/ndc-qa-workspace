# EgyptAir / AUDIT - Response-contract audit of a full 1-ADT reissue chain

- Run 2026-12-08 on https://ndc-integration-stg-ne-4.azurewebsites.net/ (supplier EgyptAir, selector EGY)
- **Verdict: FAIL**
- PNRs: YENC2K

## Checks

| Check | Source bug(s) | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| RETRIEVE-TICKETINGDATE | 77848 | PASS | Retrieve before reissue ticketingDate="2026-12-08T00:00:00" | d8bc8f02-0ef7-42a7-800d-ccd6ec640873 |
| RESHOP-ROUTE-DATE | 69213, 68865 | PASS | 0/16 offers not CAI-DXB on 2027-01-14 | c1fa2d8a-e6d7-4854-8b7f-77dbd8a30e15 |
| RESHOP-RULES | 69240, 69132, 68772 | FAIL | rulesAndPenalties present (4); exchange/change rule NOT found: [] | c1fa2d8a-e6d7-4854-8b7f-77dbd8a30e15 |
| RESHOP-BAGGAGE | 68773 | FAIL | 16 baggageDetailsRefId: 16 null, 0 not in baggageDetails; baggageDetails={} | c1fa2d8a-e6d7-4854-8b7f-77dbd8a30e15 |
| RESHOP-ISREPRICEREQUIRED | 68774 | PASS | isRepriceRequired values: [true] | c1fa2d8a-e6d7-4854-8b7f-77dbd8a30e15 |
| RESHOP-PENALTY-PER-FAMILY | 78793, 78480 | PASS | penalties per fare family: BESTOFFER=1500; GOODDEAL=1500; BUSINESS=1500; FULLYFLEX=1500 | c1fa2d8a-e6d7-4854-8b7f-77dbd8a30e15 |
| RESHOP-MODIFYPRICE-ADDS-UP | 68628, 78792 | PASS | 0/16 offers where base+tax != totalPayableWithoutPenalty or +penalty != totalPayable | c1fa2d8a-e6d7-4854-8b7f-77dbd8a30e15 |
| REPRICE-TOTAL-EQ-RESHOP | 73927 | PASS | Reshop offer total 1513 vs Reprice total 1513 | 4b941134-e716-4e47-b6e7-846b833b71a4 |
| REPRICE-MODIFYPRICE-EQ-RESHOP | 73929 | PASS | all modifyPrice amounts equal | 4b941134-e716-4e47-b6e7-846b833b71a4 |
| EXCHANGE-VOIDCAPABILITY | 68540, 75240 | FAIL | voidCapability MISSING from the Exchange response | b7ebcb4d-3314-4291-8562-39014ad96aca |
| EXCHANGE-DATES | 68542, 68784 | PASS | creationDate="2026-12-08T00:00:00" ticketingDate="2026-12-08T00:00:00" | b7ebcb4d-3314-4291-8562-39014ad96aca |
| EXCHANGE-PRICE-RECONCILES | 69242, 69173, 79402, 73931 | PASS | base 2036 + tax 9298 + anc 1500 vs total 12834; passenger totals 12834 (passenger total includes paxTotalAncillaryAmount 1500: 2036+9298+1500=12834; regraded after a harness check fix) | b7ebcb4d-3314-4291-8562-39014ad96aca |
| EXCHANGE-OFFER-EQ-REPRICE | 80983 | PASS | Reprice flights [MS905 2027-01-14T13:45:00] vs Exchange [MS905 2027-01-14T13:45:00]; totalPayable 1513 vs 1513 | b7ebcb4d-3314-4291-8562-39014ad96aca |
| EXCHANGE-PASSENGERREFID | 77846 | PASS | 1 passengerRefId fields, 0 empty/null | b7ebcb4d-3314-4291-8562-39014ad96aca |
| EXCHANGE-BAGGAGE-REFS | 68545 | PASS | all baggage refs resolve | b7ebcb4d-3314-4291-8562-39014ad96aca |
| CURRENCY-BOOK-EQ-EXCHANGE | 68543 | PASS | Book currencies EGP vs Exchange EGP | b7ebcb4d-3314-4291-8562-39014ad96aca |
| AMOUNTS-2-DECIMALS | 78794 | PASS | all amounts have at most 2 decimals | c1fa2d8a-e6d7-4854-8b7f-77dbd8a30e15 |
| RETRIEVE-AFTER-ONLY-NEW | 69165, 69183, 68777, 75291 | PASS | segments after: MS905 2027-01-14T13:45:00; tickets MS-772453757345(Booked); old segments 0, old tickets still listed 0 | b42bb3cb-f412-4fed-89ce-6ded5ffe157d |
| RETRIEVE-AFTER-VOIDCAPABILITY | 68627 | PASS | Retrieve voidCapability="VoidNotAllowed" | b42bb3cb-f412-4fed-89ce-6ded5ffe157d |
| EXCHANGE-ORIGINALPNR-NONSPLIT | 79713 (TC), 80981 | PASS | non-split Exchange: pnr YENC2K, originalPnr undefined (field absent); expected null for a reissue without a split | b7ebcb4d-3314-4291-8562-39014ad96aca |

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2e101cdc-db6c-4976-9059-5bff05ed8f0d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 86f798e2-0162-467b-b709-0008d991fc84 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 98e1a990-2288-4292-8f5d-d6f8b20c7e61 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 46b3c813-523b-468f-9a5b-02cace1585ca | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | d8bc8f02-0ef7-42a7-800d-ccd6ec640873 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 6ac9dc87-cbd9-4e54-b587-901a618ac99c | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | c1fa2d8a-e6d7-4854-8b7f-77dbd8a30e15 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 4b941134-e716-4e47-b6e7-846b833b71a4 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | b7ebcb4d-3314-4291-8562-39014ad96aca | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | b42bb3cb-f412-4fed-89ce-6ded5ffe157d | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- booked offer: MS905 CAI-DXB 2027-01-07T13:45:00 (11321 EGP)
- PNR YENC2K / gdsPNR -
- Eligibility 200 {"isChangeable":true,"isSplitSupported":false}
- Reshop offers 16; response keys responseId,supplier,journeys,flightSegments,priceClasses,baggageDetails,offers; offer keys isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice
- chosen Reshop offer: MS905 CAI-DXB 2027-01-14T13:45:00 modifyPrice {"totalPayableWithoutPenalty":{"amount":13,"currency":"EGP"},"taxDifference":{"amount":13,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"totalPayable":{"amount":1513,"currency":"EGP"},"taxesAndFees":[],"passengerFareBreakdown":[{"passenge
- Exchange keys: holdExpirationDate,supplier,pnr,gdsPNR,bookingToken,creationDate,ticketingDate,tickets,passengersSelectedAncillaries,passengersSelectedSeats,journeys,flightSegments,priceClasses,baggageDetails,passengersList,contacts,selectedOffer,isBspCommissionApplied,diRemarks,emdTickets
- cleanup YENC2K: void 409 cid 8ddb65d7-efd2-47e8-8df4-53b5a2c9d71f; after: MS-772453757345(Booked) (retrieve 200) => STILL ACTIVE {"Status":409,"TransactionId":"8ddb65d7-efd2-47e8-8df4-53b5a2c9d71f","ErrorCode":"NDC-INT-SUP-A0002","ErrorMessage":"An external technical issue occurred. Please contact the supplier.","Context":[{"Na
