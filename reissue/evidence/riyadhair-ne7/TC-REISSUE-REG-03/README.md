# TC-REISSUE-REG-03 (SPEC)

never-reissued ticket: Void returns 200 but the ticket is reported as "Refunded", and Retrieve does not show voided tickets. Void HTTP 200 voided=true; voidedTickets[].ticketStatus = ["Refunded"] (expected "Voided"); Retrieve after Void: HTTP 409 NDC-INT-BYP-A0008 "Booking is no longer permitted as the hold period has expired." [{"Name":"CLOSED","Value":"Order is Cancelled | Order id : RX1223CQXJT4Q"}]; Void CorrelationId 28c32705-bac7-4cf2-a07d-5ac432afe6dd, Retrieve CorrelationId c241a72c-3ee6-4d3a-a2d3-91d5973ce318

- 01_FlightBooking_Void: HTTP 200, CorrelationId 28c32705-bac7-4cf2-a07d-5ac432afe6dd
- 02_FlightBooking_Retrieve: HTTP 409, CorrelationId c241a72c-3ee6-4d3a-a2d3-91d5973ce318
