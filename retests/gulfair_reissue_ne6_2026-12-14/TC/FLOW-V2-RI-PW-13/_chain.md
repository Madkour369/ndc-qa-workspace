# FLOW-V2-RI-PW-13 - FLOW-V2-RI-PW-13 - Pairwise 13: class downgrade (Bus->Eco), 1 ADT, round trip, whole PNR

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-PW-13; #66441 bug patterns: -
- **Verdict: BLOCKED**
- no Reshop offer matches the wanted Economy offer for the Business booking
- PNRs: SHKDZW (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3105 | 952de721-6f63-41e0-bff4-e4434ea90b8e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5572 | bfc370f4-bba3-40f3-aee1-83c6897096e8 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 184 | bb89451b-3a32-4933-aaad-151583cc7335 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39210 | e95b9dc2-c7dc-4982-a2a9-29ebaa04c4cc | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9456 | 3e1220f8-5169-4fbb-9f3a-b8b694cd148b | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9714 | 181b54a8-e424-4378-846c-52c89d8b4742 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4001 | 5614519b-8168-4716-b922-1764888f75e8 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12035 | 0fd8e7be-11c8-48c3-b3cd-d44b934658bf | 08_Reshop_req_res.json |

## Observations

- offer 5590 AED BUSINESS I FALCON GOLD SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00 | GF504 BAH-DXB 2027-01-20T09:40:00
- PNR SHKDZW / gdsPNR "" (Book, UAE); tickets GF-722137052709(Booked)
- BLOCKED: no Reshop offer matches the wanted Economy offer for the Business booking
- cleanup SHKDZW: Void 200 cid 270720b5-4ba8-4cc0-9028-27dce4148b6b ["722137052709:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
