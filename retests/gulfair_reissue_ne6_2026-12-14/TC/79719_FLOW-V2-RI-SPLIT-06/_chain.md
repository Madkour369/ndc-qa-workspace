# 79719_FLOW-V2-RI-SPLIT-06 - FLOW-V2-RI-SPLIT-06 - A whole-booking reissue without paxIds is unchanged by the split feature

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: FLOW-V2-RI-SPLIT-06; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: SLNVFC (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Positive | isChangeable = true | PASS | HTTP 200 {"isChangeable":true} |
| 2 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052907(Booked), null-722137052810(Booked), null-722137052908(Booked) |
| 3 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052802,722137052803,722137052804 / exchange 722137052907,722137052810,722137052908 |
| 4 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 5 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052907,722137052810,722137052908 / exchange 722137052907,722137052810,722137052908 |
| 6 | Exchange | Positive | all three passengers reissued on the same PNR | PASS | pnr SLNVFC; before {"PAX1":"722137052802","PAX2":"722137052803","PAX3":"722137052804"} after {"PAX1":"722137052907","PAX2":"722137052810","PAX3":"722137052908"} |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1545 | 31b8b967-b213-47a1-b56b-f2e238d41cae | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5226 | 340836fe-4d2e-4088-9f77-89a768972308 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 226 | 1e514fd4-244b-4f63-ad88-0ed8c3d75e22 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 46273 | b9e8ba30-ac9a-422b-a79a-c30a90c152a8 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12297 | 9bd8d35a-153d-4199-94e9-8e0b0be82235 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 5175 | 5ef11202-f53e-4fe3-adab-b3fdbf333427 | 06_Eligibility_req_res.json |
| 7 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 10567 | ad849329-4c64-4bbc-910c-b90710aab536 | 07_Retrieve_BeforeReissue_req_res.json |
| 8 | Reshop | POST api/v2/Reissue/Reshop | 200 | 13196 | b63afe5d-1237-458a-9090-dc40da9b65b5 | 08_Reshop_req_res.json |
| 9 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9382 | 71a59c95-41b9-4721-95bc-c61027f2bb1f | 09_Reprice_req_res.json |
| 10 | Exchange | POST api/v2/Reissue/Exchange | 200 | 38064 | 13c8a442-65e9-4f46-8fb8-579125cfed43 | 10_Exchange_req_res.json |
| 11 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 9351 | 6a87069f-f50d-4a90-ac68-bc4b9bb4ec75 | 11_Retrieve_AfterExchange_req_res.json |
| 12 | Retrieve_Final | POST api/v2/FlightBooking/Retrieve | 200 | 10280 | 6fd255dd-ca5b-428e-9afb-ba70c234eef5 | 12_Retrieve_Final_req_res.json |

## Observations

- offer 2760 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR SLNVFC / gdsPNR "" (Book, UAE); tickets GF-722137052802(Booked), GF-722137052803(Booked), GF-722137052804(Booked)
- cleanup SLNVFC: first Void 409 (cid 524de87e-8e16-441a-ba4b-254f5df6444f), retry after 20 s 409 (cid 0b734349-27c1-400b-8dde-db9e402ffda1)
- cleanup SLNVFC: Void 409 cid 0b734349-27c1-400b-8dde-db9e402ffda1 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
