# AM-SPL-POS-05 - An adult and its infant listed explicitly are split together

- Run: 2026-12-15T14:17:08.383Z -> 2026-12-15T14:18:50.255Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split; type: Positive
- **Verdict: FAIL**
- Split HTTP 200 -> 9FM2HK
- PNRs: 9FMD6U (voided/cancelled), 9FM2HK (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Split 200 with a new PNR | PASS | HTTP 200 | 0703c3b1-82ab-47cc-b8de-4139458dcf5e |
| 2 | new PNR is a different booking (pnr and gdsPNR) | PASS | parent 9FMD6U/9FLRW3; new 9FM2HK/9FM6UK | 0703c3b1-82ab-47cc-b8de-4139458dcf5e |
| 3 | new PNR holds exactly the moved passengers | PASS | new ["PAX2","PAX3"] vs moved ["PAX2","PAX3"] | 2ff3e2ac-60b4-47fa-a947-1bb1c34e0534 |
| 4 | parent keeps exactly the other passengers | PASS | parent ["PAX4"] vs expected ["PAX4"] | 64da176d-c2a1-41bc-910c-b029b727501e |
| 5 | every passenger keeps its original ticket number | PASS | original {"PAX2":"3812408222763(Booked)","PAX3":"3812408222762(Booked)","PAX4":"3812408222764(Booked)"}; new {"PAX2":"3812408222763(Booked)","PAX3":"3812408222762(Booked)"}; parent {"PAX4":"3812408222764(Booked)"} | 2ff3e2ac-60b4-47fa-a947-1bb1c34e0534 |
| 6 | same flights on the new PNR and the parent | PASS | original ["SM471 CAI-JED 2027-01-26T01:25"]; new ["SM471 CAI-JED 2027-01-26T01:25"]; parent ["SM471 CAI-JED 2027-01-26T01:25"] | 2ff3e2ac-60b4-47fa-a947-1bb1c34e0534 |
| 7 | prices partitioned: new + parent = original (total, base, tax, each tax code) | PASS | original 34458.4 = base 16380 + tax 18078.4; new 20087.6 = base 8580 + tax 11507.6; parent 14370.8 = base 7800 + tax 6570.8 | 2ff3e2ac-60b4-47fa-a947-1bb1c34e0534 |
| 8 | each passenger keeps its fare breakdown (total/base/tax) | PASS | original {"PAX3":"5716.8/780/4936.8","PAX2":"14370.8/7800/6570.8","PAX4":"14370.8/7800/6570.8"}; after {"PAX3":"5716.8/780/4936.8","PAX2":"14370.8/7800/6570.8","PAX4":"14370.8/7800/6570.8"} | 2ff3e2ac-60b4-47fa-a947-1bb1c34e0534 |
| 9 | new PNR Retrieve: priceDetails and passengerFareBreakdown add up | PASS | 20087.6 = base 8580 + tax 11507.6; 2 passenger entries add up; tax codes 13 | 2ff3e2ac-60b4-47fa-a947-1bb1c34e0534 |
| 10 | parent Retrieve: priceDetails and passengerFareBreakdown add up | PASS | 14370.8 = base 7800 + tax 6570.8; 1 passenger entries add up; tax codes 13 | 64da176d-c2a1-41bc-910c-b029b727501e |
| 11 | every infant stays linked (parentPaxRefId) to an adult on its PNR | PASS | infants [{"id":"PAX3","parent":"PAX2","ok":true}] | 64da176d-c2a1-41bc-910c-b029b727501e |
| 12 | Split response = Retrieve of the new PNR (passengers, tickets, price) | PASS | split 20087.6 = base 8580 + tax 11507.6 tickets {"PAX2":"3812408222763(Booked)","PAX3":"3812408222762(Booked)"}; retrieve 20087.6 = base 8580 + tax 11507.6 tickets {"PAX2":"3812408222763(Booked)","PAX3":"3812408222762(Booked)"} | 0703c3b1-82ab-47cc-b8de-4139458dcf5e |
| 13 | contacts copied to the new PNR | PASS | {"1":{"email":"automation@example.com","phone":{"type":"Personal","countryDialingCode":"+20","phoneNumber":"1001234567"},"address":{"line1":"Line 1","line2":"Line 2","city":"Cairo","countryCode":"EG"} | 2ff3e2ac-60b4-47fa-a947-1bb1c34e0534 |
| 14 | isSplitPnrSupported is true on PNRs the Split endpoint handles | FAIL | original false; new false; parent false | 2ff3e2ac-60b4-47fa-a947-1bb1c34e0534 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1490 | d47068fe-b923-4698-bdbb-e57e9e9bcbef | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 853 | d01d0f90-1ec0-4c95-be03-325d0667c44e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 140 | b300c429-488f-42e0-8a72-9806acf7e52a | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 20869 | f5eb092f-1415-4f34-9a86-1cf13e7328a3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7554 | eaa57e29-01ec-4c74-88c9-8a33e530d673 | 05_Retrieve_req_res.json |
| 6 | Split_AdultAndInfant | POST api/v2/FlightBooking/Split | 200 | 21311 | 0703c3b1-82ab-47cc-b8de-4139458dcf5e | 06_Split_AdultAndInfant_req_res.json |
| 7 | Retrieve_Parent | POST api/v2/FlightBooking/Retrieve | 200 | 4933 | 64da176d-c2a1-41bc-910c-b029b727501e | 07_Retrieve_Parent_req_res.json |
| 8 | Retrieve_NewPNR | POST api/v2/FlightBooking/Retrieve | 200 | 5262 | 2ff3e2ac-60b4-47fa-a947-1bb1c34e0534 | 08_Retrieve_NewPNR_req_res.json |

## Observations

- offer 34458.4 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
- PNR 9FMD6U gdsPNR 9FLRW3; passengers ["PAX3:INF>PAX2","PAX2:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222763(Booked)","PAX3":"3812408222762(Booked)","PAX4":"3812408222764(Booked)"}
- Split_AdultAndInfant: new PNR 9FM2HK gdsPNR 9FM6UK; passengers ["PAX3:INF>PAX2","PAX2:ADT"]; tickets {"PAX2":"3812408222763(Booked)","PAX3":"3812408222762(Booked)"}; price 20087.6 = base 8580 + tax 11507.6; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed
- bookingStatus original Booked; new Booked; parent Booked; voidCapability new FullVoidOnlyAllowed parent FullVoidOnlyAllowed
- cleanup 9FMD6U: Void 200 cid b15e2f0f-7034-41c3-9764-00c7e6993014 ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup 9FM2HK: Void 200 cid fb15be9d-6c04-459f-ad0d-af169080e1ba ; after: Retrieve 409 => VOIDED/CANCELLED
