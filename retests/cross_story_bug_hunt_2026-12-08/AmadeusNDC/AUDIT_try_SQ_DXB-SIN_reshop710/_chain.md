# AmadeusNDC / AUDIT - Response-contract audit of a full 1-ADT reissue chain

- Run 2026-12-08 on https://ndc-integration-stg-ne-7.azurewebsites.net/ (supplier AmadeusNDC, selector EGY)
- **Verdict: BLOCKED** - Reshop 409 with 0 offers: {"Status":409,"TransactionId":"f380831b-3f22-4fcc-b1d9-41210140f1df","ErrorCode":"NDC-INT-UNC-Z9999","ErrorMessage":"NDC-INT-UNC-Z9999","Context":[{"Name":"710","Value":"NO CFF INFO FOUND FOR THE FIRST BOUND BASED ON THE PROVIDED CABIN CODES"}],"Orig
- PNRs: 5PKZYI

## Checks

| Check | Source bug(s) | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| RETRIEVE-TICKETINGDATE | 77848 | PASS | Retrieve before reissue ticketingDate="2026-12-08T00:00:00" | 9b5247a7-f525-4b5d-b47f-1de32c307779 |

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 6c464561-7fc7-471e-ba86-d15b340d266e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 063468ad-8ee4-4ec1-9fdb-e357fdc21da0 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | d3df8c84-4289-423d-96d8-ed0e76285dfd | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | a02fb57d-9c13-414c-a07f-794c26dfaa64 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9b5247a7-f525-4b5d-b47f-1de32c307779 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | c2a6852c-e766-4ca7-94fd-52cd22a6e650 | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 409 | f380831b-3f22-4fcc-b1d9-41210140f1df | 07_Reshop_req_res.json |

## Observations

- booked offer: SQ495 DXB-SIN 2027-01-07T19:50:00 (30649 EGP)
- PNR 5PKZYI / gdsPNR 8AIRAR
- Eligibility 200 {"isChangeable":true,"isSplitSupported":false}
- cleanup 5PKZYI: void 200 cid 5dac0f98-1c84-4b4a-a7bb-87da993a4860; after: no tickets (retrieve 409) => VOIDED
