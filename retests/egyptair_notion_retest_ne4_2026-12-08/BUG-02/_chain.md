# BUG-02 - Reshop - Offer priceDetails/passengerFareBreakdown do not add up (base/tax 0, currency null)

- Retest date: 2026-12-08, environment ne4 (https://ndc-integration-stg-ne-4.azurewebsites.net/), supplier EgyptAir, selector EGY
- **Verdict: PASS**
- 16 offers; defects: 0

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 5f534ba7-825f-4e89-b2ac-5ad63ddc27e6 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4a100209-6303-46bb-87ef-0f94216a549d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 87553763-3e4c-49c4-96c4-3b941c39bdfc | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 7982d32f-9e2b-4625-b293-801126391b15 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 673d845d-39d5-4164-8c7c-26a23df46d51 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 7335e01c-f04b-49ca-aee5-70bdb8a73260 | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 184b5582-7fea-4770-bfe9-cdb95f003f89 | 07_Reshop_req_res.json |

## Observations

- booked offer: MS905 CAI-DXB 2027-01-07T13:45:00
- PNR YE5ISC / gdsPNR 
- Reshop 200, 16 offers checked (priceDetails + passengerFareBreakdown): all have currency, base+tax=total, non-zero
- offer0 priceDetails: {"totalAmount":{"amount":1513,"currency":"EGP"},"totalTaxAmount":{"amount":13,"currency":"EGP"},"totalBaseAmount":{"amount":1500,"currency":"EGP"},"taxesAndFees":[],"discount":null}
- cleanup YE5ISC: void 200 cid 4db71bec-5c8b-4c18-9c64-d5197d3646e9, tickets after: none, bookingStatus undefined => VOIDED
