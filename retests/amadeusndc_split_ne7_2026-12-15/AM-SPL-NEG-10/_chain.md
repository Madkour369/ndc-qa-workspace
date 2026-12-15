# AM-SPL-NEG-10 - Every passenger listed: nobody would stay on the original booking

- Run: 2026-12-15T14:10:54.510Z -> 2026-12-15T14:11:46.714Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split rule; type: Negative
- **Verdict: PASS**
- Split_AllPassengers 409
- PNRs: 9FKU34 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | every passenger listed rejected (one must stay) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: At least one passenger must stay on booking 9FLW4V; to change every passenger, use the booking as it is. | b161f2d6-31c1-4fac-9da4-e2a45a74315b |
| 2 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3"]; tickets {"PAX2":"3812408222723(Booked)","PAX3":"3812408222724(Booked)"} | 532a5bdc-6767-4641-9d3b-341ab00e03a3 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1778 | f363dd53-d54e-47a4-a0e6-962f3627f181 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 809 | 761c6f45-4d30-4529-87ef-90ea713db420 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 145 | bf881831-8ba6-43fe-afe7-2b9218d17727 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 18522 | 1e8102f4-2244-4604-9135-f149dff17ca6 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5424 | 3d608505-240b-47ec-af7e-f3b735ffd466 | 05_Retrieve_req_res.json |
| 6 | Split_AllPassengers | POST api/v2/FlightBooking/Split | 409 | 2829 | b161f2d6-31c1-4fac-9da4-e2a45a74315b | 06_Split_AllPassengers_req_res.json |
| 7 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 4486 | 532a5bdc-6767-4641-9d3b-341ab00e03a3 | 07_Retrieve_After_req_res.json |

## Observations

- offer 21741.6 EGP canBeHeld true: SM475 CAI-JED 2027-01-14T06:05:00
- PNR 9FKU34 gdsPNR 9FLW4V; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222723(Booked)","PAX3":"3812408222724(Booked)"}
- cleanup 9FKU34: Void 200 cid e1b51760-173a-49a1-9eee-9853ce377cc0 ; after: Retrieve 409 => VOIDED/CANCELLED
