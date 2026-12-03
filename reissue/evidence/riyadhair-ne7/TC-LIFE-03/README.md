# TC-LIFE-03 (INFERRED)

seat lost its seat number in the reissue. Before the Exchange, Retrieve has passengersSelectedSeats 14A (1437.5 SAR) and totalSelectedSeatsAmount 1437.5; after the Exchange (Correlation ID 843dcc7c-6a70-4427-a2ab-104a2ecd4fc4) passengersSelectedSeats is empty and totalSelectedSeatsAmount is null; the seat is kept only as a paid Seat ancillary I053 "Economy Bulkhead Seat" 1437.5 SAR on the new flight, with no seat number (final Retrieve Correlation ID b19824a0-bf73-45d6-aa96-02b644078714). Seat EMD cancellation rules changed from refundable (100% refund, fee 0 / 50 SAR) to 0% refund. Money: no double charge - Exchange base 0, tax 0, penalty 115, totalPayable 114.88 SAR; Retrieve totalAmount 2159.45 -> 2159.33 SAR (ancillaries 0 -> 1437.5).

- 01_SeatMap_Seat: HTTP 200, CorrelationId b9930fa8-156f-4a94-8e8a-40fa7e5fecc3
- 02_FlightBooking_Book: HTTP 200, CorrelationId 84395944-26fe-4f7a-bbcd-f5f10b78b791
- 03_FlightBooking_Retrieve: HTTP 200, CorrelationId b19824a0-bf73-45d6-aa96-02b644078714
- 04_Reissue_Eligibility: HTTP 200, CorrelationId e5da1459-de13-425e-bc10-9665d8cd09a3
- 05_Reissue_Reshop: HTTP 200, CorrelationId c7bcbae2-afa4-41c4-8fa3-0ed99844d6f9
- 06_Reissue_Reprice: HTTP 200, CorrelationId 7544e2a0-b8e8-4e6e-9cd4-0c822c3d12db
- 07_Reissue_Exchange: HTTP 200, CorrelationId 843dcc7c-6a70-4427-a2ab-104a2ecd4fc4
