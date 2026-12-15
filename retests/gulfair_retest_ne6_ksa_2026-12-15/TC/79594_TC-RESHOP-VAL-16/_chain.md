# 79594_TC-RESHOP-VAL-16 - TC-RESHOP-VAL-16 - A date with a time part or a time-zone offset searches the intended local day

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Validation; #66441 test cases: TC-RESHOP-VAL-16; #66441 bug patterns: -
- **Verdict: PASS**
- time_2330 200, offset_plus4 200
- PNRs: PAHGVM (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | time_2330: no server error and offers depart on 2027-01-11 | PASS | HTTP 200; departure days 2027-01-11 |
| 2 | Reshop | Validation | offset_plus4: no server error and offers depart on 2027-01-11 | PASS | HTTP 200; departure days 2027-01-11 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1655 | dfcad4f9-0a19-4f2f-866a-4e72790fd649 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5288 | f43b45ef-f749-4717-b298-d803577b613d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 180 | 4758dffd-6bed-4589-8cee-4f943feaa9b8 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39814 | 0e22ccd8-866d-40ed-87b3-4cdf85ddc4d2 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9252 | 6454c50d-0952-4a68-ac31-f27a2e96aaff | 05_Retrieve_req_res.json |
| 6 | Reshop_time_2330 | POST api/v2/Reissue/Reshop | 200 | 11228 | eb7ba89c-1f15-4513-a263-baf412dad0bb | 06_Reshop_time_2330_req_res.json |
| 7 | Reshop_offset_plus4 | POST api/v2/Reissue/Reshop | 200 | 11577 | 73cac62d-b08c-4b70-8025-9f81a84ab972 | 07_Reshop_offset_plus4_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-04T07:35:00
- PNR PAHGVM / gdsPNR "" (Book, KSA); tickets GF-722137053892(Booked)
- cleanup PAHGVM: Void 200 cid 633c5156-e6c5-467b-abce-34d3c20a38d8 ["722137053892:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
