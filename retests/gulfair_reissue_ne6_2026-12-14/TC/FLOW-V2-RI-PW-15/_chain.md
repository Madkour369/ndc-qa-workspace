# FLOW-V2-RI-PW-15 - FLOW-V2-RI-PW-15 - Pairwise 15: class downgrade (Bus->Eco), 1 ADT + 1 INF, round trip, whole PNR

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-PW-15; #66441 bug patterns: -
- **Verdict: BLOCKED**
- no Reshop offer matches the wanted Economy offer for the Business booking
- PNRs: OXWWLL (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 4085 | 2bb5c4d8-1a7f-4eb1-ae45-d825c4d7358b | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5669 | f2ee527e-47b0-4b6b-b70d-c29e8184fece | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 176 | bff0b674-6438-444d-b403-57a2d6d38dcc | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 44597 | ee6f5166-6c97-4928-9e56-86effa7911a2 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11477 | da97ef0d-854c-496c-a25c-d1e7b4614742 | 05_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 11772 | eaf283d2-d649-4cea-b33c-a3d00edabf1b | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4018 | e614420b-ca43-41cb-ac19-328a064704e5 | 07_Eligibility_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 14875 | 96d304c8-0c4d-4d88-81c2-a5bf340636ef | 08_Reshop_req_res.json |

## Observations

- offer 9860 AED BUSINESS I FALCON GOLD SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00 | GF504 BAH-DXB 2027-01-20T09:40:00
- PNR OXWWLL / gdsPNR "" (Book, UAE); tickets GF-722137052704(Booked), GF-722137052705(Booked)
- BLOCKED: no Reshop offer matches the wanted Economy offer for the Business booking
- cleanup OXWWLL: Void 200 cid 97360f8d-6857-426f-ae23-24b551d5f178 ["722137052704:Voided","722137052705:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
