# TC-LIFE-06 ()

post-reissue seat map not available; post-order ancillary / seat purchase has no API path. reissued: Eligibility HTTP 200 isChangeable=true; Reshop HTTP 200 (60 offers); Reprice HTTP 200; Exchange HTTP 200; Retrieve after: RUH-JED 2027-01-09T13:20. SeatAfterHold HTTP 409 OperationNotSupported This action is not currently supported by the selected supplier. ctx=[{"Name":"OperationNotSupported","Value":"RiyadhAir does not exists"}] (Correlation ID 6af135b5-6a20-4e2b-a404-61f8a6bc4fa0): seat map for [none]. GetAncillary with the order ids HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"ancillaryRequestDto","value":"The ancillaryRequestDto field is required."},{"name":"$.responseId","value":"The JSON value could not be converted to System.Guid (responseId)"}] (Correlation ID dbde0613-b41b-4dad-a545-0e628092fe8d); GetAncillary with the Exchange response ids (the Exchange response has no responseId; its offerId is the order id) HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"ancillaryRequestDto","value":"The ancillaryRequestDto field is required."},{"name":"$.responseId","value":"The JSON value could not be converted to System.Guid (responseId)"}] (Correlation ID 7879d8c8-340d-4913-9109-cbc2fa7e874d). The V2 API has no post-order seat or ancillary purchase call, so adding a seat/ancillary to the reissued order cannot be done. Retrieve: seats [none]; ancillaries [none]; EMDs [none]; tickets [Booked]

- 01_FlightSearch_Search: HTTP 200, CorrelationId 0b7466ef-8c24-418b-82c9-cdea78415329
- 02_FlightSearch_FareConfirm: HTTP 200, CorrelationId f6607ca5-fe13-48d6-aa30-1dcca5d75f78
- 03_Passenger_AddPassengerDetails: HTTP 200, CorrelationId f842a94a-1c3a-482c-b096-0cf296aea661
- 04_FlightBooking_Book: HTTP 200, CorrelationId 009b49e3-4b21-4401-a269-6af471e7b00f
- 05_FlightBooking_Retrieve: HTTP 200, CorrelationId b9f9ad3a-28ae-4c02-a3d7-98c22021901e
- 06_Reissue_Eligibility: HTTP 200, CorrelationId 4e15a967-299b-452c-bff9-8821f2b3c3b0
- 07_Reissue_Reshop: HTTP 200, CorrelationId be016c15-bd5c-4dac-93be-06a50067f117
- 08_Reissue_Reprice: HTTP 200, CorrelationId 8d8ec646-6f63-43eb-8a24-e13e12570761
- 09_Reissue_Exchange: HTTP 200, CorrelationId 5777ba5a-661e-4792-957f-df4bbdf38891
- 10_SeatMap_SeatAfterHold: HTTP 409, CorrelationId 6af135b5-6a20-4e2b-a404-61f8a6bc4fa0
- 11_Ancillary_GetAncillary: HTTP 400, CorrelationId 7879d8c8-340d-4913-9109-cbc2fa7e874d
