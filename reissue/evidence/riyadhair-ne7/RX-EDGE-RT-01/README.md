# RX-EDGE-RT-01 (INFERRED)

RT outbound-only change (one journey sent, as required): Reshop 409 NDC-INT-UNC-Z9999 BUSINESS_CONFLICT "A booking with more than one journey (round trip or multi-city) cannot be changed yet." Round-trip and multi-city bookings cannot be reissued at all on ne7.

- 01_FlightBooking_Retrieve: HTTP 200, CorrelationId 95895f24-a213-4fc4-b251-33c53bd35006
- 02_Reissue_Eligibility: HTTP 200, CorrelationId d9250ca6-ed45-48df-9446-8d0d972dff93
- 03_Reissue_Reshop: HTTP 409, CorrelationId f8f7b3be-c665-47db-b147-3b309df0c2d4
