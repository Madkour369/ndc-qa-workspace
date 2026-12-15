# AM-RI-11 - Penalty matches the fare rules of the booked fare

- Run: 2026-12-15T14:46:41.914Z -> 2026-12-15T14:47:27.804Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue penalty rules; type: Positive
- **Verdict: PASS**
- penalty [1622]; rule ["CHANGE - 30 USD"]
- PNRs: 9FPD27 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | booked fare has a change rule | PASS | ["CHANGE - 30 USD"] | 88c4ed18-8744-440c-a754-efbb5de91669 |
| 2 | one penalty for every offer (penalty depends on the booked fare, not on the new offer) | PASS | penalties [1622] | 7c90b9b5-e535-4558-a150-77bb2168dfb2 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1821 | efea8f30-d508-4bee-885b-eca3cf05fa5c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 823 | d7e3ad95-f5ca-4922-8317-131eb4bc3195 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 139 | e1f4e891-2c80-44a6-a470-6b0536704e51 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 17061 | 1ed786d7-2532-4953-b583-7ced5384cd1f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 4984 | 88c4ed18-8744-440c-a754-efbb5de91669 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 5006 | 7c90b9b5-e535-4558-a150-77bb2168dfb2 | 06_Reshop_req_res.json |

## Observations

- offer 15070.8 EGP canBeHeld true: SM471 CAI-JED 2027-02-09T01:25:00
- PNR 9FPD27 gdsPNR 9FQIHE; passengers ["PAX2:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222866(Booked)"}
- booked fare rules: ["Carry on baggage - 1 HANDBAG 7Kg","CHECKED BAGGAGE - 1 PC","CANCEL AFTER DEPARTURE - 40 USD","CANCEL BEFORE DEPARTURE - 40 USD","CHANGE - 30 USD","NO SHOW - 55 USD","SEAT SELECTION - FEES APPLY","CAI SM JED156.00NUC156.00END ROE54.486","FEES FOR CHNG//NO SHOW BAGGAGE ALLOWNCE 30KG ON ONE BAG ANY EXTRA KILO WILL BE CHARGABLE INTERNATIONAL FLIGHTS WILL BE FROM"]
- Reshop penalties [1622] EGP; Reshop change rules ["CHANGE - 30 USD","CHANGE - 20 USD","CHANGE - Permitted"]
- change fee rule 30 USD vs penalty 1622 EGP -> implied 54.07 EGP per USD
- cleanup 9FPD27: Void 200 cid b4eedc22-403e-4bd5-baf3-0bc867ee97b9 ; after: Retrieve 409 => VOIDED/CANCELLED
