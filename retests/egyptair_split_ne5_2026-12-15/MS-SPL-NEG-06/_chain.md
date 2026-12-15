# MS-SPL-NEG-06 - Blank or empty-string paxId is rejected

- Run: 2026-12-15T12:20:06.251Z -> 2026-12-15T12:21:22.964Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Validation; type: Negative
- **Verdict: FAIL**
- Reshop_EmptyStringPaxId 200, Reshop_BlankPaxId 200
- PNRs: ZJGVNX (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | empty-string paxId rejected (79671) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT | 90261ecb-f21e-4b5e-9b68-2735475cefae |
| 2 | blank paxId rejected (79671) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT | 20f47454-5706-4814-979d-6099aa7d9f92 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1586 | 9ff58ca7-5e1c-497a-8f8d-573655705f96 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1192 | 1e5d68e1-cece-4f92-90c0-92462df28824 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 207 | 0f436aaa-2a7e-4aba-ae66-7dc53a0f58cc | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 29144 | bf239340-cbf0-4c9d-8f45-bbc3bcf96e69 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7999 | 1849b963-c643-478c-809c-299683554dc1 | 05_Retrieve_req_res.json |
| 6 | Reshop_EmptyStringPaxId | POST api/v2/Reissue/Reshop | 200 | 8066 | 90261ecb-f21e-4b5e-9b68-2735475cefae | 06_Reshop_EmptyStringPaxId_req_res.json |
| 7 | Reshop_BlankPaxId | POST api/v2/Reissue/Reshop | 200 | 7772 | 20f47454-5706-4814-979d-6099aa7d9f92 | 07_Reshop_BlankPaxId_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJGVNX gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758754(Booked)","PAX3":"772453758755(Booked)"}
- cleanup ZJGVNX: Void 200 cid ebc9efa4-4598-4b22-bb6d-05077566a104 ; after: Retrieve 409 => VOIDED/CANCELLED
