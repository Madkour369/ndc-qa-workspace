# 79620_TC-RESHOP-SEC-11 - TC-RESHOP-SEC-11 - Duplicate JSON keys (parameter pollution) never reach another booking

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-RESHOP-SEC-11; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 403: Requested PNR/OrderID does not match with the BookingID
- PNRs: OZEKIC (voided/cancelled), OYYSSA (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | duplicate pnr key (A then B, token of A): rejected, never served for booking B | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 403: Requested PNR/OrderID does not match with the BookingID; 0 offers; a 200 here means the last key (B's pnr) was combined with A's token |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | A_Search | POST api/v2/FlightSearch/Search | 200 | 1375 | 418b8fc6-a0c3-4b61-92c8-e61afd3328f6 | 01_A_Search_req_res.json |
| 2 | A_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5466 | 03af92fc-e49b-4d39-b127-c5a4aeed5e46 | 02_A_FareConfirm_req_res.json |
| 3 | A_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 168 | 2b0d67a4-904f-417c-9b91-b5b3edcf6155 | 03_A_AddPassengerDetails_req_res.json |
| 4 | A_Book | POST api/v2/FlightBooking/Book | 200 | 43719 | 401c4e83-26ce-4a09-a4f1-958a80bf6a8d | 04_A_Book_req_res.json |
| 5 | A_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9306 | f3a8342a-248b-4587-bf27-15325fdc09a0 | 05_A_Retrieve_req_res.json |
| 6 | B_Search | POST api/v2/FlightSearch/Search | 200 | 2527 | 013da329-bc19-4b58-9e1a-3a73cb60a0ef | 06_B_Search_req_res.json |
| 7 | B_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5036 | cfb83822-6ce4-4977-843c-bb023c8ff63b | 07_B_FareConfirm_req_res.json |
| 8 | B_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 173 | 97692ad2-4082-4c78-9cff-6712a95bbe27 | 08_B_AddPassengerDetails_req_res.json |
| 9 | B_Book | POST api/v2/FlightBooking/Book | 200 | 43954 | 3d17bf6b-7b57-486d-a286-461e095bec42 | 09_B_Book_req_res.json |
| 10 | B_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10596 | db19de7a-708f-4143-bc8e-427153b04115 | 10_B_Retrieve_req_res.json |
| 11 | Reshop_DuplicatePnrKey_A_then_B | POST api/v2/Reissue/Reshop | 409 | 2989 | 46565f4b-b981-40d7-ba3a-30fc5d98adaf | 11_Reshop_DuplicatePnrKey_A_then_B_req_res.json |

## Observations

- A_offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- A_PNR OZEKIC / gdsPNR "" (Book, UAE); tickets GF-722137052596(Booked)
- B_offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- B_PNR OYYSSA / gdsPNR "" (Book, UAE); tickets GF-722137052480(Booked)
- cleanup OZEKIC: Void 200 cid fed13343-2edd-444f-b507-6b6a9e96c0ad ["722137052596:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup OYYSSA: Void 200 cid 5ec933e6-f348-4848-93b0-9076ce6b672e ["722137052480:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
