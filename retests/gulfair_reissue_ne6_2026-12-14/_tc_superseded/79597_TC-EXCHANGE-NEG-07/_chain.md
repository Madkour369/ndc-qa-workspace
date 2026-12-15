# 79597_TC-EXCHANGE-NEG-07 - TC-EXCHANGE-NEG-07 - Two different repriced offers exchanged at the same time on one PNR give one reissue only

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-EXCHANGE-NEG-07; #66441 bug patterns: -
- **Verdict: FAIL**
- 409/409
- PNRs: OYHYAR (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Negative | exactly one Exchange succeeded and the booking has one ticket set | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 540: The fare for your selected flight has changed. Please reshop again to view the latest prices. / HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: Another exchange of this booking is in progress. Retrieve the booking before trying again.; retrieve GF-722137052588(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1263 | 9cbd483b-2261-447f-9dbe-8f488454df91 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5187 | c2282f61-0292-4ac5-a25d-66a6e9718e76 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 155 | 979197b4-ea1c-4198-ad00-740fa5a09014 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39381 | 17f158a0-8139-4ff1-8f1a-d344e2b13c9c | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9776 | 205a4f19-7e24-4272-ab88-1dd73491919b | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 10075 | 60b8740b-eb74-4385-83c2-3ccde822cdba | 06_Retrieve_Before_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11638 | 31e9acd3-7148-44d6-9123-fcae6c5d27c9 | 07_Reshop_req_res.json |
| 8 | Reprice_Offer1 | POST api/v2/Reissue/Reprice | 200 | 8184 | e56da863-d792-4723-9dc2-c537280fc8cd | 08_Reprice_Offer1_req_res.json |
| 9 | Reprice_Offer2 | POST api/v2/Reissue/Reprice | 200 | 8368 | 54324c33-92bd-482a-a01d-0f7e4e7f5b86 | 09_Reprice_Offer2_req_res.json |
| 10 | Exchange_Offer1_parallel | POST api/v2/Reissue/Exchange | 409 | 13058 | 84413af0-90c3-4cfb-b848-e60c4a0cf382 | 10_Exchange_Offer1_parallel_req_res.json |
| 11 | Exchange_Offer2_parallel | POST api/v2/Reissue/Exchange | 409 | 579 | b289aacf-a934-4355-b313-117170bf5fb0 | 11_Exchange_Offer2_parallel_req_res.json |
| 12 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 11437 | ccb2a3c0-a0d7-462c-98e9-a00e8f01a6fa | 12_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYHYAR / gdsPNR "" (Book, UAE); tickets GF-722137052588(Booked)
- cleanup OYHYAR: Void 200 cid 54c760e8-37d4-4389-8f0c-7ca04d6b256b ["722137052588:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
