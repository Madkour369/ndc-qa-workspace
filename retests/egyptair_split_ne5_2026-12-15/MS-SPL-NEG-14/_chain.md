# MS-SPL-NEG-14 - Very long or special-character paxId is rejected without a server error and is not echoed back

- Run: 2026-12-15T12:11:46.601Z -> 2026-12-15T12:13:08.975Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Validation; type: Boundary
- **Verdict: FAIL**
- Reshop_SpecialCharPaxId 200, Reshop_LongPaxId 200
- PNRs: ZJFLIJ (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | special/long paxId rejected without a 5xx (79704) | FAIL | HTTP 200 | 7c158d47-b794-4b03-a481-6e7b965d39cf |
| 2 | the sent paxId is not echoed back in the response (80806) | PASS | reflected: false | 7c158d47-b794-4b03-a481-6e7b965d39cf |
| 3 | special/long paxId rejected without a 5xx (79704) | FAIL | HTTP 200 | 3e74e660-52ae-4ad7-8a46-b80250679808 |
| 4 | the sent paxId is not echoed back in the response (80806) | PASS | reflected: false | 3e74e660-52ae-4ad7-8a46-b80250679808 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 5529 | d01b8d89-d599-40f0-a090-dc096aaa6cc4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 2058 | 355ea4f5-ca72-42a3-986a-3d83b8cbecdb | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 720 | db557ff1-82ae-4c35-b252-ae4d122949b2 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 26904 | adce4f63-0c93-487f-a4ce-83759d674775 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11479 | ce188510-96d5-4ba6-9668-3c3cf98b3f25 | 05_Retrieve_req_res.json |
| 6 | Reshop_SpecialCharPaxId | POST api/v2/Reissue/Reshop | 200 | 8753 | 7c158d47-b794-4b03-a481-6e7b965d39cf | 06_Reshop_SpecialCharPaxId_req_res.json |
| 7 | Reshop_LongPaxId | POST api/v2/Reissue/Reshop | 200 | 7669 | 3e74e660-52ae-4ad7-8a46-b80250679808 | 07_Reshop_LongPaxId_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJFLIJ gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758650(Booked)","PAX3":"772453758651(Booked)"}
- cleanup ZJFLIJ: Void 200 cid 193f17f6-7d1c-445d-a795-71994478626f ; after: Retrieve 409 => VOIDED/CANCELLED
