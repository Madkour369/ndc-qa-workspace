# 79556_TC-RESHOP-REG-01 - TC-RESHOP-REG-01 - Reshop response keeps the documented fields

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Regression; #66441 test cases: TC-RESHOP-REG-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OYJIOG (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Regression | documented top-level and offer fields present | PASS | missing top -, offer -; offer keys isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1385 | 4e211281-14dd-429c-a5ba-94acfd6b96c6 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5193 | 709935e3-a07e-4c47-9781-7d31e130b18e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 165 | be6ef09f-ea8b-45ea-94fa-6edb412fcf1f | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42393 | b27ef498-22f7-427a-b57e-29a9332b1d48 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10585 | c838ebee-b3c5-44b4-83fd-efda0c0228ac | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10634 | 0c2a0feb-0c2b-4340-b36b-f53c07f983c4 | 06_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYJIOG / gdsPNR "" (Book, UAE); tickets GF-722137052555(Booked)
- cleanup OYJIOG: Void 200 cid 6d797d88-07c8-436d-9e0d-0a3d5448f8fa ["722137052555:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
