# AM-SPL-NEG-14 - Split without bookingToken (booking with an infant)

- Run: 2026-12-15T14:23:54.952Z -> 2026-12-15T14:24:51.319Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split identifiers; type: Negative
- **Verdict: PASS**
- Split_NoBookingToken 400
- PNRs: 9FMOKP (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Split without bookingToken rejected 400 | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / NotEmptyValidator: BookingToken is required for AmadeusNDC: send the BookingToken returned when the booking was made. | f2cc08a0-f4d5-48f1-9801-d994d91144e3 |
| 2 | original booking still holds every passenger and ticket | PASS | passengers ["PAX3","PAX2","PAX4"]; tickets {"PAX2":"3812408222788(Booked)","PAX3":"3812408222787(Booked)","PAX4":"3812408222789(Booked)"} | a7b03702-49fc-4010-ba09-9e84e95754b4 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2683 | 1d063d0a-0935-4e45-b61a-37bb53ef4362 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1227 | 56cc9117-0f1c-486e-80ed-df92e7c39227 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 134 | 9312e221-e72f-4e95-8a38-8efa521df455 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 19743 | c30b5d0f-f3ea-4a02-8f9a-ba65d6890e12 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6130 | 5abbfc3c-b91f-40dd-96f8-a8a160ee37f4 | 05_Retrieve_req_res.json |
| 6 | Split_NoBookingToken | POST api/v2/FlightBooking/Split | 400 | 123 | f2cc08a0-f4d5-48f1-9801-d994d91144e3 | 06_Split_NoBookingToken_req_res.json |
| 7 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 5273 | a7b03702-49fc-4010-ba09-9e84e95754b4 | 07_Retrieve_After_req_res.json |

## Observations

- offer 35928.4 EGP canBeHeld true: SM471 CAI-JED 2027-02-03T01:25:00
- PNR 9FMOKP gdsPNR 9FNHQ8; passengers ["PAX3:INF>PAX2","PAX2:ADT","PAX4:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222788(Booked)","PAX3":"3812408222787(Booked)","PAX4":"3812408222789(Booked)"}
- cleanup 9FMOKP: Void 200 cid 24a35636-84ff-460c-b0c0-34a311b0fe39 ; after: Retrieve 409 => VOIDED/CANCELLED
