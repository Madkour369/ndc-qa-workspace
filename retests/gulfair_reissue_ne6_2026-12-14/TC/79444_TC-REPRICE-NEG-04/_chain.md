# 79444_TC-REPRICE-NEG-04 - TC-REPRICE-NEG-04 - An offerId from one Reshop combined with the responseId of another Reshop is handled (rejected)

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-REPRICE-NEG-04; #66441 bug patterns: -
- **Verdict: FAIL**
- HTTP 200
- PNRs: OPXQXJ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reprice | Negative | mixed ids rejected | FAIL | HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1795 | c323a3e2-07c4-4f14-8516-7c9184c92aab | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5250 | 857166af-22fc-4648-b0ca-7faf1a1442c4 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 193 | b562dced-4caf-48a7-83da-c975a2706d3b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41327 | ee32a751-fd09-4dba-adcf-43fa672e8d19 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9995 | d713bcc1-1e20-4c18-85cd-cf7c8efc3a82 | 05_Retrieve_req_res.json |
| 6 | Reshop_A_D+37 | POST api/v2/Reissue/Reshop | 200 | 11746 | 2214a93c-b4d7-4c8e-838e-b57eb71d5f54 | 06_Reshop_A_D+37_req_res.json |
| 7 | Reshop_B_D+41 | POST api/v2/Reissue/Reshop | 200 | 9782 | bfd8310a-268e-445a-803c-a1af64195c96 | 07_Reshop_B_D+41_req_res.json |
| 8 | Reprice_ResponseB_OfferA | POST api/v2/Reissue/Reprice | 200 | 8223 | 9211f23d-1ded-4cd3-a0c7-924873721a0e | 08_Reprice_ResponseB_OfferA_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPXQXJ / gdsPNR "" (Book, UAE); tickets GF-722137052246(Booked)
- cleanup OPXQXJ: Void 200 cid 75a511e6-e59b-4a9a-9034-976b922c6eed ["722137052246:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
