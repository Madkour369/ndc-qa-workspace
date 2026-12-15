# ADO #82991 - [Retrieve after Exchange] After a second exchange the first penalty EMD disappears and the total is short

- Retest date: 2026-12-13, environment ne6 (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier EgyptAir, selector EGY
- **Verdict: PASS**
- EMDs after exch1 [774556365902] -> after exch2 [774556365902,774556365903] (first kept: true); totalAncillariesAmount 2000 -> 4000; total 9134 -> 11263 -> 13392
- PNRs: Z8JY8Y (STILL ACTIVE)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 409a0fdc-7276-4db8-9641-a9c84963e7f6 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 660c147a-4d43-4169-9fcc-67c10d96a65f | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 19ee79dc-0f34-4335-89b9-f46a20a9b6bd | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 63335929-6c5f-4b0a-b083-774151d4db2f | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 573c867c-8306-4a62-9c2f-f49d8064b460 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 2105d23c-d226-474b-8367-ead112043b5b | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | facb7342-e05c-4a82-8866-30234d81896f | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 3eb1d0cb-0784-4fbf-b4c7-d7e69dc4487c | 08_Reprice_req_res.json |
| 9 | Exchange | POST api/v2/Reissue/Exchange | 200 | cd46bb34-9409-4480-9b0b-2cada362d0b9 | 09_Exchange_req_res.json |
| 10 | Retrieve_AfterExchange1 | POST api/v2/FlightBooking/Retrieve | 200 | 39b90d6b-4518-423d-8db9-86fc5042fb6f | 10_Retrieve_AfterExchange1_req_res.json |
| 11 | Second_Eligibility | POST api/v2/Reissue/Eligibility | 200 | 48efd3c6-1060-4349-bcfd-45c2b75af0b6 | 11_Second_Eligibility_req_res.json |
| 12 | Second_Reshop | POST api/v2/Reissue/Reshop | 200 | c0078330-b8ea-4a74-b9a5-15f5377e740a | 12_Second_Reshop_req_res.json |
| 13 | Second_Reprice | POST api/v2/Reissue/Reprice | 200 | 16031590-1f31-4794-bd43-5e64733d7b10 | 13_Second_Reprice_req_res.json |
| 14 | Second_Exchange | POST api/v2/Reissue/Exchange | 200 | 781fa834-fad0-494d-b93e-ef16dd008996 | 14_Second_Exchange_req_res.json |
| 15 | Retrieve_AfterExchange2 | POST api/v2/FlightBooking/Retrieve | 200 | 89259583-d4d4-4778-a263-3830611402ff | 15_Retrieve_AfterExchange2_req_res.json |

## Observations

- booked offer 9134 EGP: MS673 CAI-JED 2027-01-08T01:05:00
- PNR Z8JY8Y / gdsPNR 
- Before exchange: total 9134 = base 1658 + tax 7476 + ancillaries 0
- After exchange 1: total 11263 = base 1658 + tax 7605 + ancillaries 2000; EMDs 774556365902; Exchange1 totalPayable undefined
- After exchange 2: total 13392 = base 1658 + tax 7734 + ancillaries 4000; EMDs 774556365902,774556365903; emdTickets {"PAX2":[{"emdTicketNumber":"774556365902","connectedTicketNumber":"772453758460","issueDate":"2026-12-13T00:00:00","ticketStatus":"None","segmentRefIds":[]},{"emdTicketNumber":"774556365903","connectedTicketNumber":"772453758461","issueDate":"2026-12-13T00:00:00","ticketStatus":"None","ancillaryCode":"PENF_1","serviceCode":"PENF","segmentRefIds":[]}]}
- cleanup Z8JY8Y: Void 409 cid c002264c-ac6d-4bc0-b434-888cfef5e72b; tickets after: MS-772453758461(Booked); bookingStatus Booked => STILL ACTIVE {"Status":409,"TransactionId":"c002264c-ac6d-4bc0-b434-888cfef5e72b","ErrorCode":"NDC-INT-SUP-A0002","ErrorMessage":"An external technical issue occurred. Please contact the supplier.","Context":[{"Name":"400","Value":"Error occurred while getting re
