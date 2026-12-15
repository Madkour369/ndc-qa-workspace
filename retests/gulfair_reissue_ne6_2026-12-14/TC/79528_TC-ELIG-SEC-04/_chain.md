# 79528_TC-ELIG-SEC-04 - TC-ELIG-SEC-04 - A pnr booked under another credentialsSelector returns no data

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-ELIG-SEC-04; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 603: Access denied: You donât have permission to perform any actions on this booking.
- PNRs: OYXJIP (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | UAE booking under KSA selector: rejected, no data | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking.  |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1320 | 68831e83-a1c7-48b1-8cfa-24aaed4f9bce | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5152 | d03b0fc9-c187-4321-866c-9f49b070bf44 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 212 | b8cd1ac6-a787-4d1c-8229-69f928fff841 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38124 | d2cd9ae5-9b06-452f-9b81-5abec2b421c3 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9574 | a8ae92d2-2fde-4b27-ad0a-919d84863ad9 | 05_Retrieve_req_res.json |
| 6 | Eligibility_UnderKSA | POST api/v2/Reissue/Eligibility | 409 | 1632 | 70294481-f3a6-462e-ab17-bc8ec4202bc2 | 06_Eligibility_UnderKSA_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYXJIP / gdsPNR "" (Book, UAE); tickets GF-722137052405(Booked)
- cleanup OYXJIP: Void 200 cid a7f96548-5b56-440e-aeda-8719a7aa0942 ["722137052405:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
