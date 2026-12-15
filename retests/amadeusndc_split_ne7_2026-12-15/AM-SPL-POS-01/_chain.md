# AM-SPL-POS-01 - Split one of two adults to a new PNR

- Run: 2026-12-15T14:06:58.788Z -> 2026-12-15T14:08:33.950Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split; type: Positive
- **Verdict: FAIL**
- Split HTTP 200 -> 9FKPRB
- PNRs: 9FJTRR (voided/cancelled), 9FKPRB (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Split 200 with a new PNR | PASS | HTTP 200 | c971518a-6e67-4066-a65c-d05b7753d2bb |
| 2 | new PNR is a different booking (pnr and gdsPNR) | PASS | parent 9FJTRR/9FKLUD; new 9FKPRB/9FJQ66 | c971518a-6e67-4066-a65c-d05b7753d2bb |
| 3 | new PNR holds exactly the moved passengers | PASS | new ["PAX3"] vs moved ["PAX3"] | d99d3c5a-b019-4206-9241-7193b7d4b15e |
| 4 | parent keeps exactly the other passengers | PASS | parent ["PAX2"] vs expected ["PAX2"] | 47fcc404-9000-411c-ab9b-916dfa82bf19 |
| 5 | every passenger keeps its original ticket number | PASS | original {"PAX2":"3812408222697(Booked)","PAX3":"3812408222698(Booked)"}; new {"PAX3":"3812408222698(Booked)"}; parent {"PAX2":"3812408222697(Booked)"} | d99d3c5a-b019-4206-9241-7193b7d4b15e |
| 6 | same flights on the new PNR and the parent | PASS | original ["SM475 CAI-JED 2027-01-14T06:05"]; new ["SM475 CAI-JED 2027-01-14T06:05"]; parent ["SM475 CAI-JED 2027-01-14T06:05"] | d99d3c5a-b019-4206-9241-7193b7d4b15e |
| 7 | prices partitioned: new + parent = original (total, base, tax, each tax code) | PASS | original 21741.6 = base 8600 + tax 13141.6; new 10870.8 = base 4300 + tax 6570.8; parent 10870.8 = base 4300 + tax 6570.8 | d99d3c5a-b019-4206-9241-7193b7d4b15e |
| 8 | each passenger keeps its fare breakdown (total/base/tax) | PASS | original {"PAX2":"10870.8/4300/6570.8","PAX3":"10870.8/4300/6570.8"}; after {"PAX3":"10870.8/4300/6570.8","PAX2":"10870.8/4300/6570.8"} | d99d3c5a-b019-4206-9241-7193b7d4b15e |
| 9 | new PNR Retrieve: priceDetails and passengerFareBreakdown add up | PASS | 10870.8 = base 4300 + tax 6570.8; 1 passenger entries add up; tax codes 13 | d99d3c5a-b019-4206-9241-7193b7d4b15e |
| 10 | parent Retrieve: priceDetails and passengerFareBreakdown add up | PASS | 10870.8 = base 4300 + tax 6570.8; 1 passenger entries add up; tax codes 13 | 47fcc404-9000-411c-ab9b-916dfa82bf19 |
| 11 | Split response = Retrieve of the new PNR (passengers, tickets, price) | PASS | split 10870.8 = base 4300 + tax 6570.8 tickets {"PAX3":"3812408222698(Booked)"}; retrieve 10870.8 = base 4300 + tax 6570.8 tickets {"PAX3":"3812408222698(Booked)"} | c971518a-6e67-4066-a65c-d05b7753d2bb |
| 12 | contacts copied to the new PNR | PASS | {"2":{"email":"automation@example.com","phone":{"type":"Personal","countryDialingCode":"+20","phoneNumber":"1001234567"},"address":{"line1":"Line 1","line2":"Line 2","city":"Cairo","countryCode":"EG"} | d99d3c5a-b019-4206-9241-7193b7d4b15e |
| 13 | isSplitPnrSupported is true on PNRs the Split endpoint handles | FAIL | original false; new false; parent false | d99d3c5a-b019-4206-9241-7193b7d4b15e |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 7083 | eec4dc45-3b75-4a9d-bc9a-3baf49f943c3 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1193 | 89156abc-eec7-4e3d-a2cb-51c884aa19dc | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 324 | f9648d41-883f-45ff-9ed3-6f81e1f73c13 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18202 | ffde16f4-44ae-4b1a-8888-d629730894c0 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5579 | 1bc0c860-0e62-4de8-a689-490915d51a79 | 05_Retrieve_req_res.json |
| 6 | Split_1of2 | POST api/v2/FlightBooking/Split | 200 | 19867 | c971518a-6e67-4066-a65c-d05b7753d2bb | 06_Split_1of2_req_res.json |
| 7 | Retrieve_Parent | POST api/v2/FlightBooking/Retrieve | 200 | 4453 | 47fcc404-9000-411c-ab9b-916dfa82bf19 | 07_Retrieve_Parent_req_res.json |
| 8 | Retrieve_NewPNR | POST api/v2/FlightBooking/Retrieve | 200 | 4760 | d99d3c5a-b019-4206-9241-7193b7d4b15e | 08_Retrieve_NewPNR_req_res.json |

## Observations

- offer 21741.6 EGP canBeHeld true: SM475 CAI-JED 2027-01-14T06:05:00
- PNR 9FJTRR gdsPNR 9FKLUD; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222697(Booked)","PAX3":"3812408222698(Booked)"}
- Split_1of2: new PNR 9FKPRB gdsPNR 9FJQ66; passengers ["PAX3:ADT"]; tickets {"PAX3":"3812408222698(Booked)"}; price 10870.8 = base 4300 + tax 6570.8; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed
- bookingStatus original Booked; new Booked; parent Booked; voidCapability new FullVoidOnlyAllowed parent FullVoidOnlyAllowed
- cleanup 9FJTRR: Void 200 cid 28d16b05-cc7f-4c27-937b-14381785415a ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup 9FKPRB: Void 200 cid dbe7b29f-872b-4aa3-a21c-2b8e926b776e ; after: Retrieve 409 => VOIDED/CANCELLED
