# TC-LIFE-07 ()

seat could not be added after the order: SeatAfterHold on the held order: HTTP 409 OperationNotSupported This action is not currently supported by the selected supplier. ctx=[{"Name":"OperationNotSupported","Value":"RiyadhAir does not exists"}] (Correlation ID 4f5ca6d2-354e-4fb3-8dad-27cd40f3b94b). Rest of the flow: post-order seat map on the held order: HTTP 409 OperationNotSupported This action is not currently supported by the selected supplier. ctx=[{"Name":"OperationNotSupported","Value":"RiyadhAir does not exists"}]; PnrReprice HTTP 200; BookAfterHold without the seat: HTTP 200 (Correlation ID b7c3d807-c177-4f1a-a688-7e11a2a8ff0d). After ticketing: seats [none]; ancillaries [none]; EMDs [none]; tickets [Booked]. Reissue: Eligibility HTTP 200 isChangeable=true; Reshop HTTP 200 (60 offers); Reprice HTTP 200; Exchange HTTP 200; Retrieve after: RUH-JED 2027-01-09T13:20; seats [none]; ancillaries [none]; EMDs [none]; tickets [Booked]. SeatAfterHold after the reissue: HTTP 409 OperationNotSupported This action is not currently supported by the selected supplier. ctx=[{"Name":"OperationNotSupported","Value":"RiyadhAir does not exists"}] (Correlation ID 59c8c717-8c91-4c35-aae1-7de055c22b63) seat map for [none]

- 01_FlightSearch_Search: HTTP 200, CorrelationId 14471018-0493-4267-93eb-9b87058f4435
- 02_FlightSearch_FareConfirm: HTTP 200, CorrelationId dbd38af1-2141-4ff7-bbdb-bc48bd49bb67
- 03_Passenger_AddPassengerDetails: HTTP 200, CorrelationId b55e2ad5-4a5f-4a2d-986d-aa11e9c17ed7
- 04_FlightBooking_Hold: HTTP 200, CorrelationId 65a0a7ab-e0ae-4157-b932-79df51cae293
- 05_FlightBooking_Retrieve: HTTP 200, CorrelationId f47f03d3-8545-4ab8-bb53-9849249d6932
- 06_SeatMap_SeatAfterHold: HTTP 409, CorrelationId 59c8c717-8c91-4c35-aae1-7de055c22b63
- 07_FlightBooking_PnrReprice: HTTP 200, CorrelationId bbc2efd0-69d8-4e69-a9d7-8bc8c1927f3c
- 08_FlightBooking_BookAfterHold: HTTP 200, CorrelationId b7c3d807-c177-4f1a-a688-7e11a2a8ff0d
- 09_Reissue_Eligibility: HTTP 200, CorrelationId c4e741d1-0574-4ed8-af29-38b97c06fda7
- 10_Reissue_Reshop: HTTP 200, CorrelationId 983fd777-f27f-4421-8c30-01050fdde749
- 11_Reissue_Reprice: HTTP 200, CorrelationId 49387193-f0ca-4d37-ba08-9d4d512a6781
- 12_Reissue_Exchange: HTTP 200, CorrelationId d4599a64-65cc-4466-9c85-27157a48b4e8
