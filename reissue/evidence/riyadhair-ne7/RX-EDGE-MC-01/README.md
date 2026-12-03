# RX-EDGE-MC-01 (INFERRED)

multi-city leg-2-only change (one journey sent, as required): Reshop 409 NDC-INT-UNC-Z9999 BUSINESS_CONFLICT "A booking with more than one journey (round trip or multi-city) cannot be changed yet." Round-trip and multi-city bookings cannot be reissued at all on ne7.

- 01_FlightBooking_Retrieve: HTTP 200, CorrelationId efe4c448-b89c-409a-8fe3-43f11984c86e
- 02_Reissue_Eligibility: HTTP 200, CorrelationId e2a9f630-6ce9-46e2-99cf-e6fea67a54ab
- 03_Reissue_Reshop: HTTP 409, CorrelationId 40f362bf-eb1e-4a85-b952-37125a33c7e9
