# 79414_TC-RESHOP-POS-06 - TC-RESHOP-POS-06 - Booking with 1 ADT + 1 CHD is reshopped when passengers lists the same types and counts

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RESHOP-POS-06; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYOUPB (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Positive | HTTP 200 with a responseId and at least one offer | PASS | HTTP 200; 20 offers |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1450 | 0b6f9f97-5d98-4d7f-8f84-933b45da427f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5212 | a6a04634-749b-4146-a07e-7ad6471a404b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 205 | 60fc4976-091c-4822-83f5-04a0f0c4186f | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 43897 | 51eb52de-df2f-4755-8c46-4843e8eaeb40 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11689 | 33dccab6-a2ce-4120-a57f-b50decab0dd3 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11520 | bfc9482e-4938-464a-8619-fa047788f3ee | 06_Reshop_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYOUPB / gdsPNR "" (Book, UAE); tickets GF-722137052327(Booked), GF-722137052328(Booked)
- cleanup OYOUPB: Void 200 cid b15d94a4-eee4-4566-b6f0-84ff1df2bce4 ["722137052327:Voided","722137052328:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
