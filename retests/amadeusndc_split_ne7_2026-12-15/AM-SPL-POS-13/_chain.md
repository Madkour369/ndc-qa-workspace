# AM-SPL-POS-13 - Split one adult out of a nine-adult booking

- Run: 2026-12-15T14:09:08.360Z -> 2026-12-15T14:11:23.970Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split; type: Boundary
- **Verdict: FAIL**
- Split HTTP 200 -> 9FKVKJ
- PNRs: 9FKNPB (voided/cancelled), 9FKVKJ (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Split 200 with a new PNR | PASS | HTTP 200 | 6afae086-8838-482e-83bd-b2d4edacb730 |
| 2 | new PNR is a different booking (pnr and gdsPNR) | PASS | parent 9FKNPB/9FKMMV; new 9FKVKJ/9FLESC | 6afae086-8838-482e-83bd-b2d4edacb730 |
| 3 | new PNR holds exactly the moved passengers | PASS | new ["PAX10"] vs moved ["PAX10"] | 1d1506c1-d275-47c3-85a8-3a3ed6d90c79 |
| 4 | parent keeps exactly the other passengers | PASS | parent ["PAX2","PAX3","PAX4","PAX5","PAX6","PAX7","PAX8","PAX9"] vs expected ["PAX2","PAX3","PAX4","PAX5","PAX6","PAX7","PAX8","PAX9"] | 9022b3e1-5476-45f1-9272-a8135354544e |
| 5 | every passenger keeps its original ticket number | PASS | original {"PAX2":"3812408222706(Booked)","PAX3":"3812408222711(Booked)","PAX4":"3812408222709(Booked)","PAX5":"3812408222714(Booked)","PAX6":"3812408222707(Booked)","PAX7":"3812408222713(Booked)","PAX8":"3812408222708(Booked)","PAX9":"3812408222712(Booked)","PAX10":"3812408222710(Booked)"}; new {"PAX10":"3812408222710(Booked)"}; parent {"PAX2":"3812408222706(Booked)","PAX3":"3812408222711(Booked)","PAX4":"3812408222709(Booked)","PAX5":"3812408222714(Booked)","PAX6":"3812408222707(Booked)","PAX7":"3812408222713(Booked)","PAX8":"3812408222708(Booked)","PAX9":"3812408222712(Booked)"} | 1d1506c1-d275-47c3-85a8-3a3ed6d90c79 |
| 6 | same flights on the new PNR and the parent | PASS | original ["SM477 CAI-JED 2027-01-14T14:00"]; new ["SM477 CAI-JED 2027-01-14T14:00"]; parent ["SM477 CAI-JED 2027-01-14T14:00"] | 1d1506c1-d275-47c3-85a8-3a3ed6d90c79 |
| 7 | prices partitioned: new + parent = original (total, base, tax, each tax code) | PASS | original 97837.2 = base 38700 + tax 59137.2; new 10870.8 = base 4300 + tax 6570.8; parent 86966.4 = base 34400 + tax 52566.4 | 1d1506c1-d275-47c3-85a8-3a3ed6d90c79 |
| 8 | each passenger keeps its fare breakdown (total/base/tax) | PASS | original {"PAX2":"10870.8/4300/6570.8","PAX3":"10870.8/4300/6570.8","PAX4":"10870.8/4300/6570.8","PAX5":"10870.8/4300/6570.8","PAX6":"10870.8/4300/6570.8","PAX7":"10870.8/4300/6570.8","PAX8":"10870.8/4300/6570.8","PAX9":"10870.8/4300/6570.8","PAX10":"10870.8/4300/6570.8"}; after {"PAX10":"10870.8/4300/6570.8","PAX2":"10870.8/4300/6570.8","PAX3":"10870.8/4300/6570.8","PAX4":"10870.8/4300/6570.8","PAX5":"10870.8/4300/6570.8","PAX6":"10870.8/4300/6570.8","PAX7":"10870.8/4300/6570.8","PAX8":"10870.8/4300/6570.8","PAX9":"10870.8/4300/6570.8"} | 1d1506c1-d275-47c3-85a8-3a3ed6d90c79 |
| 9 | new PNR Retrieve: priceDetails and passengerFareBreakdown add up | PASS | 10870.8 = base 4300 + tax 6570.8; 1 passenger entries add up; tax codes 13 | 1d1506c1-d275-47c3-85a8-3a3ed6d90c79 |
| 10 | parent Retrieve: priceDetails and passengerFareBreakdown add up | PASS | 86966.4 = base 34400 + tax 52566.4; 8 passenger entries add up; tax codes 13 | 9022b3e1-5476-45f1-9272-a8135354544e |
| 11 | Split response = Retrieve of the new PNR (passengers, tickets, price) | PASS | split 10870.8 = base 4300 + tax 6570.8 tickets {"PAX10":"3812408222710(Booked)"}; retrieve 10870.8 = base 4300 + tax 6570.8 tickets {"PAX10":"3812408222710(Booked)"} | 6afae086-8838-482e-83bd-b2d4edacb730 |
| 12 | contacts copied to the new PNR | PASS | {"9":{"email":"automation@example.com","phone":{"type":"Personal","countryDialingCode":"+20","phoneNumber":"1001234567"},"address":{"line1":"Line 1","line2":"Line 2","city":"Cairo","countryCode":"EG"} | 1d1506c1-d275-47c3-85a8-3a3ed6d90c79 |
| 13 | isSplitPnrSupported is true on PNRs the Split endpoint handles | FAIL | original false; new false; parent false | 1d1506c1-d275-47c3-85a8-3a3ed6d90c79 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3171 | de65612c-d7b1-4f9b-ba72-69d503b95bdd | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 955 | a7d13c3a-2a32-4ae2-9876-ff48fc6dfc4a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 259 | d6298885-4557-4a30-89ef-844bf52113e4 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 23880 | 594c40cc-54e2-4a1f-8292-3e00c9ea7661 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10623 | db88bf08-13af-4bec-9508-4eab343f56f6 | 05_Retrieve_req_res.json |
| 6 | Split_1of9 | POST api/v2/FlightBooking/Split | 200 | 23372 | 6afae086-8838-482e-83bd-b2d4edacb730 | 06_Split_1of9_req_res.json |
| 7 | Retrieve_Parent | POST api/v2/FlightBooking/Retrieve | 200 | 7457 | 9022b3e1-5476-45f1-9272-a8135354544e | 07_Retrieve_Parent_req_res.json |
| 8 | Retrieve_NewPNR | POST api/v2/FlightBooking/Retrieve | 200 | 4874 | 1d1506c1-d275-47c3-85a8-3a3ed6d90c79 | 08_Retrieve_NewPNR_req_res.json |

## Observations

- offer 97837.2 EGP canBeHeld true: SM477 CAI-JED 2027-01-14T14:00:00
- PNR 9FKNPB gdsPNR 9FKMMV; passengers ["PAX2:ADT","PAX3:ADT","PAX4:ADT","PAX5:ADT","PAX6:ADT","PAX7:ADT","PAX8:ADT","PAX9:ADT","PAX10:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222706(Booked)","PAX3":"3812408222711(Booked)","PAX4":"3812408222709(Booked)","PAX5":"3812408222714(Booked)","PAX6":"3812408222707(Booked)","PAX7":"3812408222713(Booked)","PAX8":"3812408222708(Booked)","PAX9":"3812408222712(Booked)","PAX10":"3812408222710(Booked)"}
- Split_1of9: new PNR 9FKVKJ gdsPNR 9FLESC; passengers ["PAX10:ADT"]; tickets {"PAX10":"3812408222710(Booked)"}; price 10870.8 = base 4300 + tax 6570.8; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed
- bookingStatus original Booked; new Booked; parent Booked; voidCapability new FullVoidOnlyAllowed parent FullVoidOnlyAllowed
- cleanup 9FKNPB: Void 200 cid 877680a6-0fdf-4880-a284-84a54d807d11 ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup 9FKVKJ: Void 200 cid e299fc65-2c1d-49c0-b410-e42ce05c3e0a ; after: Retrieve 409 => VOIDED/CANCELLED
