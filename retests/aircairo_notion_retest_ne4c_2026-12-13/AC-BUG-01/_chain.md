# AC-BUG-01 - Every Exchange returns 409 NDC-INT-BYP-A0005 "The offer has been expired" seconds after a 200 Reprice

- Retest date: 2026-12-13, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: PASS**
- Exchange HTTP 200 (cid 2b9aa09e-5a7b-4712-bf43-db89ed89df5a) right after the Reprice response; new ticket SM-3812408224308 and penalty EMD 3814550770034 issued; segment moved to 2027-01-19 (SM471).
- PNRs: 94IZO6 (STILL ACTIVE)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2f37d812-3fe9-4398-aad8-11622a788259 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 201ae313-c79d-42f7-8022-9900b32be833 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 03757c78-d6c5-44af-babe-2a62cbf5bf69 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 0cf3c7e2-597b-47d5-b949-cdb7e93d5f76 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | bd370f7e-ce19-41d5-a695-901842b2cdfc | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 717643d9-6cc4-43a8-8e29-1cdbbaea8fb7 | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | d614bed0-c7d0-409f-a5e7-749b0ee084de | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 6f12de87-56a1-42fc-8a1c-841c34ba1166 | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 2b9aa09e-5a7b-4712-bf43-db89ed89df5a | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | c5a7593e-0012-42c1-9a75-0c66093b8603 | 10_Retrieve_AfterExchange_req_res.json |

## Observations

- booked offer 8882.8 EGP ECONOMY S PROMO: SM479 CAI-JED 2027-01-12T22:40:00
- PNR 94IZO6 / gdsPNR 
- cleanup 94IZO6: Void 409 cid 81b0397e-2eb3-4b08-80e4-82bdc6a60abd; tickets after: SM-3812408224307(Booked); STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
- Exchange response: new ticket SM-3812408224308 (Booked) and penalty EMD 3814550770034 connected to it; modifyPrice taxDifference 119.8, baseDifference 0, penalty 2011, totalPayable 2130.8 EGP.
- Not part of AC-BUG-01 (new observation): Retrieve after Exchange (cid c5a7593e-0012-42c1-9a75-0c66093b8603) still lists the OLD ticket 3812408224307 while the EMD is connected to the new ticket 3812408224308, and selectedOffer.priceDetails.totalAmount is 119.8 EGP (only the exchange tax) instead of the new fare (before: 8882.8). Same pattern as EgyptAir BUG-01 / BUG-05.
- Cleanup: Void after Exchange returned 409 NDC-INT-UNC-Z9999 "Unknown: Error description not available" (cid 81b0397e-2eb3-4b08-80e4-82bdc6a60abd); PNR 94IZO6 stays active.
