# FLOW-V2-RI-07 (INFERRED)

reissue -> Void: Void 200 but the final Retrieve does not show the reissued tickets voided. Void HTTP 200 voided=true; voidedTickets[].ticketStatus = ["Refunded"] (expected "Voided"); Retrieve after Void: HTTP 409 NDC-INT-BYP-A0008 "Booking is no longer permitted as the hold period has expired." [{"Name":"CLOSED","Value":"Order is Cancelled | Order id : RX1223CKIZTP7"}]; Void CorrelationId 44ed3f3f-7fad-4a8a-96b8-79a48065cd59, Retrieve CorrelationId fbd64c75-b60d-47e9-b582-ab505394bd79

- 01_FlightBooking_Void: HTTP 200, CorrelationId 44ed3f3f-7fad-4a8a-96b8-79a48065cd59
- 02_FlightBooking_Retrieve: HTTP 409, CorrelationId fbd64c75-b60d-47e9-b582-ab505394bd79
