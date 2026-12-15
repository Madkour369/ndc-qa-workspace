# AM-SPL-NEG-22 - Split without the Client-Id header (required in swagger)

- Run: 2026-12-15T14:26:37.288Z -> 2026-12-15T14:27:35.078Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split headers; type: Negative
- **Verdict: PASS**
- Split_NoClientId 401
- PNRs: 9FMZJ9 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Split without Client-Id rejected (400/401), never a 5xx | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header | 97c70c72-0993-4d5b-a54e-83fcca52b7d2 |
| 2 | original booking still holds every passenger and ticket | PASS | passengers ["PAX2","PAX3"]; tickets {"PAX2":"3812408222801(Booked)","PAX3":"3812408222802(Booked)"} | eac2c1f7-355d-40b2-8df5-c482608cd484 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1755 | 803f9358-ed5e-42dc-bef7-2a03a32ca2cf | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 778 | 259ceb16-d52c-46f6-b148-f7d1d85001c6 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 179 | 796c0da2-8645-4f26-b8e1-8be71504f0c3 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 24536 | 40cf4225-9b98-4153-a1c4-298a39fdab72 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7733 | 5bf57dcd-2a44-46e9-9fec-715cff346e18 | 05_Retrieve_req_res.json |
| 6 | Split_NoClientId | POST api/v2/FlightBooking/Split | 401 | 124 | 97c70c72-0993-4d5b-a54e-83fcca52b7d2 | 06_Split_NoClientId_req_res.json |
| 7 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 5120 | eac2c1f7-355d-40b2-8df5-c482608cd484 | 07_Retrieve_After_req_res.json |

## Observations

- offer 30141.6 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
- PNR 9FMZJ9 gdsPNR 9FMOR2; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222801(Booked)","PAX3":"3812408222802(Booked)"}
- cleanup 9FMZJ9: Void 200 cid fb8ffa29-6437-49fb-b387-b7109ababd79 ; after: Retrieve 409 => VOIDED/CANCELLED
