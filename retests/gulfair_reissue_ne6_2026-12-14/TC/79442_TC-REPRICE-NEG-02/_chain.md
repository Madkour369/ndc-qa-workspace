# 79442_TC-REPRICE-NEG-02 - TC-REPRICE-NEG-02 - An unknown selectedOfferId is rejected

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-REPRICE-NEG-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response.
- PNRs: SLHZQE (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Negative | An unknown selectedOfferId is rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1509 | cb083023-3bf5-4b14-92e3-da04b9ca8acd | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5140 | 67c9da52-8381-4733-bb07-08fcdd4f53b5 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 172 | 0cf8cc6d-07d4-4515-a328-41e574332159 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39861 | c615b8cf-bdaf-4264-8c66-edcd00c3cc43 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9730 | ab21b654-02d8-4541-a159-305f0959b12a | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9612 | 4abf8326-9b67-4d55-a2c2-485d999bb802 | 06_Reshop_req_res.json |
| 7 | Reprice_NEG-02 | POST api/v2/Reissue/Reprice | 409 | 133 | 1be3d3b6-1e9f-45d3-9265-4acbb974a1ef | 07_Reprice_NEG-02_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SLHZQE / gdsPNR "" (Book, UAE); tickets GF-722137052347(Booked)
- cleanup SLHZQE: Void 200 cid 7c63755e-7f44-4029-9792-f277c6c9ee42 ["722137052347:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
