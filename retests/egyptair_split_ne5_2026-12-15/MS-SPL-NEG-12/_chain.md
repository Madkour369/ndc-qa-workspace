# MS-SPL-NEG-12 - A paxId that exists only on another booking is rejected

- Run: 2026-12-15T12:17:25.810Z -> 2026-12-15T12:19:32.884Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Cross-booking; type: Negative
- **Verdict: FAIL**
- HTTP 200
- PNRs: ZJFZ45 (voided/cancelled), ZJFHMN (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | paxId of another booking rejected with 409 (79665) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT | 9c56824b-9d12-4c6b-9a1d-547fcbab67ac |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | A_Search | POST api/v2/FlightSearch/Search | 200 | 1275 | 1165a58f-46a8-4027-9fec-2b1a611242fe | 01_A_Search_req_res.json |
| 2 | A_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 925 | bf778688-fbdf-4b7d-9048-a68870d4bb45 | 02_A_FareConfirm_req_res.json |
| 3 | A_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 203 | 92413d49-5f23-48a4-903d-3774acf3075f | 03_A_AddPassengerDetails_req_res.json |
| 4 | A_Book | POST api/v2/FlightBooking/Book | 200 | 26891 | 8c6dba92-f90e-4a3f-af08-9c178acd145c | 04_A_Book_req_res.json |
| 5 | A_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6857 | 9cc90b66-89dc-4ddb-a649-7e08f15aa766 | 05_A_Retrieve_req_res.json |
| 6 | B_Search | POST api/v2/FlightSearch/Search | 200 | 1191 | 56f168e7-f116-42bc-9fa9-67b797f42ce9 | 06_B_Search_req_res.json |
| 7 | B_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 995 | b89b2cad-cf9f-4037-8438-926e9a39af70 | 07_B_FareConfirm_req_res.json |
| 8 | B_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 230 | 2d09998f-5953-49a4-bbba-5e47db063b35 | 08_B_AddPassengerDetails_req_res.json |
| 9 | B_Book | POST api/v2/FlightBooking/Book | 200 | 23241 | c2c74f93-d232-42e6-8f2f-9ecea27f00c7 | 09_B_Book_req_res.json |
| 10 | B_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11013 | 7e3455ce-b082-44cf-b0ed-2d2368731e39 | 10_B_Retrieve_req_res.json |
| 11 | Reshop_A_with_B_PaxId | POST api/v2/Reissue/Reshop | 200 | 9692 | 9c56824b-9d12-4c6b-9a1d-547fcbab67ac | 11_Reshop_A_with_B_PaxId_req_res.json |

## Observations

- A_offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- A_PNR ZJFZ45 gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758714(Booked)","PAX3":"772453758715(Booked)"}
- B_offer 33999 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- B_PNR ZJFHMN gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758727(Booked)","PAX3":"772453758729(Booked)","PAX4":"772453758728(Booked)"}
- A ids ["PAX2","PAX3"]; B ids ["PAX2","PAX3","PAX4"]; foreign id PAX4
- cleanup ZJFZ45: Void 200 cid f62a598e-fc97-4316-833d-b6986d355fb4 ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup ZJFHMN: Void 200 cid 37107437-eaa0-40e0-9421-247189436d43 ; after: Retrieve 409 => VOIDED/CANCELLED
