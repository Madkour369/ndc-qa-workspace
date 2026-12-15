# ADO #81032 - [Eligibility] Wrong PNR and booking token pair is accepted

- Retest date: 2026-12-13, environment ne6 (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier EgyptAir, selector EGY
- **Verdict: FAIL (as designed per dev)**
- Mismatched pairs -> HTTP 200 / 200 (accepted, isChangeable=true/true); control 200; invalid token 400
- PNRs: Z8HFO5 (voided), Z8ITBJ (voided)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | A_Search | POST api/v2/FlightSearch/Search | 200 | c4b50b4b-f574-459d-a184-c0657baf6599 | 01_A_Search_req_res.json |
| 2 | A_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 03a189f4-7283-416e-bb28-7bfd7b05e86f | 02_A_FareConfirm_req_res.json |
| 3 | A_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 00b44396-466a-4d1e-8a3d-d5fef42edc4e | 03_A_AddPassengerDetails_req_res.json |
| 4 | A_Book | POST api/v2/FlightBooking/Book | 200 | 5a94b4e5-ec71-4861-986b-ece92a44c24d | 04_A_Book_req_res.json |
| 5 | A_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 3b1ba74b-6533-45e1-befd-c19de1c05bfc | 05_A_Retrieve_req_res.json |
| 6 | B_Search | POST api/v2/FlightSearch/Search | 200 | 066a5336-bf8f-4a09-8365-3f4e8ef9af5e | 06_B_Search_req_res.json |
| 7 | B_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 90429795-aee3-4988-9224-9b67531bd406 | 07_B_FareConfirm_req_res.json |
| 8 | B_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 7c0fa926-7468-49a6-98d0-d976635110ed | 08_B_AddPassengerDetails_req_res.json |
| 9 | B_Book | POST api/v2/FlightBooking/Book | 200 | cb0c499b-0361-49cb-9d50-3ec494eea8a2 | 09_B_Book_req_res.json |
| 10 | B_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 67610bfb-2604-4d14-9279-837d4dee06e7 | 10_B_Retrieve_req_res.json |
| 11 | Eligibility_PnrA_TokenB | POST api/v2/Reissue/Eligibility | 200 | 35378dca-46d7-467c-aaa9-8cc2daff5364 | 11_Eligibility_PnrA_TokenB_req_res.json |
| 12 | Eligibility_PnrB_TokenA | POST api/v2/Reissue/Eligibility | 200 | 8aba3380-bd1f-4d22-be5a-bede9e595c4a | 12_Eligibility_PnrB_TokenA_req_res.json |
| 13 | Eligibility_Control_PnrA_TokenA | POST api/v2/Reissue/Eligibility | 200 | 6eab6909-1df4-4cdf-ac05-eabe47e08d3c | 13_Eligibility_Control_PnrA_TokenA_req_res.json |
| 14 | Eligibility_PnrA_InvalidToken | POST api/v2/Reissue/Eligibility | 400 | d2c045e5-afdb-4254-85d2-cd9ec8eaf6c3 | 14_Eligibility_PnrA_InvalidToken_req_res.json |

## Observations

- A_booked offer 11369 EGP: MS905 CAI-DXB 2027-01-12T13:45:00
- A_PNR Z8HFO5 / gdsPNR 
- B_booked offer 11369 EGP: MS905 CAI-DXB 2027-01-13T13:45:00
- B_PNR Z8ITBJ / gdsPNR 
- PNR A + token B: HTTP 200 {"isChangeable":true}
- PNR B + token A: HTTP 200 {"isChangeable":true}
- Control A/A: HTTP 200 {"isChangeable":true}
- PNR A + invalid token: HTTP 400 {"Status":400,"TransactionId":"d2c045e5-afdb-4254-85d2-cd9ec8eaf6c3","ErrorCode":"NDC-INT-TEC-A0001","ErrorMessage":"Invalid request. Please check the request parameters and try ag
- Developer resolution (ADO comment 2026-12-09, commit 38ff93858): EgyptAir Eligibility ignores the request PNR and identifies the order by bookingToken; a token with no order returns 409.
- cleanup Z8HFO5: Void 200 cid d81cc790-e289-46da-8b43-3d3b984b0484; tickets after: none; bookingStatus undefined => VOIDED
- cleanup Z8ITBJ: Void 200 cid a2a8ac14-23ad-48be-8e94-4f845e75d655; tickets after: none; bookingStatus undefined => VOIDED
