# FLOW-V2-RI-PW-16 - FLOW-V2-RI-PW-16 - Pairwise 16: class downgrade (Bus->Eco), 2 ADT + 1 CHD + 1 INF, one-way, whole PNR

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-PW-16; #66441 bug patterns: -
- **Verdict: BLOCKED**
- no Reshop offer matches the wanted Economy offer for the Business booking
- PNRs: OZTPXT (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1626 | a08fdbf3-a6f2-4992-9078-48d51546266c | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5534 | 3da598cc-7fc9-4a59-8e24-daafa09d2e7c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 187 | 28f2ec3b-2f09-46a6-9a85-eb98cee812c6 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 47714 | 848ecdd9-f9bd-440f-85d4-18bacf6541b2 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11585 | afe3ffa7-51a1-4f96-88cf-6213146f777f | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 11239 | 5f0b96b2-ceb2-45b2-bc5b-34ead62addcf | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4771 | 74f1c529-e383-41b5-b9cd-24ba51c4cce5 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10920 | 42a214c1-10a9-456d-880f-689c6233e31a | 08_Reshop_req_res.json |

## Observations

- offer 14115 AED BUSINESS I FALCON GOLD SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZTPXT / gdsPNR "" (Book, UAE); tickets GF-722137052723(Booked), GF-722137052724(Booked), GF-722137052725(Booked), GF-722137052726(Booked)
- BLOCKED: no Reshop offer matches the wanted Economy offer for the Business booking
- cleanup OZTPXT: Void 200 cid 6a6baf66-6cdf-4980-8067-3f013be25472 ["722137052723:Voided","722137052724:Voided","722137052725:Voided","722137052726:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
