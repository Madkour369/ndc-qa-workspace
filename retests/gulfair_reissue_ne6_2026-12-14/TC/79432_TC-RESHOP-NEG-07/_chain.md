# 79432_TC-RESHOP-NEG-07 - TC-RESHOP-NEG-07 - A passenger type swapped (CHD sent as ADT) is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RESHOP-NEG-07; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OYHKSN (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Negative | A passenger type swapped (CHD sent as ADT) is rejected | FAIL | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1789 | af865c53-0734-4a94-b14d-2ceae443cb83 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5340 | b2bfd58d-8675-46d6-b029-1fecb09db0ae | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 269 | 3530577b-c594-4735-af5a-f2ea02b5abb9 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 48341 | ab4970f7-f215-4f03-9312-c17e5902a7d9 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10240 | 856fb4a0-2af2-4059-990c-ff467db070fc | 05_Retrieve_req_res.json |
| 6 | Reshop_NEG-07 | POST api/v2/Reissue/Reshop | 200 | 12111 | 8141ddc2-5f69-4b97-8752-a7532b63298e | 06_Reshop_NEG-07_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYHKSN / gdsPNR "" (Book, UAE); tickets GF-722137052338(Booked), GF-722137052339(Booked)
- cleanup OYHKSN: Void 200 cid 47808ab1-b385-4515-a203-15b06690b6da ["722137052338:Voided","722137052339:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
