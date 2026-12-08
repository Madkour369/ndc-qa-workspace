# EgyptAir / LOWER - Reshop with lowercase airport codes (source 75239 AJet, 69131 Aegean)

- Run 2026-12-08 on https://ndc-integration-stg-ne-4.azurewebsites.net/ (supplier EgyptAir, selector EGY)
- **Verdict: PASS**
- PNRs: YEPOC2

## Checks

| Check | Source bug(s) | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| RESHOP-LOWERCASE | 75239, 69131 | PASS | uppercase 200/16 offers; lowercase 200/16 offers  | d713e23b-d7b5-4d8e-bcf0-cfe41da18372 |

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 01cc467f-ffec-4f04-a36f-df04f5e4f0dc | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 6af57f05-f8b6-46a9-b878-495451a67d7e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 6ade46ef-1dc3-4bed-8c45-bdcc10cb215e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 3df9b880-a488-45af-9e47-57c5d1f4138b | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 5c58a62c-dc8f-4550-85ac-5d383e03799f | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | c1cc3ebe-d144-43ff-af1f-81cd7fbd420b | 06_Eligibility_req_res.json |
| 7 | Reshop_Uppercase | POST api/v2/Reissue/Reshop | 200 | cd2ca466-2152-4383-88f1-ec1075293945 | 07_Reshop_Uppercase_req_res.json |
| 8 | Reshop_Lowercase | POST api/v2/Reissue/Reshop | 200 | d713e23b-d7b5-4d8e-bcf0-cfe41da18372 | 08_Reshop_Lowercase_req_res.json |

## Observations

- booked offer: MS905 CAI-DXB 2027-01-07T13:45:00 (11321 EGP)
- PNR YEPOC2 / gdsPNR -
- cleanup YEPOC2: void 200 cid e921d1b2-f721-45c9-ae67-e1f6bd6f0157; after: no tickets (retrieve 409) => VOIDED
