# 79515_TC-REISSUE-BIZ-10 - TC-REISSUE-BIZ-10 - A reissue on a booking with ancillaries and a seat keeps or drops them consistently

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-REISSUE-BIZ-10; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200 / HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The booking holds ancillaries (paid bags, seats, ...). TPConnects does not exchange orders with ancillaries.
- PNRs: OXCCRT (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reissue | Business Rule | consistent answer: not changeable and Reshop rejected (by design for Gulf Air), or changeable and Reshop offers | PASS | Eligibility HTTP 200 {"isChangeable":false}; Reshop HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The booking holds ancillaries (paid bags, seats, ...). TPConnects does not exchange orders with ancillaries. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1359 | bffdaf84-f14b-48d7-98c0-ef59c95b0ffb | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5091 | 6d178f89-dc0b-415d-b35e-bcf306ffe561 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 192 | b3f5b47b-5f04-4094-a3ba-c4e854d5b655 | 03_AddPassengerDetails_req_res.json |
| 4 | GetAncillary | POST api/v2/Ancillary/GetAncillary | 200 | 1763 | 245e3622-7b56-49ad-be3c-a5cdf880e184 | 04_GetAncillary_req_res.json |
| 5 | SeatMap | POST api/v2/SeatMap/Seat | 200 | 3436 | 55166ba8-ece9-4ff2-8df9-2297a643ee9d | 05_SeatMap_req_res.json |
| 6 | Book | POST api/v2/FlightBooking/Book | 200 | 55647 | 1b1c5c92-1e49-44b7-aeeb-16b312b69475 | 06_Book_req_res.json |
| 7 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10595 | 23c8f112-284c-4b01-a2a1-cde849406247 | 07_Retrieve_req_res.json |
| 8 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 5127 | a22f734a-3503-4c99-8990-ca4b0ea256ce | 08_Eligibility_req_res.json |
| 9 | Reshop | POST api/v2/Reissue/Reshop | 409 | 3769 | 06066036-0f92-4825-8f50-84adf6b0e00e | 09_Reshop_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- ancillaries chosen: Baggage:BG-ATP 150 AED
- seat chosen: 17A (AvailableFree)
- PNR OXCCRT / gdsPNR "" (Book, UAE); tickets GF-722137052399(Booked)
- cleanup OXCCRT: Void 200 cid 89edd608-651d-4720-a5c4-6a29ed7e103c ["722137052399:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
