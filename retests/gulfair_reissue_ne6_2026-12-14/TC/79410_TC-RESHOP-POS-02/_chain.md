# 79410_TC-RESHOP-POS-02 - TC-RESHOP-POS-02 - Destination change returns offers for the new destination

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RESHOP-POS-02; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SMPORX (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Positive | HTTP 200 with a responseId and at least one offer | PASS | HTTP 200; 15 offers |
| 2 | Reshop | Positive | offers go to the new destination AUH | PASS | 15/15 offers on BAH-AUH |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 2143 | dcd55ff3-e00e-4881-a78b-2d6d3869de15 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5055 | 74c4a898-7428-4428-a9af-d9fa50fa778d | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 197 | bb1ab8b7-ba5e-49ed-820c-91a036e68ea5 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40096 | 1bebcf09-b1e0-4524-8713-fec96b7f54f8 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11533 | 1e801b95-8322-4996-b5fb-2058e66debef | 05_Retrieve_req_res.json |
| 6 | Search_Check_BAH-AUH | POST api/v2/FlightSearch/Search | 200 | 2275 | aea29a2f-22bd-425a-9be3-bb9067bbf4e6 | 06_Search_Check_BAH-AUH_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11669 | a1748498-0dbe-4316-a742-a4476d7c9289 | 07_Reshop_req_res.json |

## Observations

- offer 1015 AED ECONOMY W ECONOMY SMART canBeHeld true: GF500 BAH-DXB 2027-01-13T01:10:00
- PNR SMPORX / gdsPNR "" (Book, UAE); tickets GF-722137052236(Booked)
- cleanup SMPORX: Void 200 cid 35ea1435-3a11-417e-8dfd-2e660edcc162 ["722137052236:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
