# AM-SPL-POS-02 - Split one of three adults

- Run: 2026-12-15T14:15:18.984Z -> 2026-12-15T14:17:08.377Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split; type: Positive
- **Verdict: FAIL**
- Split HTTP 200 -> 9FMA9W
- PNRs: 9FMBBC (voided/cancelled), 9FMA9W (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Split 200 with a new PNR | PASS | HTTP 200 | 522329f4-936f-4d11-aa51-7b900e4545e9 |
| 2 | new PNR is a different booking (pnr and gdsPNR) | PASS | parent 9FMBBC/9FLVRT; new 9FMA9W/9FL5L9 | 522329f4-936f-4d11-aa51-7b900e4545e9 |
| 3 | new PNR holds exactly the moved passengers | PASS | new ["PAX4"] vs moved ["PAX4"] | 645c91f4-cac5-4823-bc81-979a3c757f2a |
| 4 | parent keeps exactly the other passengers | PASS | parent ["PAX2","PAX3"] vs expected ["PAX2","PAX3"] | 38ca7baa-697e-42ac-8d26-313664030fdc |
| 5 | every passenger keeps its original ticket number | PASS | original {"PAX2":"3812408222753(Booked)","PAX3":"3812408222755(Booked)","PAX4":"3812408222754(Booked)"}; new {"PAX4":"3812408222754(Booked)"}; parent {"PAX2":"3812408222753(Booked)","PAX3":"3812408222755(Booked)"} | 645c91f4-cac5-4823-bc81-979a3c757f2a |
| 6 | same flights on the new PNR and the parent | PASS | original ["SM471 CAI-JED 2027-01-26T01:25"]; new ["SM471 CAI-JED 2027-01-26T01:25"]; parent ["SM471 CAI-JED 2027-01-26T01:25"] | 645c91f4-cac5-4823-bc81-979a3c757f2a |
| 7 | prices partitioned: new + parent = original (total, base, tax, each tax code) | PASS | original 43112.4 = base 23400 + tax 19712.4; new 14370.8 = base 7800 + tax 6570.8; parent 28741.6 = base 15600 + tax 13141.6 | 645c91f4-cac5-4823-bc81-979a3c757f2a |
| 8 | each passenger keeps its fare breakdown (total/base/tax) | PASS | original {"PAX2":"14370.8/7800/6570.8","PAX3":"14370.8/7800/6570.8","PAX4":"14370.8/7800/6570.8"}; after {"PAX4":"14370.8/7800/6570.8","PAX2":"14370.8/7800/6570.8","PAX3":"14370.8/7800/6570.8"} | 645c91f4-cac5-4823-bc81-979a3c757f2a |
| 9 | new PNR Retrieve: priceDetails and passengerFareBreakdown add up | PASS | 14370.8 = base 7800 + tax 6570.8; 1 passenger entries add up; tax codes 13 | 645c91f4-cac5-4823-bc81-979a3c757f2a |
| 10 | parent Retrieve: priceDetails and passengerFareBreakdown add up | PASS | 28741.6 = base 15600 + tax 13141.6; 2 passenger entries add up; tax codes 13 | 38ca7baa-697e-42ac-8d26-313664030fdc |
| 11 | Split response = Retrieve of the new PNR (passengers, tickets, price) | PASS | split 14370.8 = base 7800 + tax 6570.8 tickets {"PAX4":"3812408222754(Booked)"}; retrieve 14370.8 = base 7800 + tax 6570.8 tickets {"PAX4":"3812408222754(Booked)"} | 522329f4-936f-4d11-aa51-7b900e4545e9 |
| 12 | contacts copied to the new PNR | PASS | {"3":{"email":"automation@example.com","phone":{"type":"Personal","countryDialingCode":"+20","phoneNumber":"1001234567"},"address":{"line1":"Line 1","line2":"Line 2","city":"Cairo","countryCode":"EG"} | 645c91f4-cac5-4823-bc81-979a3c757f2a |
| 13 | isSplitPnrSupported is true on PNRs the Split endpoint handles | FAIL | original false; new false; parent false | 645c91f4-cac5-4823-bc81-979a3c757f2a |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 11581 | 7b0c5c7d-7b4e-41db-beba-97ea2caf2a14 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1164 | 16f39d25-4695-4af7-b6e4-f46cc35a306b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 175 | 499064f1-f483-439e-accb-2c2b939f025d | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 21532 | 5fc1f58c-4fb2-4c56-9045-590fac0a61ff | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6977 | 0c7996f6-6347-4f04-a2c9-b4fc26ca0f28 | 05_Retrieve_req_res.json |
| 6 | Split_1of3 | POST api/v2/FlightBooking/Split | 200 | 20966 | 522329f4-936f-4d11-aa51-7b900e4545e9 | 06_Split_1of3_req_res.json |
| 7 | Retrieve_Parent | POST api/v2/FlightBooking/Retrieve | 200 | 5727 | 38ca7baa-697e-42ac-8d26-313664030fdc | 07_Retrieve_Parent_req_res.json |
| 8 | Retrieve_NewPNR | POST api/v2/FlightBooking/Retrieve | 200 | 4816 | 645c91f4-cac5-4823-bc81-979a3c757f2a | 08_Retrieve_NewPNR_req_res.json |

## Observations

- offer 43112.4 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
- PNR 9FMBBC gdsPNR 9FLVRT; passengers ["PAX2:ADT","PAX3:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222753(Booked)","PAX3":"3812408222755(Booked)","PAX4":"3812408222754(Booked)"}
- Split_1of3: new PNR 9FMA9W gdsPNR 9FL5L9; passengers ["PAX4:ADT"]; tickets {"PAX4":"3812408222754(Booked)"}; price 14370.8 = base 7800 + tax 6570.8; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed
- bookingStatus original Booked; new Booked; parent Booked; voidCapability new FullVoidOnlyAllowed parent FullVoidOnlyAllowed
- cleanup 9FMBBC: Void 200 cid cd593399-c7ca-43dd-978f-3d7d4b84e402 ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup 9FMA9W: Void 200 cid b5577e7d-430f-4f3e-9d36-b9081edda8bf ; after: Retrieve 409 => VOIDED/CANCELLED
