# 79462_TC-ELIG-BND-02 - TC-ELIG-BND-02 - A pnr with leading and trailing spaces is handled (no server error)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Boundary; #66441 test cases: TC-ELIG-BND-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 400 1001 | Validation errors occurred. Please check your request. | PNR: Maximum length of a PNR is 9 characters
- PNRs: OYGXVB (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Boundary | A pnr with leading and trailing spaces is handled (no server error) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / PNR: Maximum length of a PNR is 9 characters |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1394 | 1657daed-cdc6-4b5f-b011-ba42a92ef278 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5107 | 7d90e7b5-5ce8-4902-b96a-89fcaa2500a8 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 184 | 748974d0-d42f-48aa-94ae-72a142ac2f7c | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40416 | 3daa0059-fec4-4f40-92cf-14c676791783 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8989 | 0b202699-8330-4248-8bba-94bac20043b3 | 05_Retrieve_req_res.json |
| 6 | Eligibility_BND-02 | POST api/v2/Reissue/Eligibility | 400 | 119 | 96f986ee-921f-47b0-afad-86a38ef17c2e | 06_Eligibility_BND-02_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYGXVB / gdsPNR "" (Book, UAE); tickets GF-722137052255(Booked)
- cleanup OYGXVB: Void 200 cid fbc3064c-8b7b-4d25-9693-e14f343c3f76 ["722137052255:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
