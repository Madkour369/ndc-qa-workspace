# AmadeusNDC / AUDIT - Response-contract audit of a full 1-ADT reissue chain

- Run 2026-12-08 on https://ndc-integration-stg-ne-7.azurewebsites.net/ (supplier AmadeusNDC, selector EGY)
- **Verdict: FAIL**
- PNRs: 8AI637

## Checks

| Check | Source bug(s) | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| RETRIEVE-TICKETINGDATE | 77848 | PASS | Retrieve before reissue ticketingDate="2026-12-08T00:00:00" | 87fcbcd9-1bc7-4f81-b97b-db0c88f4a475 |
| RESHOP-ROUTE-DATE | 69213, 68865 | PASS | 0/36 offers not CAI-JED on 2027-01-14 | 89f9d346-538f-40f1-9896-6e0388f1604b |
| RESHOP-RULES | 69240, 69132, 68772 | FAIL | rulesAndPenalties present (4); exchange/change rule NOT found: [] | 89f9d346-538f-40f1-9896-6e0388f1604b |
| RESHOP-BAGGAGE | 68773 | FAIL | 63 baggageDetailsRefId: 0 null, 63 not in baggageDetails; baggageDetails={} | 89f9d346-538f-40f1-9896-6e0388f1604b |
| RESHOP-ISREPRICEREQUIRED | 68774 | PASS | isRepriceRequired values: [true] | 89f9d346-538f-40f1-9896-6e0388f1604b |
| RESHOP-PENALTY-PER-FAMILY | 78793, 78480 | PASS | penalties per fare family: PROMOEU=2159; SPECIALEU=2159; PROMOEU+PROMOEU=2159; ECO FLEXEU+PROMOEU=2159; ECONOMYEU=2159; ECO FLEXEU+SPECIALEU=2159; SPECIALEU+SPECIALEU=2159; ECO FLEXEU+ECONOMYEU=2159; ECONOMYEU+ECONOMYEU=2159 | 89f9d346-538f-40f1-9896-6e0388f1604b |
| RESHOP-MODIFYPRICE-ADDS-UP | 68628, 78792 | FAIL | 36/36 offers where base+tax != totalPayableWithoutPenalty or +penalty != totalPayable: {"totalPayableWithoutPenalty":{"amount":-2031.2,"currency":"EGP"},"taxDifference":{"amount":0,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":2159,"currency":"EGP"},"totalPayable":{"amount":127.8,"currency":"EGP"} | 89f9d346-538f-40f1-9896-6e0388f1604b |
| REPRICE-TOTAL-EQ-RESHOP | 73927 | PASS | Reshop offer total 10859.8 vs Reprice total 10859.8 | 0df77c0f-407b-4ac8-bf6d-d6f61f8ba4a8 |
| REPRICE-MODIFYPRICE-EQ-RESHOP | 73929 | PASS | all modifyPrice amounts equal | 0df77c0f-407b-4ac8-bf6d-d6f61f8ba4a8 |
| EXCHANGE-VOIDCAPABILITY | 68540, 75240 | FAIL | voidCapability MISSING from the Exchange response | 7def56f4-7362-42e2-b250-6992c9f8b4f4 |
| EXCHANGE-DATES | 68542, 68784 | PASS | creationDate="2026-12-08T16:09:19.3639887Z" ticketingDate="2026-12-08T00:00:00" | 7def56f4-7362-42e2-b250-6992c9f8b4f4 |
| EXCHANGE-PRICE-RECONCILES | 69242, 69173, 79402, 73931 | FAIL | base 4300 + tax 6687.6 + anc 2159 vs total 2286.8; passenger totals 2286.8 | 7def56f4-7362-42e2-b250-6992c9f8b4f4 |
| EXCHANGE-OFFER-EQ-REPRICE | 80983 | PASS | Reprice flights [SM475 2027-01-14T06:05:00] vs Exchange [SM475 2027-01-14T06:05:00]; totalPayable 127.8 vs 127.8 | 7def56f4-7362-42e2-b250-6992c9f8b4f4 |
| EXCHANGE-PASSENGERREFID | 77846 | PASS | 1 passengerRefId fields, 0 empty/null | 7def56f4-7362-42e2-b250-6992c9f8b4f4 |
| EXCHANGE-BAGGAGE-REFS | 68545 | PASS | all baggage refs resolve | 7def56f4-7362-42e2-b250-6992c9f8b4f4 |
| CURRENCY-BOOK-EQ-EXCHANGE | 68543 | PASS | Book currencies EGP vs Exchange EGP | 7def56f4-7362-42e2-b250-6992c9f8b4f4 |
| AMOUNTS-2-DECIMALS | 78794 | PASS | all amounts have at most 2 decimals | 89f9d346-538f-40f1-9896-6e0388f1604b |
| RETRIEVE-AFTER-ONLY-NEW | 69165, 69183, 68777, 75291 | FAIL | segments after: SM475 2027-01-14T06:05:00; tickets SM-3812408222400(Booked); old segments 0, old tickets still listed 1 | c103deda-990f-4702-8e25-b3d128ccb36c |
| RETRIEVE-AFTER-VOIDCAPABILITY | 68627 | N/A | Retrieve voidCapability="None" (regraded: Void of this reissued PNR is refused with 409, so None is consistent; not counted as a bug) | c103deda-990f-4702-8e25-b3d128ccb36c |
| EXCHANGE-ORIGINALPNR-NONSPLIT | 79713 (TC), 80981 | FAIL | non-split Exchange: pnr 8AI637, originalPnr "8AI637"; expected null for a reissue without a split | 7def56f4-7362-42e2-b250-6992c9f8b4f4 |

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 71993827-e274-4a84-8aba-1b724ae73e62 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 54bd1842-fb52-4e75-a394-bbd4952011e7 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 649d98f7-7fcb-4847-a331-8a9f413e2df9 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | a968d7cc-b05a-4f72-991a-04e1d23b4212 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 87fcbcd9-1bc7-4f81-b97b-db0c88f4a475 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 6cb59acc-5b0e-434f-b6e9-5b5a6baf9659 | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 89f9d346-538f-40f1-9896-6e0388f1604b | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 0df77c0f-407b-4ac8-bf6d-d6f61f8ba4a8 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 7def56f4-7362-42e2-b250-6992c9f8b4f4 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | c103deda-990f-4702-8e25-b3d128ccb36c | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- booked offer: SM475 CAI-JED 2027-01-07T06:05:00 (10859.8 EGP)
- PNR 8AI637 / gdsPNR 8AIEMT
- Eligibility 200 {"isChangeable":true,"isSplitSupported":false}
- Reshop offers 36; response keys responseId,supplier,journeys,flightSegments,priceClasses,baggageDetails,offers; offer keys isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice
- chosen Reshop offer: SM475 CAI-JED 2027-01-14T06:05:00 modifyPrice {"totalPayableWithoutPenalty":{"amount":-2031.2,"currency":"EGP"},"taxDifference":{"amount":0,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":2159,"currency":"EGP"},"totalPayable":{"amount":127.8,"currency":"EGP"},"taxesAndFees":[],"passengerFareBreakdown":[{"pas
- Exchange keys: holdExpirationDate,supplier,pnr,gdsPNR,originalPnr,bookingToken,creationDate,ticketingDate,tickets,passengersSelectedAncillaries,passengersSelectedSeats,journeys,flightSegments,priceClasses,baggageDetails,passengersList,contacts,selectedOffer,isBspCommissionApplied,diRemarks,emdTickets
- cleanup 8AI637: void 409 cid 3905edd7-0352-41a5-a0b5-95b15c3073b0; after: SM-3812408222400(Booked) (retrieve 200) => STILL ACTIVE {"Status":409,"TransactionId":"3905edd7-0352-41a5-a0b5-95b15c3073b0","ErrorCode":"NDC-INT-UNC-Z9999","ErrorMessage":"NDC-INT-UNC-Z9999","Context":[{"Name":"48009","Value":"UNABLE TO PROCESS RESHOP - E
