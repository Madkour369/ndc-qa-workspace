# 79448_TC-EXCHANGE-NEG-04 - TC-EXCHANGE-NEG-04 - Exchange is rejected when the tickets were voided after Reprice

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-EXCHANGE-NEG-04; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1
- PNRs: OYYTVH (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Negative | Exchange on voided tickets rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1498 | 5f584f91-30e6-4240-9076-59cf7d530f63 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5059 | ff5dc955-69a4-4fe5-86d8-ac005b9cd9b3 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 155 | 1075bc2d-31c7-4de1-b1ae-4b9b33f307e9 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40789 | 2498a87f-8645-443e-a710-2fd0258244f3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10291 | 25531281-1455-4ede-96b5-d4a4a0b61938 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 13308 | 296d7b28-11bf-4185-be4e-b90732b6adea | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 7514 | 7e849a1a-6c33-4c86-81e8-e6fa6d35342c | 07_Reprice_req_res.json |
| 8 | Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 9973 | d19503e1-1389-4d6e-ac95-3ce88fb624b9 | 08_Retrieve_BeforeVoid_req_res.json |
| 9 | Void | POST api/v2/FlightBooking/Void | 200 | 7263 | 7cf92c5f-8a2c-46e1-9ad8-c7d4aa9d097f | 09_Void_req_res.json |
| 10 | Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 409 | 3162 | ecff76ba-d777-4db6-a72a-b906b3459d33 | 10_Retrieve_AfterVoid_req_res.json |
| 11 | Exchange_AfterVoid | POST api/v2/Reissue/Exchange | 409 | 4978 | 0020524b-321a-48f5-99e9-3f259bb71695 | 11_Exchange_AfterVoid_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYYTVH / gdsPNR "" (Book, UAE); tickets GF-722137052249(Booked)
- cleanup OYYTVH: Void 200 cid 7cf92c5f-8a2c-46e1-9ad8-c7d4aa9d097f ["722137052249:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
