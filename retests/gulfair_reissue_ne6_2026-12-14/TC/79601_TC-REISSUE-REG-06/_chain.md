# 79601_TC-REISSUE-REG-06 - TC-REISSUE-REG-06 - V1 Retrieve of a booking reissued in V2 shows the new itinerary and tickets

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Regression; #66441 test cases: TC-REISSUE-REG-06; #66441 bug patterns: -
- **Verdict: BLOCKED**
- V1 Retrieve not usable on this host for a V2 Gulf Air booking (HTTP 404 ); no reissue made
- PNRs: OOGLAI (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1242 | a1e34121-96dc-40e8-95eb-d5f972af27f9 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5048 | 3af82e68-352b-4426-8dc3-3d970d7348e6 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 192 | d7c60fe7-43c2-49e0-b645-85b31675c1b2 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40237 | 867f8155-0900-4069-a2f1-b180c16928fd | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11018 | 902ac5a4-1698-476b-8c14-0610a9f71b14 | 05_Retrieve_req_res.json |
| 6 | V1_Retrieve_BeforeReissue | POST api/v1/FlightBooking/Retrieve | 404 | 121 | b0c912b2-ea6e-4dbb-95b7-508b3cee4dd2 | 06_V1_Retrieve_BeforeReissue_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OOGLAI / gdsPNR "" (Book, UAE); tickets GF-722137052606(Booked)
- cleanup OOGLAI: Void 200 cid c6ee297d-4161-4a76-8f22-e284e93b2cf5 ["722137052606:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
