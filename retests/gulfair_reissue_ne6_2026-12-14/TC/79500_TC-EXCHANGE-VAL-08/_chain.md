# 79500_TC-EXCHANGE-VAL-08 - TC-EXCHANGE-VAL-08 - New ticket numbers are unique and differ from the original ticket numbers (1 ADT + 1 CHD)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-EXCHANGE-VAL-08; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYXXUS (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Validation | 2 unique new tickets, none equal to an original | PASS | HTTP 200; before 722137052277,722137052278 / after 722137052285,722137052389 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1587 | 34b11c01-d4be-409a-ad7f-b64745556de3 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5527 | d5466b55-12b0-44c1-a141-976be2d23220 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 197 | c15ba11c-00fb-429d-88cf-60d60dac08ea | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43618 | 30a2440e-a5d4-49fe-a5cb-42b16fc040e4 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11891 | 4a14130c-93b9-431c-ae3e-a170cd011e2a | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 11191 | 6836e244-35e1-49ef-a57c-4187d28e1fcb | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11387 | f9305466-f558-402d-bb74-8795ea529692 | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9516 | c1b91a4c-575e-4bd7-96f7-5b0b593bd9ec | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | 34607 | d03865ed-674a-44b1-a3f3-c1307feecf87 | 09_Exchange_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYXXUS / gdsPNR "" (Book, UAE); tickets GF-722137052277(Booked), GF-722137052278(Booked)
- cleanup OYXXUS: first Void 409 (cid c24fb443-f267-4d40-ba37-239630609487), retry after 20 s 409 (cid 81db9602-b9fa-4484-9819-e2453b705cec)
- cleanup OYXXUS: Void 409 cid 81db9602-b9fa-4484-9819-e2453b705cec ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
