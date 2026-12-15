# 79449_TC-EXCHANGE-NEG-05 - TC-EXCHANGE-NEG-05 - Repriced ids from an earlier Reshop are handled after a newer Reshop on the same PNR

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-EXCHANGE-NEG-05; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OPEBEC (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Negative | stale repriced ids: either rejected, or exchanged exactly to the repriced (D+37) offer | PASS | HTTP 200; exchanged to GF0501 DXB-BAH 2027-01-20T07:45:00 |
| 2 | Exchange | Negative | exchanged itinerary is the repriced D+37 offer | PASS | 501@2027-01-20T07:45 / 501@2027-01-20T07:45 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1313 | 8448065d-c95a-4ac5-8654-d99a0e99a2b3 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5112 | a810010f-ee8b-4c9b-8ced-ee0d0cf0e40b | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 176 | 2c12414c-46d0-44ef-b1e2-fe56e4ab5779 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40721 | df09b63b-938d-4126-974a-8f464a1dbef2 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12074 | bcb6e8a2-df64-4cf0-836a-246f25bf823e | 05_Retrieve_req_res.json |
| 6 | Reshop_1_D+37 | POST api/v2/Reissue/Reshop | 200 | 10573 | 0dfd79b8-aaec-431b-b1e3-580a9fe6710a | 06_Reshop_1_D+37_req_res.json |
| 7 | Reprice_1 | POST api/v2/Reissue/Reprice | 200 | 8059 | ae38b1a4-f9fe-4275-9ae8-481aae658521 | 07_Reprice_1_req_res.json |
| 8 | Reshop_2_D+41 | POST api/v2/Reissue/Reshop | 200 | 11919 | 5d11fa4f-6925-437c-8956-a79520abb833 | 08_Reshop_2_D+41_req_res.json |
| 9 | Exchange_Reprice1_after_Reshop2 | POST api/v2/Reissue/Exchange | 200 | 32966 | 28ed9717-3fc7-487e-8a01-8612ca6c96b5 | 09_Exchange_Reprice1_after_Reshop2_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OPEBEC / gdsPNR "" (Book, UAE); tickets GF-722137052250(Booked)
- cleanup OPEBEC: first Void 409 (cid 2921f35a-e7c0-40fd-a812-86154e96fb92), retry after 20 s 409 (cid 95cbbe65-e801-4ad6-b733-9b91c378cece)
- cleanup OPEBEC: Void 409 cid 95cbbe65-e801-4ad6-b733-9b91c378cece ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | Unknown: Error description not available
