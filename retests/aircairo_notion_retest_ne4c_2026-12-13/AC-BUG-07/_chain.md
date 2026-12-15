# AC-BUG-07 - Booking with a seat or paid baggage/meal fails: 409 "UNABLE TO CREATE PAYMENT SOLUTION - REFER TO DISPATCH REPORT"

- Retest date: 2026-12-13, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: PASS**
- seat: Book 200 PNR 94IXJQ (cid 35fdeb16-365d-4e7d-b669-e2aa6d9ed303); baggage/meal: Book 200 PNR 94J643 (cid 750fe55f-f514-40b8-adcc-cb2b5a9a906f)
- PNRs: 94IXJQ (voided), 94J643 (voided)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Seat_Search | POST api/v2/FlightSearch/Search | 200 | bdd2e788-7e50-4503-a86c-6e8a24a8fc61 | 01_Seat_Search_req_res.json |
| 2 | Seat_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | ecd61173-9aca-4b3b-83e2-3dd8ddbe9ec4 | 02_Seat_FareConfirm_req_res.json |
| 3 | Seat_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | ab5c979b-b6d7-4f8f-b155-4edc2ab109ad | 03_Seat_AddPassengerDetails_req_res.json |
| 4 | Seat_SeatMap | POST api/v2/SeatMap/Seat | 200 | a8791543-d955-41c2-b196-3f9988c60159 | 04_Seat_SeatMap_req_res.json |
| 5 | Seat_Book | POST api/v2/FlightBooking/Book | 200 | 35fdeb16-365d-4e7d-b669-e2aa6d9ed303 | 05_Seat_Book_req_res.json |
| 6 | Seat_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | faaefe92-8552-49fb-a0e3-9ad408f56da7 | 06_Seat_Retrieve_req_res.json |
| 7 | Ancillary_Search | POST api/v2/FlightSearch/Search | 200 | 0ed70367-9df4-44fc-9484-b5962d8c142c | 07_Ancillary_Search_req_res.json |
| 8 | Ancillary_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 97bf4f8f-f3a8-4156-902c-45c634ed67a3 | 08_Ancillary_FareConfirm_req_res.json |
| 9 | Ancillary_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | d97a175d-df8b-4aaa-b0c3-8b8d5bf40dd4 | 09_Ancillary_AddPassengerDetails_req_res.json |
| 10 | Ancillary_GetAncillary | POST api/v2/Ancillary/GetAncillary | 200 | e03f569e-c5d5-4c28-9e8a-bfcfd718ae3e | 10_Ancillary_GetAncillary_req_res.json |
| 11 | Ancillary_Book | POST api/v2/FlightBooking/Book | 200 | 750fe55f-f514-40b8-adcc-cb2b5a9a906f | 11_Ancillary_Book_req_res.json |
| 12 | Ancillary_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 4966454d-fa2d-4185-a032-e8e5ce8064e5 | 12_Ancillary_Retrieve_req_res.json |

## Observations

- Seat_booked offer 8882.8 EGP ECONOMY S PROMO: SM479 CAI-JED 2027-01-12T22:40:00
- Seat_seat chosen: 1A (AvailablePaid)
- Seat_PNR 94IXJQ / gdsPNR 
- Ancillary_booked offer 8882.8 EGP ECONOMY S PROMO: SM479 CAI-JED 2027-01-12T22:40:00
- Ancillary_ancillaries chosen: Baggage:XBAG 101 EGP, Meal:HNML 604 EGP
- Ancillary_PNR 94J643 / gdsPNR 
- cleanup 94IXJQ: Void 200 cid 7c4ce00b-6014-44d2-aa5f-4cd92e93a073; tickets after: none; VOIDED
- cleanup 94J643: Void 200 cid 719bc9bd-9406-41a0-9b68-67ee82ede142; tickets after: none; VOIDED
