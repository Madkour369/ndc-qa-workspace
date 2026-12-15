# MS-SPL-NEG-20 - Split Reshop without the Client-Id header

- Run: 2026-12-15T12:18:03.620Z -> 2026-12-15T12:19:02.188Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Headers; type: Negative
- **Verdict: PASS**
- Reshop_Split_NoClientId 401
- PNRs: ZJFHCU (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | split Reshop without Client-Id: no 5xx | PASS | HTTP 401 AuthenticationError / Authentication error. Please check your credentials. / Authentication error. Please check your credentials.: Invalid authorization header | 23321631-9c05-4514-a7f3-c48f60df9833 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1407 | 35783b03-2032-46dd-ad81-84a633f64839 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 940 | fa2d2746-8712-473a-ad9e-d4cfbd5e112d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 273 | 52a9d484-e9cc-48a2-baa5-1c40c4d17fa7 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 21785 | 85f67c40-05e1-43f4-9142-5a9a4c1648fd | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10363 | d9b5d522-8eb6-425f-8513-22a52fc25eab | 05_Retrieve_req_res.json |
| 6 | Reshop_Split_NoClientId | POST api/v2/Reissue/Reshop | 401 | 116 | 23321631-9c05-4514-a7f3-c48f60df9833 | 06_Reshop_Split_NoClientId_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJFHCU gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758730(Booked)","PAX3":"772453758731(Booked)"}
- without Client-Id: HTTP 401 AuthenticationError | Authentication error. Please check your credentials. | Authentication error. Please check your credentials.: Invalid authorization header (0 offers)
- cleanup ZJFHCU: Void 200 cid ca68b8b4-e2e7-4125-892c-e1b172c4dc6a ; after: Retrieve 409 => VOIDED/CANCELLED
