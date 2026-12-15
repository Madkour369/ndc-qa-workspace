# AM-SPL-NEG-13 - A passengerId that exists only on another booking is rejected

- Run: 2026-12-15T14:13:12.063Z -> 2026-12-15T14:14:52.449Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split cross-booking; type: Negative
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: Passenger id(s) 'PAX4' are not on booking 9FKXO5. Use the passenger ids returned by Retrieve for this booking.
- PNRs: 9FL8XT (voided/cancelled), 9FL3Y2 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | id of another booking rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: Passenger id(s) 'PAX4' are not on booking 9FKXO5. Use the passenger ids returned by Retrieve for this booking. | 0b6adef4-acd2-47a2-afd8-85a7ac417485 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | A_Search | POST api/v2/FlightSearch/Search | 200 | 3545 | 5d1894f3-305e-46db-a828-8d189272f0ba | 01_A_Search_req_res.json |
| 2 | A_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 735 | 16b3b3f1-4bed-4d44-b7ed-70d33e1013e2 | 02_A_FareConfirm_req_res.json |
| 3 | A_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 132 | 730f346e-2fa5-40a2-b171-fcaedf96f5a8 | 03_A_AddPassengerDetails_req_res.json |
| 4 | A_Book | POST api/v2/FlightBooking/Book | 200 | 18214 | aaab2da0-488f-45aa-9b53-b57e6d91b395 | 04_A_Book_req_res.json |
| 5 | A_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5644 | bd0474ca-597b-41ad-b5c8-74bc434782c7 | 05_A_Retrieve_req_res.json |
| 6 | B_Search | POST api/v2/FlightSearch/Search | 200 | 1743 | f6cdbb94-5f28-40fd-b8e9-cbfdb8917580 | 06_B_Search_req_res.json |
| 7 | B_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 812 | 1235a7c2-8fa0-44b3-92b1-d697fbd8c4a9 | 07_B_FareConfirm_req_res.json |
| 8 | B_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 174 | bcd1309c-1540-4d1c-86c7-dcdd3082e1d5 | 08_B_AddPassengerDetails_req_res.json |
| 9 | B_Book | POST api/v2/FlightBooking/Book | 200 | 20474 | 7565094e-acfa-48a3-b8af-ab193976ae55 | 09_B_Book_req_res.json |
| 10 | B_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6029 | c8dfe2eb-4ab4-4f0b-8898-aa19417de799 | 10_B_Retrieve_req_res.json |
| 11 | Split_A_with_B_Id | POST api/v2/FlightBooking/Split | 409 | 2571 | 0b6adef4-acd2-47a2-afd8-85a7ac417485 | 11_Split_A_with_B_Id_req_res.json |

## Observations

- A_offer 21741.6 EGP canBeHeld true: SM479 CAI-JED 2027-01-14T22:40:00
- A_PNR 9FL8XT gdsPNR 9FKXO5; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222744(Booked)","PAX3":"3812408222745(Booked)"}
- B_offer 32612.4 EGP canBeHeld true: SM479 CAI-JED 2027-01-14T22:40:00
- B_PNR 9FL3Y2 gdsPNR 9FLEUC; passengers ["PAX2:ADT","PAX3:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222749(Booked)","PAX3":"3812408222751(Booked)","PAX4":"3812408222750(Booked)"}
- A ["PAX2","PAX3"]; B ["PAX2","PAX3","PAX4"]; foreign PAX4
- cleanup 9FL8XT: Void 200 cid 5dc36cc6-4b5e-4483-8a47-e8b2a3bb0fbc ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup 9FL3Y2: Void 200 cid 4ae00fea-a60d-4ca9-a63f-c5b3c962b236 ; after: Retrieve 409 => VOIDED/CANCELLED
