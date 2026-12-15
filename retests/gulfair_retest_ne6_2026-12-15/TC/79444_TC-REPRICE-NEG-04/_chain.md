# 79444_TC-REPRICE-NEG-04 - TC-REPRICE-NEG-04 - An offerId from one Reshop combined with the responseId of another Reshop is handled (rejected)

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-REPRICE-NEG-04; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: RYMIMG (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Negative | mixed ids rejected | FAIL | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2240 | 84e5b829-7b14-4941-a13c-cf2c4f4f8638 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5246 | f324f211-09f8-449d-b83a-3b2c3f104d91 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 153 | 45dfadee-54b3-4b73-8c16-d1f3be35387e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42376 | 292553c4-4403-4ac4-b043-8f8ea6f09484 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10216 | 5c9b2549-8ade-47d2-a1df-b55913e5489e | 05_Retrieve_req_res.json |
| 6 | Reshop_A_D+37 | POST api/v2/Reissue/Reshop | 200 | 10300 | ca2bb1f8-e4c2-4fdd-82b3-5996fde9a9a8 | 06_Reshop_A_D+37_req_res.json |
| 7 | Reshop_B_D+41 | POST api/v2/Reissue/Reshop | 200 | 9699 | 76eb77af-b95e-426b-9655-dbb49b486b19 | 07_Reshop_B_D+41_req_res.json |
| 8 | Reprice_ResponseB_OfferA | POST api/v2/Reissue/Reprice | 200 | 7738 | 79e9da96-1353-42cc-962e-a740e2d6d3d0 | 08_Reprice_ResponseB_OfferA_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RYMIMG / gdsPNR "" (Book, UAE); tickets GF-722137053500(Booked)
- cleanup RYMIMG: Void 200 cid 957d1e3f-6629-42ce-9769-eb478577a02d ["722137053500:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
