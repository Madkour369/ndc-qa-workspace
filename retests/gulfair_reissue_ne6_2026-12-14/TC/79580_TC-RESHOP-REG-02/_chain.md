# 79580_TC-RESHOP-REG-02 - TC-RESHOP-REG-02 - modifyPrice field set is unchanged

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Regression; #66441 test cases: TC-RESHOP-REG-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OXMIVU (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Regression | modifyPrice fields present | PASS | missing -; keys totalPayableWithoutPenalty,taxDifference,baseDifference,penalty,totalPayable,taxesAndFees,passengerFareBreakdown |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1538 | 1d63805a-4678-4c40-82de-31589ffaee53 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4959 | 3e1f4dce-3481-480c-9206-dac2a6be3a42 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 161 | 52a7ffd6-a675-47c7-9976-c4742bc73bd8 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40142 | a6c4b8a1-7bca-4fa0-b521-73ac3dbba24e | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8999 | b0b989fa-4d5a-41ab-9360-2dccfa8a869a | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11381 | f87e5233-5651-4bad-9628-344d0270b929 | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXMIVU / gdsPNR "" (Book, UAE); tickets GF-722137052454(Booked)
- cleanup OXMIVU: Void 200 cid f69c3ffb-390e-498d-adbf-af1eb006585a ["722137052454:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
