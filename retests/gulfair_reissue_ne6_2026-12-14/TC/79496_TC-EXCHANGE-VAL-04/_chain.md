# 79496_TC-EXCHANGE-VAL-04 - TC-EXCHANGE-VAL-04 - A missing "selectedOfferId" field is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-EXCHANGE-VAL-04; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | SelectedOfferId: The SelectedOfferId field is required.
- PNRs: OYNATR (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Validation | A missing "selectedOfferId" field is rejected | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SelectedOfferId: The SelectedOfferId field is required. |
| 2 | Retrieve | Validation | booking unchanged (same tickets) after the rejected Exchange | PASS | before GF-722137052280(Booked) / after GF-722137052280(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1338 | a690ecea-4f86-4bc6-a73b-b01ae926f06f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5041 | b4cab633-bc55-46cb-980a-9a5f28ce66ba | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 187 | 2eaae2b3-dd77-4c0b-9598-52f008450a6c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42732 | 3002f027-58e6-4ee3-8e7c-2c52b1f70189 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9900 | 4a266015-5ba3-4f44-8523-ff4b7dfc7a87 | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 10260 | 9e3da510-a936-47cc-b909-0f5aa6e1d342 | 06_Retrieve_Before_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11028 | 5f0ff65e-f120-4987-8e11-9bb308c83690 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 8536 | 595de42d-9aa9-46ee-a502-cff1ce34ace7 | 08_Reprice_req_res.json |
| 9 | Exchange_VAL-04 | POST api/v2/Reissue/Exchange | 400 | 120 | f1650535-f3f4-4ffa-b319-9c784e6dfff9 | 09_Exchange_VAL-04_req_res.json |
| 10 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 9214 | 543d7781-078c-468a-85db-ea1eb86fba2a | 10_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYNATR / gdsPNR "" (Book, UAE); tickets GF-722137052280(Booked)
- cleanup OYNATR: Void 200 cid 4205f678-55f6-4aae-a901-7dd64ba620a7 ["722137052280:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
