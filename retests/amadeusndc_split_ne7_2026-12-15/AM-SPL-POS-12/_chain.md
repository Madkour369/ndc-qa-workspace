# AM-SPL-POS-12 - Split twice: two adults leave a three-adult booking one after the other

- Run: 2026-12-15T14:22:44.976Z -> 2026-12-15T14:24:54.726Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split; type: Positive
- **Verdict: FAIL**
- 200/200
- PNRs: 9FMMV7 (voided/cancelled), 9FMTOQ (voided/cancelled), 9FO2Z4 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | second split from the parent 200 with another new PNR | PASS | HTTP 200 | aa32097b-27f5-4090-83e3-2077b6784b70 |
| 2 | Second_new PNR is a different booking (pnr and gdsPNR) | PASS | parent 9FMMV7/9FNQYM; new 9FO2Z4/9FNANU | aa32097b-27f5-4090-83e3-2077b6784b70 |
| 3 | Second_new PNR holds exactly the moved passengers | PASS | new ["PAX3"] vs moved ["PAX3"] | 547245e3-0aa7-4f9f-bee7-03032cd919a3 |
| 4 | Second_parent keeps exactly the other passengers | PASS | parent ["PAX2"] vs expected ["PAX2"] | 8f56ac43-c99f-4b07-9426-a562004cfbd6 |
| 5 | Second_every passenger keeps its original ticket number | PASS | original {"PAX2":"3812408222784(Booked)","PAX3":"3812408222786(Booked)"}; new {"PAX3":"3812408222786(Booked)"}; parent {"PAX2":"3812408222784(Booked)"} | 547245e3-0aa7-4f9f-bee7-03032cd919a3 |
| 6 | Second_same flights on the new PNR and the parent | PASS | original ["SM471 CAI-JED 2027-01-26T01:25"]; new ["SM471 CAI-JED 2027-01-26T01:25"]; parent ["SM471 CAI-JED 2027-01-26T01:25"] | 547245e3-0aa7-4f9f-bee7-03032cd919a3 |
| 7 | Second_prices partitioned: new + parent = original (total, base, tax, each tax code) | PASS | original 28741.6 = base 15600 + tax 13141.6; new 14370.8 = base 7800 + tax 6570.8; parent 14370.8 = base 7800 + tax 6570.8 | 547245e3-0aa7-4f9f-bee7-03032cd919a3 |
| 8 | Second_each passenger keeps its fare breakdown (total/base/tax) | PASS | original {"PAX2":"14370.8/7800/6570.8","PAX3":"14370.8/7800/6570.8"}; after {"PAX3":"14370.8/7800/6570.8","PAX2":"14370.8/7800/6570.8"} | 547245e3-0aa7-4f9f-bee7-03032cd919a3 |
| 9 | Second_new PNR Retrieve: priceDetails and passengerFareBreakdown add up | PASS | 14370.8 = base 7800 + tax 6570.8; 1 passenger entries add up; tax codes 13 | 547245e3-0aa7-4f9f-bee7-03032cd919a3 |
| 10 | Second_parent Retrieve: priceDetails and passengerFareBreakdown add up | PASS | 14370.8 = base 7800 + tax 6570.8; 1 passenger entries add up; tax codes 13 | 8f56ac43-c99f-4b07-9426-a562004cfbd6 |
| 11 | Second_Split response = Retrieve of the new PNR (passengers, tickets, price) | PASS | split 14370.8 = base 7800 + tax 6570.8 tickets {"PAX3":"3812408222786(Booked)"}; retrieve 14370.8 = base 7800 + tax 6570.8 tickets {"PAX3":"3812408222786(Booked)"} | aa32097b-27f5-4090-83e3-2077b6784b70 |
| 12 | Second_contacts copied to the new PNR | PASS | {"2":{"email":"automation@example.com","phone":{"type":"Personal","countryDialingCode":"+20","phoneNumber":"1001234567"},"address":{"line1":"Line 1","line2":"Line 2","city":"Cairo","countryCode":"EG"} | 547245e3-0aa7-4f9f-bee7-03032cd919a3 |
| 13 | Second_isSplitPnrSupported is true on PNRs the Split endpoint handles | FAIL | original false; new false; parent false | 547245e3-0aa7-4f9f-bee7-03032cd919a3 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1914 | ec4afcec-ab47-4ce2-9a24-35f7b984f602 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 702 | a271064d-b60c-44bb-90d6-d643848bf6fc | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 178 | 7319871e-6dae-478b-a59c-b1a15e1dfae6 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18290 | 2d249d31-fb17-4d9b-b124-607e688d6acc | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6205 | cc80bcc2-eb4c-4a0f-88d4-3d5a4fc1a537 | 05_Retrieve_req_res.json |
| 6 | Split_First | POST api/v2/FlightBooking/Split | 200 | 18476 | e6dca897-90f3-4a4a-9973-80e8bd327f12 | 06_Split_First_req_res.json |
| 7 | Retrieve_Parent_AfterFirst | POST api/v2/FlightBooking/Retrieve | 200 | 4856 | 7b7b8ecc-bac7-4f2e-9bda-418763ff55d2 | 07_Retrieve_Parent_AfterFirst_req_res.json |
| 8 | Split_Second | POST api/v2/FlightBooking/Split | 200 | 20729 | aa32097b-27f5-4090-83e3-2077b6784b70 | 08_Split_Second_req_res.json |
| 9 | Second_Retrieve_Parent | POST api/v2/FlightBooking/Retrieve | 200 | 4434 | 8f56ac43-c99f-4b07-9426-a562004cfbd6 | 09_Second_Retrieve_Parent_req_res.json |
| 10 | Second_Retrieve_NewPNR | POST api/v2/FlightBooking/Retrieve | 200 | 4182 | 547245e3-0aa7-4f9f-bee7-03032cd919a3 | 10_Second_Retrieve_NewPNR_req_res.json |

## Observations

- offer 43112.4 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
- PNR 9FMMV7 gdsPNR 9FNQYM; passengers ["PAX2:ADT","PAX3:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222784(Booked)","PAX3":"3812408222786(Booked)","PAX4":"3812408222785(Booked)"}
- Split_First: new PNR 9FMTOQ gdsPNR 9FMNBV; passengers ["PAX4:ADT"]; tickets {"PAX4":"3812408222785(Booked)"}; price 14370.8 = base 7800 + tax 6570.8; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed
- Split_Second: new PNR 9FO2Z4 gdsPNR 9FNANU; passengers ["PAX3:ADT"]; tickets {"PAX3":"3812408222786(Booked)"}; price 14370.8 = base 7800 + tax 6570.8; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed
- Second_bookingStatus original Booked; new Booked; parent Booked; voidCapability new FullVoidOnlyAllowed parent FullVoidOnlyAllowed
- cleanup 9FMMV7: Void 200 cid e2c4b9e3-f2f6-4cc8-9d6d-755fb595d15a ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup 9FMTOQ: Void 200 cid b0396929-aef9-47c2-93e1-2b0af42b6d05 ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup 9FO2Z4: Void 200 cid 5c013fcb-399d-47ed-bcf2-8d787b58cedf ; after: Retrieve 409 => VOIDED/CANCELLED
