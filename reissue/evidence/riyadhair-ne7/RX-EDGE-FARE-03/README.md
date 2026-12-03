# RX-EDGE-FARE-03 (INFERRED)

Business -> Economy downgrade D+44 (F, 2 ADT): Reprice quoted baseDifference 0, totalPayableWithoutPenalty 0, penalty 920, totalPayable 920 SAR (cid 7a6ca3f4-7b9c-402a-a1ff-8c61a63a8f88). Exchange 200 for the same offer reports totalPayableWithoutPenalty 240 and totalPayable 1160 SAR while baseDifference 0 + taxDifference 0, and the per-pax lines still sum to 920 (cid c85c838a-eb72-4f78-9eef-c17ca14933df). The amount committed differs from the quote, and the Exchange modifyPrice does not reconcile. The downgrade gives no negative difference (no residual refund): base difference floored at 0.

- 01_FlightBooking_Retrieve: HTTP 200, CorrelationId cca9dcdf-a387-42a7-adc9-d5f2bce687d5
- 02_Reissue_Eligibility: HTTP 200, CorrelationId 33b669bf-95c9-41c8-89c8-c952be950450
- 03_Reissue_Reshop: HTTP 200, CorrelationId 18f1db14-e409-4bb2-a356-b8d658339b40
- 04_Reissue_Reprice: HTTP 200, CorrelationId 7a6ca3f4-7b9c-402a-a1ff-8c61a63a8f88
- 05_Reissue_Exchange: HTTP 200, CorrelationId c85c838a-eb72-4f78-9eef-c17ca14933df
