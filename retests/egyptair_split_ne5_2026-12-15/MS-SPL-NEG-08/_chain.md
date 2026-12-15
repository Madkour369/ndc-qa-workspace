# MS-SPL-NEG-08 - passengers is still required when a split is intended

- Run: 2026-12-15T12:13:07.143Z -> 2026-12-15T12:14:02.741Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Validation; type: Negative
- **Verdict: PASS**
- Reshop_NoPassengers 400
- PNRs: ZJE8TL (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Reshop without passengers rejected 400 (79673) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / Passengers: Enter at least one passenger type along with its count | c9a4fb0b-fa1f-40be-95c5-5a24cbda7247 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1082 | ee85eeeb-66cf-41a5-8613-7ee8e3654afe | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 853 | c2a246d3-5ca7-4760-96d3-ba9002630f85 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 178 | fb046429-4056-4a0f-b1af-68f06d07034b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 23385 | 110d3b88-2e7b-435a-8659-d73d37586bde | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8467 | c17cc653-cbc5-47eb-bcca-68b74b2a54b9 | 05_Retrieve_req_res.json |
| 6 | Reshop_NoPassengers | POST api/v2/Reissue/Reshop | 400 | 125 | c9a4fb0b-fa1f-40be-95c5-5a24cbda7247 | 06_Reshop_NoPassengers_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJE8TL gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758663(Booked)","PAX3":"772453758664(Booked)"}
- cleanup ZJE8TL: Void 200 cid f647033f-31d4-411b-a809-699c3b14ae0f ; after: Retrieve 409 => VOIDED/CANCELLED
