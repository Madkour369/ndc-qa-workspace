# EgyptAir / PAXID - Reshop with special-character paxIds reflected in errors (source 74909 AJet, 80806 OmanAir)

- Run 2026-12-08 on https://ndc-integration-stg-ne-4.azurewebsites.net/ (supplier EgyptAir, selector EGY)
- **Verdict: FAIL**
- PNRs: YEPZEK

## Checks

| Check | Source bug(s) | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| RESHOP-PAXID-SQL | 74909, 80806 | FAIL | HTTP 200; value reflected: false; {"responseId":"94f7971a-e131-451c-8f04-cfaaf889c3d1","supplier":"EgyptAir","journeys":{"FLT1-1":{"origin":"CAI","destination":"DXB","numberOfStops":0,"segmentRefIds":["SEG4"]},"FLT1-2":{"origin":"CAI","destination":"DXB","numberOfStops":0,"segmentRefIds":["SEG (regraded: nothing is reflected, which is good; FAIL because an unknown paxId is accepted with HTTP 200 and offers instead of being rejected - TC 80133; AmadeusNDC rejects the same request with 409) | b1e3b1bb-cb67-4e96-bd4e-b160d76d6e22 |
| RESHOP-PAXID-HTML | 74909, 80806 | FAIL | HTTP 200; value reflected: false; {"responseId":"7f5bcdf4-7f19-4812-85ce-091b2489a06d","supplier":"EgyptAir","journeys":{"FLT1-1":{"origin":"CAI","destination":"DXB","numberOfStops":0,"segmentRefIds":["SEG4"]},"FLT1-2":{"origin":"CAI","destination":"DXB","numberOfStops":0,"segmentRefIds":["SEG (regraded: nothing is reflected, which is good; FAIL because an unknown paxId is accepted with HTTP 200 and offers instead of being rejected - TC 80133; AmadeusNDC rejects the same request with 409) | d5ef131d-db26-480a-99d3-f00ea27e0280 |
| RESHOP-PAXID-LONG600 | 74909, 80806 | FAIL | HTTP 200; value reflected: false; {"responseId":"ce4f03b7-bc2f-493b-bccd-4a92f97f6759","supplier":"EgyptAir","journeys":{"FLT1-1":{"origin":"CAI","destination":"DXB","numberOfStops":0,"segmentRefIds":["SEG4"]},"FLT1-2":{"origin":"CAI","destination":"DXB","numberOfStops":0,"segmentRefIds":["SEG (regraded: nothing is reflected, which is good; FAIL because an unknown paxId is accepted with HTTP 200 and offers instead of being rejected - TC 80133; AmadeusNDC rejects the same request with 409) | b2c83dba-e7cf-4c02-863d-5089680eb85d |

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 7f396855-9d58-443a-aa3c-cd000f00ec17 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5f347cda-8e54-49dd-8fea-ed8c15f94f6a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 3dc9ff73-ee01-446d-9085-10813acbd5da | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 8df20ce9-0ac2-40a0-a0b7-08dcb0177078 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7769a22b-a408-4a4c-8034-de3f954f4cfe | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | efa217f0-d76b-4dc7-a10d-1fe6bdd4795f | 06_Eligibility_req_res.json |
| 7 | Reshop_PaxId_Sql | POST api/v2/Reissue/Reshop | 200 | b1e3b1bb-cb67-4e96-bd4e-b160d76d6e22 | 07_Reshop_PaxId_Sql_req_res.json |
| 8 | Reshop_PaxId_Html | POST api/v2/Reissue/Reshop | 200 | d5ef131d-db26-480a-99d3-f00ea27e0280 | 08_Reshop_PaxId_Html_req_res.json |
| 9 | Reshop_PaxId_Long600 | POST api/v2/Reissue/Reshop | 200 | b2c83dba-e7cf-4c02-863d-5089680eb85d | 09_Reshop_PaxId_Long600_req_res.json |

## Observations

- booked offer: MS905 CAI-DXB 2027-01-07T13:45:00 (11321 EGP)
- PNR YEPZEK / gdsPNR -
- cleanup YEPZEK: void 200 cid f34696c1-793d-4934-ade9-7218b0cb710c; after: no tickets (retrieve 409) => VOIDED
