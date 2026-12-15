# 79440_TC-RESHOP-NEG-17 - TC-RESHOP-NEG-17 - A bookingToken that belongs to another booking is handled (rejected)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-17; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 403: Requested PNR/OrderID does not match with the BookingID
- PNRs: OYMARD (voided/cancelled), OYGVTY (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | pnr A with bookingToken of B rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 403: Requested PNR/OrderID does not match with the BookingID |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | A_Search | POST api/v2/FlightSearch/Search | 200 | 1480 | e3f8bb3b-5f3d-44d0-a599-6cc1948701f4 | 01_A_Search_req_res.json |
| 2 | A_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4887 | f9611a3d-8db5-4c48-9fdf-2200134945af | 02_A_FareConfirm_req_res.json |
| 3 | A_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 189 | 5d8df5d3-89d3-42c4-879a-1cb4e70834a3 | 03_A_AddPassengerDetails_req_res.json |
| 4 | A_Book | POST api/v2/FlightBooking/Book | 200 | 43570 | 4b1ae30f-5405-41f2-9020-b4f1173f8438 | 04_A_Book_req_res.json |
| 5 | A_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9536 | 07c6821e-957d-4394-a69a-a44c0bef2a29 | 05_A_Retrieve_req_res.json |
| 6 | B_Search | POST api/v2/FlightSearch/Search | 200 | 1386 | 124f08c3-4340-415a-8667-9e4bf90e2256 | 06_B_Search_req_res.json |
| 7 | B_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5275 | 4f8edac1-b7aa-4fdf-af91-145a94936a7f | 07_B_FareConfirm_req_res.json |
| 8 | B_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 185 | c9f326d0-566d-4c27-a3b5-66b9564ca56f | 08_B_AddPassengerDetails_req_res.json |
| 9 | B_Book | POST api/v2/FlightBooking/Book | 200 | 40294 | 4f7ffb28-dba6-4794-854b-f1b166352c5f | 09_B_Book_req_res.json |
| 10 | B_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11040 | bac3d2d4-4566-485e-8240-d69e88a9d14a | 10_B_Retrieve_req_res.json |
| 11 | Reshop_PnrA_TokenB | POST api/v2/Reissue/Reshop | 409 | 3200 | 5b279f9d-fe12-486c-a5c6-ad53d856ee8b | 11_Reshop_PnrA_TokenB_req_res.json |

## Observations

- A_offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- A_PNR OYMARD / gdsPNR "" (Book, UAE); tickets GF-722137052345(Booked)
- B_offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- B_PNR OYGVTY / gdsPNR "" (Book, UAE); tickets GF-722137052349(Booked)
- cleanup OYMARD: Void 200 cid ae6e5b89-e029-42e4-8c19-100854b4575c ["722137052345:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup OYGVTY: Void 200 cid ba0f8662-5f55-4626-87c3-d69d02418fc2 ["722137052349:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
