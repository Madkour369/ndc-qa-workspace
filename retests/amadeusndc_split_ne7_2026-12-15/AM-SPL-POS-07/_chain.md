# AM-SPL-POS-07 - Split of a mixed 2 ADT + 1 CHD + 1 INF booking: prices, taxes and tax codes are partitioned exactly; the infant link stays on the parent

- Run: 2026-12-15T14:18:50.257Z -> 2026-12-15T14:20:34.534Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split pricing; type: Positive
- **Verdict: FAIL**
- Split HTTP 200 -> 9FLMGI
- PNRs: 9FKY8G (voided/cancelled), 9FLMGI (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Split 200 with a new PNR | PASS | HTTP 200 | dc88f194-8a19-4a72-8c2c-17389e853351 |
| 2 | new PNR is a different booking (pnr and gdsPNR) | PASS | parent 9FKY8G/9FKZWR; new 9FLMGI/9FM5RI | dc88f194-8a19-4a72-8c2c-17389e853351 |
| 3 | new PNR holds exactly the moved passengers | PASS | new ["PAX4"] vs moved ["PAX4"] | 9b9908ba-06a5-43d4-9e1c-3771e56e1da6 |
| 4 | parent keeps exactly the other passengers | PASS | parent ["PAX2","PAX3","PAX5"] vs expected ["PAX2","PAX3","PAX5"] | 24df5777-a903-4ba0-9575-e3d5092e44c4 |
| 5 | every passenger keeps its original ticket number | PASS | original {"PAX2":"3812408222769(Booked)","PAX3":"3812408222768(Booked)","PAX4":"3812408222770(Booked)","PAX5":"3812408222771(Booked)"}; new {"PAX4":"3812408222770(Booked)"}; parent {"PAX2":"3812408222769(Booked)","PAX3":"3812408222768(Booked)","PAX5":"3812408222771(Booked)"} | 9b9908ba-06a5-43d4-9e1c-3771e56e1da6 |
| 6 | same flights on the new PNR and the parent | PASS | original ["SM471 CAI-JED 2027-01-26T01:25"]; new ["SM471 CAI-JED 2027-01-26T01:25"]; parent ["SM471 CAI-JED 2027-01-26T01:25"] | 9b9908ba-06a5-43d4-9e1c-3771e56e1da6 |
| 7 | prices partitioned: new + parent = original (total, base, tax, each tax code) | PASS | original 46879.2 = base 22230 + tax 24649.2; new 14370.8 = base 7800 + tax 6570.8; parent 32508.4 = base 14430 + tax 18078.4 | 9b9908ba-06a5-43d4-9e1c-3771e56e1da6 |
| 8 | each passenger keeps its fare breakdown (total/base/tax) | PASS | original {"PAX3":"5716.8/780/4936.8","PAX2":"14370.8/7800/6570.8","PAX4":"14370.8/7800/6570.8","PAX5":"12420.8/5850/6570.8"}; after {"PAX4":"14370.8/7800/6570.8","PAX3":"5716.8/780/4936.8","PAX2":"14370.8/7800/6570.8","PAX5":"12420.8/5850/6570.8"} | 9b9908ba-06a5-43d4-9e1c-3771e56e1da6 |
| 9 | new PNR Retrieve: priceDetails and passengerFareBreakdown add up | PASS | 14370.8 = base 7800 + tax 6570.8; 1 passenger entries add up; tax codes 13 | 9b9908ba-06a5-43d4-9e1c-3771e56e1da6 |
| 10 | parent Retrieve: priceDetails and passengerFareBreakdown add up | PASS | 32508.4 = base 14430 + tax 18078.4; 3 passenger entries add up; tax codes 13 | 24df5777-a903-4ba0-9575-e3d5092e44c4 |
| 11 | every infant stays linked (parentPaxRefId) to an adult on its PNR | PASS | infants [{"id":"PAX3","parent":"PAX2","ok":true}] | 24df5777-a903-4ba0-9575-e3d5092e44c4 |
| 12 | Split response = Retrieve of the new PNR (passengers, tickets, price) | PASS | split 14370.8 = base 7800 + tax 6570.8 tickets {"PAX4":"3812408222770(Booked)"}; retrieve 14370.8 = base 7800 + tax 6570.8 tickets {"PAX4":"3812408222770(Booked)"} | dc88f194-8a19-4a72-8c2c-17389e853351 |
| 13 | contacts copied to the new PNR | PASS | {"2":{"email":"automation@example.com","phone":{"type":"Personal","countryDialingCode":"+20","phoneNumber":"1001234567"},"address":{"line1":"Line 1","line2":"Line 2","city":"Cairo","countryCode":"EG"} | 9b9908ba-06a5-43d4-9e1c-3771e56e1da6 |
| 14 | isSplitPnrSupported is true on PNRs the Split endpoint handles | FAIL | original false; new false; parent false | 9b9908ba-06a5-43d4-9e1c-3771e56e1da6 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3828 | d535f108-c5e4-437b-ae9f-d7e8d918ec2e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 904 | c0e524ff-fb26-46c2-976b-d2408220c43b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 142 | 4ae6208d-e321-4073-b3b2-f0ba7ac9a03d | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 21068 | 2b58cc3e-8fef-42ff-bfef-6e2132e84b2d | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7393 | 6b14ae1b-d3b3-4d16-8ba0-2d83d25990e6 | 05_Retrieve_req_res.json |
| 6 | Split_FreeAdult_Mixed | POST api/v2/FlightBooking/Split | 200 | 19790 | dc88f194-8a19-4a72-8c2c-17389e853351 | 06_Split_FreeAdult_Mixed_req_res.json |
| 7 | Retrieve_Parent | POST api/v2/FlightBooking/Retrieve | 200 | 5404 | 24df5777-a903-4ba0-9575-e3d5092e44c4 | 07_Retrieve_Parent_req_res.json |
| 8 | Retrieve_NewPNR | POST api/v2/FlightBooking/Retrieve | 200 | 4181 | 9b9908ba-06a5-43d4-9e1c-3771e56e1da6 | 08_Retrieve_NewPNR_req_res.json |

## Observations

- offer 46879.2 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
- PNR 9FKY8G gdsPNR 9FKZWR; passengers ["PAX3:INF>PAX2","PAX2:ADT","PAX4:ADT","PAX5:CHD"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222769(Booked)","PAX3":"3812408222768(Booked)","PAX4":"3812408222770(Booked)","PAX5":"3812408222771(Booked)"}
- Split_FreeAdult_Mixed: new PNR 9FLMGI gdsPNR 9FM5RI; passengers ["PAX4:ADT"]; tickets {"PAX4":"3812408222770(Booked)"}; price 14370.8 = base 7800 + tax 6570.8; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed
- bookingStatus original Booked; new Booked; parent Booked; voidCapability new FullVoidOnlyAllowed parent FullVoidOnlyAllowed
- cleanup 9FKY8G: Void 200 cid 78c8d564-047c-4a43-bab0-745bf3128b24 ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup 9FLMGI: Void 200 cid efecf40e-9a27-416c-8f61-03021644fee2 ; after: Retrieve 409 => VOIDED/CANCELLED
