# 79583_TC-RESHOP-POS-11 - TC-RESHOP-POS-11 - A connecting booking can be reissued to a direct flight and a direct booking to a connection

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Positive; #66441 test cases: TC-RESHOP-POS-11; #66441 bug patterns: -
- **Verdict: PASS**
- connecting->direct HTTP 200; direct->connecting HTTP 200
- PNRs: SJBXSH (STILL ACTIVE), SIYRAE (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052475(Booked) |
| 2 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052592 / exchange 722137052475 |
| 3 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-BAH 2027-01-20; have DXB-BAH 2027-01-20 |
| 4 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052475 / exchange 722137052475 |
| 5 | Exchange | Positive | Exchange HTTP 200 | PASS | HTTP 200 null-722137052484(Booked) |
| 6 | Exchange | Response field | new ticket numbers issued (different from the original) | PASS | before 722137052477 / exchange 722137052484 |
| 7 | Retrieve | Integration | Retrieve shows the new itinerary | PASS | HTTP 200; want DXB-CAI 2027-01-20; have DXB-CAI 2027-01-20 |
| 8 | Retrieve | Integration | Retrieve lists the tickets returned by Exchange | PASS | retrieve 722137052484 / exchange 722137052484 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | A_Search | POST api/v2/FlightSearch/Search | 200 | 2233 | 20ef44a9-ed15-4089-b42f-1fba6403621f | 01_A_Search_req_res.json |
| 2 | A_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5200 | 9006c5f3-b339-4f2c-abfd-03cc8f510eb0 | 02_A_FareConfirm_req_res.json |
| 3 | A_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 157 | 409faf79-dcde-42aa-9681-ae8999728737 | 03_A_AddPassengerDetails_req_res.json |
| 4 | A_Book | POST api/v2/FlightBooking/Book | 200 | 43673 | 2e7bd53f-8708-4a8f-bb6d-f47436a1a3d8 | 04_A_Book_req_res.json |
| 5 | A_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8916 | 3f44a328-aeea-4c9f-acec-ef0190878ebc | 05_A_Retrieve_req_res.json |
| 6 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9825 | 12c9fe05-20a7-45a7-ba8b-932e74242ff0 | 06_Retrieve_BeforeReissue_req_res.json |
| 7 | A_Reshop | POST api/v2/Reissue/Reshop | 200 | 9762 | a6711a2f-bd2c-480b-9e87-8b72226bcce8 | 07_A_Reshop_req_res.json |
| 8 | A_Reprice | POST api/v2/Reissue/Reprice | 200 | 8374 | 19790cea-00e6-467c-90a7-f8b82722f4b1 | 08_A_Reprice_req_res.json |
| 9 | A_Exchange | POST api/v2/Reissue/Exchange | 200 | 36399 | d322910f-fbd7-4f2b-b1c6-f7dd5341c9ce | 09_A_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 10928 | f055161d-3281-41a1-ace2-4b757e0846d2 | 10_Retrieve_AfterExchange_req_res.json |
| 11 | B_Search | POST api/v2/FlightSearch/Search | 200 | 1486 | 066a9f2d-dda0-4125-8a2e-406e1c8fb1dd | 11_B_Search_req_res.json |
| 12 | B_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5068 | 979b71a5-b9e2-406a-a44e-3874b48c4ebc | 12_B_FareConfirm_req_res.json |
| 13 | B_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 164 | 96957dd0-1365-43bc-aeec-215c1b91a93f | 13_B_AddPassengerDetails_req_res.json |
| 14 | B_Book | POST api/v2/FlightBooking/Book | 200 | 42464 | 075ad98c-9a8c-4e06-b8b2-91a91fa185db | 14_B_Book_req_res.json |
| 15 | B_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10487 | 90275232-a258-4d93-b6cf-4d5a8ae8c2b3 | 15_B_Retrieve_req_res.json |
| 16 | Retrieve_BeforeReissue | POST api/v2/FlightBooking/Retrieve | 200 | 9725 | 324a3ed8-51c0-41bb-8ce1-c93b2b05a30c | 16_Retrieve_BeforeReissue_req_res.json |
| 17 | B_Reshop | POST api/v2/Reissue/Reshop | 200 | 13726 | 9772090f-f35f-4c11-b84b-ac7008d85672 | 17_B_Reshop_req_res.json |
| 18 | B_Reprice | POST api/v2/Reissue/Reprice | 200 | 9063 | 8c525942-d379-4502-8ab9-30e6492245dd | 18_B_Reprice_req_res.json |
| 19 | B_Exchange | POST api/v2/Reissue/Exchange | 200 | 34267 | 2d1f5cc1-e3bb-43a1-a0d1-ce34eadf1aba | 19_B_Exchange_req_res.json |
| 20 | Retrieve_AfterExchange | POST api/v2/FlightBooking/Retrieve | 200 | 9938 | d4e7efda-353f-47aa-b08b-2119faffcbce | 20_Retrieve_AfterExchange_req_res.json |

## Observations

- A_offer 1290 AED ECONOMY S ECONOMY SMART canBeHeld true: GF513 DXB-BAH 2027-01-13T23:35:00 | GF79 BAH-CAI 2027-01-14T01:05:00
- A_PNR SJBXSH / gdsPNR "" (Book, UAE); tickets GF-722137052592(Booked)
- B_offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- B_PNR SIYRAE / gdsPNR "" (Book, UAE); tickets GF-722137052477(Booked)
- cleanup SJBXSH: Void n/a cid - ; Retrieve after: HTTP 200; STILL ACTIVE
- cleanup SIYRAE: first Void 409 (cid e7a0a01c-2cf9-46fd-bb60-e7f8820debd4), retry after 20 s 409 (cid 8c43a01a-d3e7-4c1e-9e0b-5e3945450b4c)
- cleanup SIYRAE: Void 409 cid 8c43a01a-d3e7-4c1e-9e0b-5e3945450b4c ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
