# RX-EDGE-RT-02 (INFERRED)

RT inbound-only change (one journey sent, as required): Reshop 409 NDC-INT-UNC-Z9999 BUSINESS_CONFLICT "A booking with more than one journey (round trip or multi-city) cannot be changed yet." Round-trip and multi-city bookings cannot be reissued at all on ne7.

- 01_FlightBooking_Retrieve: HTTP 200, CorrelationId df1ad68d-d1b5-41ef-84cb-479c88ea7711
- 02_Reissue_Eligibility: HTTP 200, CorrelationId e75bf4c2-1a69-45ce-b08a-74d2a1c6028e
- 03_Reissue_Reshop: HTTP 409, CorrelationId 0398cc17-f8a0-4ec8-a696-aa7115bf2f13
