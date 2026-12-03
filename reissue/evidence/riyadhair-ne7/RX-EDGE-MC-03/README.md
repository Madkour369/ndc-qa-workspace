# RX-EDGE-MC-03 (INFERRED)

multi-city leg-1-only change (one journey sent, as required): Reshop 409 NDC-INT-UNC-Z9999 BUSINESS_CONFLICT "A booking with more than one journey (round trip or multi-city) cannot be changed yet." Round-trip and multi-city bookings cannot be reissued at all on ne7.

- 01_FlightBooking_Retrieve: HTTP 200, CorrelationId eaf1f15a-c0d9-42d6-b972-9b1981309e2d
- 02_Reissue_Eligibility: HTTP 200, CorrelationId ae0486cc-2a86-4414-b326-453154014b44
- 03_Reissue_Reshop: HTTP 409, CorrelationId 0fdf8fd8-9100-4eb5-86b3-c9bd2e159727
