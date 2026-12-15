# AC-BUG-09 - responseId of one Reshop accepted with an offerId from another booking's Reshop

- Retest date: 2026-12-13, environment ne4 Container App (https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier AirCairo, selector EGY
- **Verdict: FAIL**
- Reprice responseId A + offerId B → HTTP 200; control A/A → HTTP 200
- PNRs: 94KLSD (voided), 94JAO7 (voided)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | A_Search | POST api/v2/FlightSearch/Search | 200 | c20a3b20-68f7-414a-a2fa-5a2c76a24c79 | 01_A_Search_req_res.json |
| 2 | A_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | ab0ae4c1-6eef-4f67-bc12-7888b2a55b8d | 02_A_FareConfirm_req_res.json |
| 3 | A_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 75dc1b24-9d27-47ec-9e08-51eb732f4a06 | 03_A_AddPassengerDetails_req_res.json |
| 4 | A_Book | POST api/v2/FlightBooking/Book | 200 | 18d1e12b-b2e9-4dd2-b8f9-845de69687c0 | 04_A_Book_req_res.json |
| 5 | A_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 81f53e26-ebb8-4fa9-9028-977bbb18bc0e | 05_A_Retrieve_req_res.json |
| 6 | B_Search | POST api/v2/FlightSearch/Search | 200 | d6015462-8667-4391-8307-1016f6c183b5 | 06_B_Search_req_res.json |
| 7 | B_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5a7b4d53-4fad-4fc5-96f6-cbd4afb6af12 | 07_B_FareConfirm_req_res.json |
| 8 | B_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | b684297a-2796-4a8a-808f-93169925e9d4 | 08_B_AddPassengerDetails_req_res.json |
| 9 | B_Book | POST api/v2/FlightBooking/Book | 200 | 47a6f726-3938-408d-86ea-ee1f982b0387 | 09_B_Book_req_res.json |
| 10 | B_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 90b7a8ce-39da-40f2-8d08-79b1fa02860c | 10_B_Retrieve_req_res.json |
| 11 | A_Eligibility | POST api/v2/Reissue/Eligibility | 200 | 248c6b67-c633-408e-8b75-33f275fcdaac | 11_A_Eligibility_req_res.json |
| 12 | A_Reshop | POST api/v2/Reissue/Reshop | 200 | f79699f9-14d6-4987-ba56-43b12d38993e | 12_A_Reshop_req_res.json |
| 13 | B_Eligibility | POST api/v2/Reissue/Eligibility | 200 | a20bcdc4-c818-489b-87d3-2bdb9f9815dd | 13_B_Eligibility_req_res.json |
| 14 | B_Reshop | POST api/v2/Reissue/Reshop | 200 | dbed655a-5819-4279-8ac2-46dc6d86f57b | 14_B_Reshop_req_res.json |
| 15 | Reprice_ResponseIdA_OfferIdB | POST api/v2/Reissue/Reprice | 200 | 0e1ab31c-a57b-48e3-92c1-44074d3f1d51 | 15_Reprice_ResponseIdA_OfferIdB_req_res.json |
| 16 | Reprice_Control_A_A | POST api/v2/Reissue/Reprice | 200 | 2070c1cb-cd58-4e73-ab4b-d227d5dcab03 | 16_Reprice_Control_A_A_req_res.json |

## Observations

- A_booked offer 8882.8 EGP ECONOMY S PROMO: SM479 CAI-JED 2027-01-12T22:40:00
- A_PNR 94KLSD / gdsPNR 
- B_booked offer 7882.8 EGP ECONOMY W PROMO: SM479 CAI-JED 2027-01-13T22:40:00
- B_PNR 94JAO7 / gdsPNR 
- cleanup 94KLSD: Void 200 cid c1cd4244-e32e-421a-85f8-66c50041c669; tickets after: none; VOIDED
- cleanup 94JAO7: Void 200 cid 39015869-55e1-4fa3-8de4-0bf870f9f753; tickets after: none; VOIDED
