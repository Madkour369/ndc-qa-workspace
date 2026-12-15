# MS-SPL-POS-13 - After a split attempt the whole booking can still be reissued (Reshop/Reprice)

- Run: 2026-12-15T12:13:02.475Z -> 2026-12-15T12:14:22.724Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: After split attempt; type: Positive
- **Verdict: PASS**
- HTTP 200
- PNRs: ZJF433 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | whole-booking Reshop 200 for 2 ADT after a split attempt | PASS | HTTP 200; ADT+ADT | 72128859-0e42-45a9-a84b-855eac873482 |
| 2 | whole-booking Reprice 200 for 2 ADT | PASS | HTTP 200; ADT+ADT | ffb16510-3fda-46fb-8add-b808f95dc7d7 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1244 | f2966b86-9b38-41e5-b517-6e39b20eda5a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 984 | 608cb058-b230-404f-a883-4e5351fbdd68 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 234 | a03af250-d434-4e94-b063-4c62933eb2df | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 23094 | 8a80f153-b175-4df4-80ea-29a29c1d6271 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9438 | d555c7ab-943c-4969-be01-eee5573f5bba | 05_Retrieve_req_res.json |
| 6 | Reshop_SplitAttempt | POST api/v2/Reissue/Reshop | 200 | 9312 | ecb8a1f7-5b72-403b-b513-ce6ad9891af0 | 06_Reshop_SplitAttempt_req_res.json |
| 7 | Reshop_WholeBooking | POST api/v2/Reissue/Reshop | 200 | 10047 | 72128859-0e42-45a9-a84b-855eac873482 | 07_Reshop_WholeBooking_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 2903 | ffb16510-3fda-46fb-8add-b808f95dc7d7 | 08_Reprice_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJF433 gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758659(Booked)","PAX3":"772453758661(Booked)"}
- split attempt HTTP 200
- cleanup ZJF433: Void 200 cid 809541d6-7e10-413b-a672-64595bb915ca ; after: Retrieve 409 => VOIDED/CANCELLED
