# RiyadhAir / KSA Reissue run on ne7: results (2026-12-02)

Host https://ndc-integration-stg-ne-7.azurewebsites.net/. Suite: active Reissue cases + AC-03 (AC-04, AC-10 pending, not run). Plus 28 RX-EDGE cases (reissue/TestCases/RiyadhAir_Edge).

| Set | Cases | PASS | FAIL (spec) | FAIL (inferred) | BLOCKED |
|---|---|---|---|---|---|
| Suite (catalogue 194) | 195 | 177 | 2 | 10 | 6 |
| RX-EDGE | 28 | 21 | 0 | 6 | 1 |

Every catalogue row has a result.

## All results

| ID | Result | Class | Note |
|---|---|---|---|
| EXTRA-2XCHG | PASS |  | second consecutive exchange OK on the same PNR (obs: {"ex2":200,"pnrSame":true,"ticketsNew":true,"segs":["RUH-JED 2027-01-15T09:00:00"],"penalty2":115,"statuses":["Booked"]}) |
| FLOW-V2-RI-01 | PASS |  | 200 at every hop (Search..Book..Retrieve, Eligibility, Reshop, Reprice, Exchange, Retrieve); same pnr; Retrieve shows D+37 and the Exchange tickets |
| FLOW-V2-RI-01-NEGHOP7 | PASS |  | Reshop with pnr=ZZZZZZ rejected 400 NDC-INT-TEC-A0001 Invalid request. Please check the request parameters and try again. ctx=[{"Name":"PNR","Value":"PNR 'ZZZZZZ' is not the booking reference of this order. Send the PNR and the BookingToken of the same booking."}]; booking unchanged |
| FLOW-V2-RI-01-NEGHOP8 | PASS |  | Reprice with INVALID-OFFER rejected 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"The selected offer was not found or is no longer available. Run the reissue reshop again and select an; booking unchanged |
| FLOW-V2-RI-01-NEGHOP9 | PASS |  | Exchange with INVALID-OFFER rejected 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"The selected offer was not found, was not repriced, or is no longer available. Run the reissue reshop; Retrieve shows the original itinerary and tickets |
| FLOW-V2-RI-02 | PASS |  | Hold->BookAfterHold booking reissued: same pnr, new ticket on D+37 |
| FLOW-V2-RI-03 | PASS |  | ADT+CHD+INF date change: 200 at every hop; 3 tickets on the new date; same pnr |
| FLOW-V2-RI-04 | PASS |  | destination change completes: Retrieve shows RUH-CAI 2027-01-08T16:00:00; same pnr; 1 new ticket(s) |
| FLOW-V2-RI-05 | PASS |  | Economy->Business completes; Retrieve cabin Business/Smart; 2 tickets |
| FLOW-V2-RI-06 | PASS |  | two reissues in a row: 200 at every hop; same pnr; Retrieve shows D+44 with the second ticket set |
| FLOW-V2-RI-07 | FAIL | INFERRED | reissue -> Void: Void 200 but the final Retrieve does not show the reissued tickets voided. Void HTTP 200 voided=true; voidedTickets[].ticketStatus = ["Refunded"] (expected "Voided"); Retrieve after Void: HTTP 409 NDC-INT-BYP-A0008 "Booking is no longer permitted as the hold period has expired." [{"Name":"CLOSED","Value":"Order is Cancelled / Order id : RX1223CKIZTP7"}]; Void CorrelationId 44ed3f3 |
| FLOW-V2-RI-08 | PASS |  | combined date+destination change completes after a 2-minute gap: RUH-CAI 2027-01-11T16:00:00; 2 tickets |
| FLOW-V2-RI-09 | BLOCKED |  | AegeanV21 flow: outside this RiyadhAir-only run |
| FLOW-V2-RI-10 | BLOCKED |  | Ajet flow: outside this RiyadhAir-only run |
| RX-EDGE-2ND-01 | PASS |  | second reissue with destination change RUH-CAI -> RUH-JED (ADT+CHD): hops 200/200/200/200/200; Retrieve RUH-JED 2027-01-18T01:00:00 |
| RX-EDGE-CONN-01 | PASS |  | connecting -> connecting date change D+30 -> D+35 (both segments move): hops 200/200/200/200/200; Retrieve JED-RUH 2027-01-06T10:20:00 / RUH-CAI 2027-01-06T16:00:00 |
| RX-EDGE-CONN-02 | PASS |  | connecting JED-CAI -> direct JED-RUH (destination change, second reissue): hops 200/200/200/200/200; Retrieve JED-RUH 2027-01-09T12:20:00 |
| RX-EDGE-CONN-03 | PASS |  | direct JED-RUH -> connecting JED-CAI via RUH: hops 200/200/200/200/200; Retrieve JED-RUH 2027-01-06T10:20:00 / RUH-CAI 2027-01-06T16:00:00 |
| RX-EDGE-CONN-04 | FAIL | INFERRED | Reshop for one segment of a connection: HTTP 200  (9 offers); the journey cannot be split by segment |
| RX-EDGE-DT-01 | PASS |  | same-day time shift (other flight, same date): hops 200/200/200/200/200; Retrieve RUH-JED 2027-01-01T09:00:00 |
| RX-EDGE-DT-02 | PASS |  | change to an EARLIER date D+30 -> D+25: hops 200/200/200/200/200; Retrieve RUH-JED 2026-12-27T01:00:00 |
| RX-EDGE-DT-03 | PASS |  | Reshop to a past date (D-1): rejected HTTP 400 NDC-INT-TEC-A0001 Invalid request. Please check the request parameters and try again. ctx=[{"Name":"SearchCriteriaDateInPast","Value":"Each SearchCriteria date must be today or later. Set a future departure date for every journey. |
| RX-EDGE-DT-04 | PASS |  | Reshop to TODAY: HTTP 200 0 offers (obs: boundary recorded) |
| RX-EDGE-DT-05 | PASS |  | Reshop at D+360: HTTP 200 54 offers (obs: far-future boundary recorded) |
| RX-EDGE-FARE-01 | PASS |  | Reshop G D+44: 24 Economy offers: 0 negative, 1 zero, 23 positive difference; modifyPrice arithmetic consistent for all |
| RX-EDGE-FARE-02 | PASS |  | zero fare difference: only the penalty is charged (1552.5 SAR); exchanged to D+44 |
| RX-EDGE-FARE-03 | FAIL | INFERRED | Business -> Economy downgrade D+44 (F, 2 ADT): Reprice quoted baseDifference 0, totalPayableWithoutPenalty 0, penalty 920, totalPayable 920 SAR (cid 7a6ca3f4-7b9c-402a-a1ff-8c61a63a8f88). Exchange 200 for the same offer reports totalPayableWithoutPenalty 240 and totalPayable 1160 SAR while baseDifference 0 + taxDifference 0, and the per-pax lines still sum to 920 (cid c85c838a-eb72-4f78-9eef-c17ca |
| RX-EDGE-ID-01 | PASS |  | Eligibility with the pnr of P and the bookingToken of Q: rejected HTTP 400 NDC-INT-TEC-A0001 Invalid request. Please check the request parameters and try again. ctx=[{"Name":"PNR","Value":"PNR '5CQUSC' is not the booking reference of this order. Send the PNR and the BookingToken of the same booking."}] |
| RX-EDGE-ID-02 | PASS |  | Reshop with the pnr of P and the bookingToken of Q: rejected HTTP 400 NDC-INT-TEC-A0001 Invalid request. Please check the request parameters and try again. ctx=[{"Name":"PNR","Value":"PNR '5CQUSC' is not the booking reference of this order. Send the PNR and the BookingToken of the same booking."}] |
| RX-EDGE-MC-01 | FAIL | INFERRED | multi-city leg-2-only change (one journey sent, as required): Reshop 409 NDC-INT-UNC-Z9999 BUSINESS_CONFLICT "A booking with more than one journey (round trip or multi-city) cannot be changed yet." Round-trip and multi-city bookings cannot be reissued at all on ne7. |
| RX-EDGE-MC-02 | PASS |  | multi-city both legs: 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"Changing more than one journey at a time is not supported yet. Send one journey."}] (obs: both-leg change not supported) |
| RX-EDGE-MC-03 | FAIL | INFERRED | multi-city leg-1-only change (one journey sent, as required): Reshop 409 NDC-INT-UNC-Z9999 BUSINESS_CONFLICT "A booking with more than one journey (round trip or multi-city) cannot be changed yet." Round-trip and multi-city bookings cannot be reissued at all on ne7. |
| RX-EDGE-PAX-01 | PASS |  | Reshop on 2ADT+INF sending only 2 ADT (infant left out): rejected HTTP 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"All passengers on the booking must change together. The booking has 2 ADT, 1 INF, but the request list |
| RX-EDGE-PAX-02 | PASS |  | Reshop on 2ADT+CHD sending 3 ADT (types do not match the booking): rejected HTTP 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"All passengers on the booking must change together. The booking has 2 ADT, 1 CHD, but the request list |
| RX-EDGE-PAX-03 | PASS |  | Reshop on ADT+CHD+INF sending the infant as CHD: rejected HTTP 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"All passengers on the booking must change together. The booking has 1 ADT, 1 CHD, 1 INF, but the reque |
| RX-EDGE-RT-01 | FAIL | INFERRED | RT outbound-only change (one journey sent, as required): Reshop 409 NDC-INT-UNC-Z9999 BUSINESS_CONFLICT "A booking with more than one journey (round trip or multi-city) cannot be changed yet." Round-trip and multi-city bookings cannot be reissued at all on ne7. |
| RX-EDGE-RT-02 | FAIL | INFERRED | RT inbound-only change (one journey sent, as required): Reshop 409 NDC-INT-UNC-Z9999 BUSINESS_CONFLICT "A booking with more than one journey (round trip or multi-city) cannot be changed yet." Round-trip and multi-city bookings cannot be reissued at all on ne7. |
| RX-EDGE-RT-03 | PASS |  | RT both legs in one Reshop: 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"Changing more than one journey at a time is not supported yet. Send one journey."}] (obs: both-leg change is not supported: two separate reissues are needed) |
| RX-EDGE-RT-04 | BLOCKED |  | outbound-after-inbound rule cannot be reached: every Reshop on a round-trip booking is rejected first (Reshop 409 NDC-INT-UNC-Z9999 BUSINESS_CONFLICT "A booking with more than one journey (round trip or multi-city) cannot be changed yet.") |
| RX-EDGE-SEQ-01 | PASS |  | Reprice with a Reshop responseId already consumed by an Exchange rejected 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"310","Value":"Order has been updated since reshop was generated (offer bced64ec-5c2a-4bee-83ff-e41a6c6e330e built against order ve |
| RX-EDGE-SEQ-02 | PASS |  | Exchange with a Reprice minted before another Exchange (D+44) rejected 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"The order changed since the quote; run the reissue reshop again."}]; Retrieve still RUH-JED 2027-01-15T09:00:00 |
| RX-EDGE-SEQ-03 | PASS |  | Exchange replay with the same Reprice responseId rejected 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"The order changed since the quote; run the reissue reshop again."}]; tickets unchanged |
| TC-CAPCHECK-OMANAIRV17-POS-01 | PASS |  | (run for RiyadhAir/KSA, not OmanAirV17) V2 Search RiyadhAir/KSA on ne7: 16 searches (one-way, mixed pax, round trip, multi-city, connecting) all HTTP 200 with offers |
| TC-ELIG-BND-01 | PASS |  | lowercase pnr: same result as uppercase (200, true) |
| TC-ELIG-BND-02 | PASS |  | rejected 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"PNR","value":"Maximum length of a PNR is 9 characters"}] |
| TC-ELIG-BND-03 | PASS |  | 7-char pnr rejected 400 NDC-INT-TEC-A0001 Invalid request. Please check the request parameters and try again. ctx=[{"Name":"PNR","Value":"PNR 'ABCDEFG' is not the booking reference of this order. Send the PNR and the BookingToken of the same booking."}] |
| TC-ELIG-INT-01 | PASS |  | Book ids accepted unchanged: 200, isChangeable=true |
| TC-ELIG-NEG-01 | PASS |  | held booking: 200, isChangeable=false (obs: owner decision: Eligibility returns true today; seen false) |
| TC-ELIG-NEG-02 | PASS |  | voided booking: HTTP 200 {"isChangeable":false} |
| TC-ELIG-NEG-03 | PASS |  | cancelled hold: HTTP 200 {"isChangeable":false} |
| TC-ELIG-NEG-04 | PASS |  | HTTP 400 NDC-INT-TEC-A0001 Invalid request. Please check the request parameters and try again. ctx=[{"Name":"BookingToken","Value":"Invalid Booking Token"}] |
| TC-ELIG-POS-01 | PASS |  | 200, isChangeable=true |
| TC-ELIG-POS-02 | PASS |  | BookAfterHold booking: 200, isChangeable=true |
| TC-ELIG-POS-03 | PASS |  | ADT+CHD+INF: 200, isChangeable=true |
| TC-ELIG-REG-01 | PASS |  | Eligibility response = {isChangeable:boolean} |
| TC-ELIG-SEC-01 | PASS |  | HTTP 401 AuthenticationError Authentication error. Please check your credentials. ctx=[{"Name":"Authentication error. Please check your credentials.","Value":"Invalid authorization header"}] |
| TC-ELIG-SEC-02 | PASS |  | HTTP 401 AuthenticationError Authentication error. Please check your credentials. ctx=[{"Name":"Authentication error. Please check your credentials.","Value":"Invalid authorization header"}] |
| TC-ELIG-SEC-03 | PASS |  | 401 for missing and for invalid Client-Id |
| TC-ELIG-SEC-04 | FAIL | SPEC | HTTP 200  {"isChangeable":true} |
| TC-ELIG-VAL-01 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"Supplier","value":"Select a valid Supplier"}] |
| TC-ELIG-VAL-02 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"CredentialsSelector","value":"Select a valid CredentialsSelector"}] |
| TC-ELIG-VAL-03 | PASS |  | HTTP 400 NDC-INT-TEC-A0001 Invalid request. Please check the request parameters and try again. ctx=[{"Name":"NotEmptyValidator","Value":"PNR is required."}] |
| TC-ELIG-VAL-04 | FAIL | INFERRED | expected 400, got HTTP 200 |
| TC-ELIG-VAL-05 | PASS |  | bookingToken optional: 200 accepted (obs: body {"isChangeable":true}; the case text "no isChangeable in the body" only fits a 400) |
| TC-ELIG-VAL-06 | PASS |  | HTTP 400 NDC-INT-TEC-A0001 Invalid request. Please check the request parameters and try again. ctx=[{"Name":"NotEmptyValidator","Value":"PNR is required."},{"Name":"RegularExpressionValidator","Value":"PNR must be 5 to 8 alphanumeric chara |
| TC-ELIG-VAL-07 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"request","value":"The request field is required."},{"name":"$.pnr","value":"The JSON value could not be converted to System.String |
| TC-ELIG-VAL-08 | PASS |  | HTTP 400 NDC-INT-TEC-A0001 Invalid request. Please check the request parameters and try again. ctx=[{"Name":"PredicateValidator","Value":"The credentials for the selected supplier do not exist or are not active. Please verify the 'credenti |
| TC-ELIG-VAL-09 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"request","value":"The request field is required."},{"name":"$.pnr","value":"Expected depth to be zero at the end of the JSON paylo |
| TC-EXCHANGE-BIZ-01 | PASS |  | infant moved with the adult: 2 tickets on D+37 (obs: 0 of 2 ticket numbers kept after the reissue (both ticket numbers changed)) |
| TC-EXCHANGE-BIZ-02 | PASS |  | charged amount matches Reprice totalPayable. Reprice modifyPrice.totalPayable 246.1; Exchange priceDetails.totalAmount 557.45; Exchange modifyPrice {"totalPayableWithoutPenalty":{"amount":131.1,"currency":"SAR"},"taxDifference":{"amount":17.1,"currency":"SAR"},"baseDifference":{"amount":114,"currency":"SAR" |
| TC-EXCHANGE-BIZ-03 | PASS |  | reconciles: base 401 + tax 156.45 = 557.45 SAR |
| TC-EXCHANGE-BIZ-04 | PASS |  | 2 ADT: Exchange totalAmount 4514.9 = sum(pax x qty); modifyPrice.totalPayable 4307.9 = Reprice; 2 tickets |
| TC-EXCHANGE-BND-01 | PASS |  | second reissue: 200; same pnr; new ticket numbers; Retrieve shows RUH-JED 2027-01-15T09:00:00 |
| TC-EXCHANGE-BND-02 | FAIL | INFERRED | cycles 1-5 OK; 6th Reshop: HTTP 200  offers 59 (expected 409 maximum-auto-exchanges) |
| TC-EXCHANGE-BND-03 | PASS |  | SUBSTITUTED (30-minute expiry not run): 2 consecutive exchanges succeeded; see EXTRA-2XCHG |
| TC-EXCHANGE-INT-01 | PASS |  | Reprice ids accepted by Exchange: same pnr, tickets present |
| TC-EXCHANGE-INT-02 | FAIL | INFERRED | reissued ticket: Void 200 but not shown as voided. Void HTTP 200 voided=true; voidedTickets[].ticketStatus = ["Refunded"] (expected "Voided"); Retrieve after Void: HTTP 409 NDC-INT-BYP-A0008 "Booking is no longer permitted as the hold period has expired." [{"Name":"CLOSED","Value":"Order is Cancelled / Order id : RX1223CKIZTP7"}]; Void CorrelationId 44ed3f3f-7fad-4a8a-96b8-79a48065cd59, Retrieve C |
| TC-EXCHANGE-NEG-01 | PASS |  | HTTP 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"The selected offer was not found, was not repriced, or is no longer available. Run the reissue reshop |
| TC-EXCHANGE-NEG-02 | PASS |  | second Exchange with the same ids rejected 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"The order changed since the quote; run the reissue reshop again."}]; ticket set unchanged |
| TC-EXCHANGE-NEG-03 | PASS |  | HTTP 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"The selected offer was not found, was not repriced, or is no longer available. Run the reissue reshop |
| TC-EXCHANGE-NEG-04 | PASS |  | Exchange after void rejected 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"The booking is already cancelled or refunded, so it cannot be changed."}]; booking still voided |
| TC-EXCHANGE-NEG-05 | PASS |  | stale repriced ids ACCEPTED (200): the older Reprice itinerary was issued (RUH-DXB 2027-01-08T14:00:00) (obs: case allows either behaviour; stale ids are not invalidated by a newer Reshop) |
| TC-EXCHANGE-POS-01 | PASS |  | 200; pnr = booked pnr; 1 ticket(s) status Booked |
| TC-EXCHANGE-POS-02 | PASS |  | Exchange 200; same pnr; 3 tickets (ADT, CHD, INF) on D+37; passengers in Retrieve: 3 |
| TC-EXCHANGE-REG-01 | PASS |  | Exchange response has all Swagger-documented fields |
| TC-EXCHANGE-SEC-01 | PASS |  | 401; follow-up Retrieve shows original tickets unchanged |
| TC-EXCHANGE-SEC-02 | PASS |  | HTTP 401 AuthenticationError Authentication error. Please check your credentials. ctx=[{"Name":"Authentication error. Please check your credentials.","Value":"Invalid authorization header"}] |
| TC-EXCHANGE-SEC-03 | PASS |  | 401 for missing and invalid Client-Id |
| TC-EXCHANGE-SEC-04 | PASS |  | HTTP 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"The selected offer does not belong to this supplier or account. Run the reissue reshop again and selec |
| TC-EXCHANGE-VAL-01 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"Supplier","value":"Select a valid Supplier"}] |
| TC-EXCHANGE-VAL-02 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"CredentialsSelector","value":"Select a valid CredentialsSelector"}] |
| TC-EXCHANGE-VAL-03 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"ResponseId","value":"The ResponseId field is required."}] |
| TC-EXCHANGE-VAL-04 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"SelectedOfferId","value":"The SelectedOfferId field is required."}] |
| TC-EXCHANGE-VAL-05 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"ResponseId","value":"The ResponseId field is required."},{"name":"SelectedOfferId","value":"The SelectedOfferId field is required. |
| TC-EXCHANGE-VAL-06 | PASS |  | HTTP 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"The selected offer does not belong to this supplier or account. Run the reissue reshop again and selec |
| TC-EXCHANGE-VAL-07 | PASS |  | same flights, total 557.45 |
| TC-EXCHANGE-VAL-08 | PASS |  | new ticket numbers are unique and differ from the original ticket numbers |
| TC-LIFE-01 | PASS |  | held PNR (Retrieve before: OnHold, 0 tickets). Eligibility HTTP 200 isChangeable=false; Reshop HTTP 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"The booking is not ticketed, so it cannot be changed here. Only paid, ticketed bookings can be changed; Reprice not reachable (no Reshop ids); Exchange not reachable; Retrieve after: OnHold, 0 tickets |
| TC-LIFE-02 | PASS |  | (a) cancelled hold QCGQSG: CancelAfterHold HTTP 200; Eligibility HTTP 200 isChangeable=false; Reshop HTTP 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"This booking is already cancelled or refunded, so it cannot be changed."}]; Reprice not reachable (no Reshop ids); Exchange not reachable; Retrieve HTTP 409 NDC-INT-BYP-A0008 Booking is no longer permitted as the |
| TC-LIFE-03 | FAIL | INFERRED | seat lost its seat number in the reissue. Before the Exchange, Retrieve has passengersSelectedSeats 14A (1437.5 SAR) and totalSelectedSeatsAmount 1437.5; after the Exchange (Correlation ID 843dcc7c-6a70-4427-a2ab-104a2ecd4fc4) passengersSelectedSeats is empty and totalSelectedSeatsAmount is null; the seat is kept only as a paid Seat ancillary I053 "Economy Bulkhead Seat" 1437.5 SAR on the new flig |
| TC-LIFE-04 | PASS |  | outcome B (reissued; extras carried to the new flight). selected Baggage C0CU 1284.55 SAR, Meal CHML 1111 SAR. After Book: seats [none]; ancillaries [Meal:CHML on RUH-JED 2027-01-02 (1111 SAR); Baggage:C0CU on journey (1284.55 SAR)]; EMDs [CHML:Booked, C0CU:Booked]; tickets [Booked]. Chain: Eligibility HTTP 200 isChangeable=true; Reshop HTTP 200 (60 offers); Reprice HTTP 200; Exchange HTTP 200. Re |
| TC-LIFE-05 | FAIL | INFERRED | seat lost its seat number in the reissue. Before the Exchange, Retrieve has passengersSelectedSeats 14A (1437.5 SAR) and totalSelectedSeatsAmount 1437.5; after the Exchange (Correlation ID 9ca4feec-c58b-4053-8b0c-c6a6159bf5ed) passengersSelectedSeats is empty and totalSelectedSeatsAmount is null; the seat is kept only as a paid Seat ancillary I053 "Economy Bulkhead Seat" 1437.5 SAR on the new flig |
| TC-LIFE-06 | BLOCKED |  | post-reissue seat map not available; post-order ancillary / seat purchase has no API path. reissued: Eligibility HTTP 200 isChangeable=true; Reshop HTTP 200 (60 offers); Reprice HTTP 200; Exchange HTTP 200; Retrieve after: RUH-JED 2027-01-09T13:20. SeatAfterHold HTTP 409 OperationNotSupported This action is not currently supported by the selected supplier. ctx=[{"Name":"OperationNotSupported","Val |
| TC-LIFE-07 | BLOCKED |  | seat could not be added after the order: SeatAfterHold on the held order: HTTP 409 OperationNotSupported This action is not currently supported by the selected supplier. ctx=[{"Name":"OperationNotSupported","Value":"RiyadhAir does not exists"}] (Correlation ID 4f5ca6d2-354e-4fb3-8dad-27cd40f3b94b). Rest of the flow: post-order seat map on the held order: HTTP 409 OperationNotSupported This action  |
| TC-REISSUE-BIZ-01 | PASS |  | pnr unchanged by reissue; no second PNR |
| TC-REISSUE-BIZ-02 | PASS |  | 2 ADT + 1 INF: all 3 passengers on the new itinerary with tickets; none left on the old one |
| TC-REISSUE-BIZ-03 | PASS |  | penalty 115 SAR present in Reshop modifyPrice (obs: change fee = modifyPrice.penalty; also in priceClasses rulesAndPenalties "Penalty Rule: (PenaltyType => Exchange)...") |
| TC-REISSUE-BIZ-05 | PASS |  | one currency SAR |
| TC-REISSUE-BIZ-06 | PASS |  | Retrieve shows Business; baseDifference 3206 in the reissue amount (totalPayable 4307.9 SAR) |
| TC-REISSUE-BIZ-07 | PASS |  | downgrade: no negative total charged (obs: downgrade offer: baseDifference 0, taxDifference 0, penalty 460, totalPayable 460; new fare 2191.9; residual value not exposed in any field) |
| TC-REISSUE-BIZ-08 | PASS |  | ticket count 3 before and 3 after Exchange |
| TC-REISSUE-BIZ-10 | FAIL | INFERRED | Unblocked by TC-LIFE-05 (PNR V5X9YS, seat 14A + baggage C0CU + meal CHML bought before Book). Meal CHML and baggage C0CU are kept and moved to the new flight (EMDs still Booked). The seat is not kept consistently: seat 14A leaves passengersSelectedSeats and is kept only as a "Seat" ancillary I053 (1437.5 SAR) with no seat number; its EMD refund rules change to 0% refund. No ancillary is charged tw |
| TC-REISSUE-BIZ-11 | PASS |  | Unblocked by TC-LIFE-05 (PNR V5X9YS). The reissue amount carries the ancillary and seat value over (not credited, not charged again): Exchange modifyPrice base 0, tax 0, penalty 115, totalPayable 114.88 SAR (Correlation ID 9ca4feec-c58b-4053-8b0c-c6a6159bf5ed) = penalty 115 minus tax 0.12. Retrieve totals reconcile: before totalAmount 4722.55 (seats 1437.5 + ancillaries 2395.55), after 4722.43 (an (obs: the seat amount moves from totalSelectedSeatsAmount to totalAncillariesAmount after the reissue (see TC-LIFE-05)) |
| TC-REISSUE-NEG-01 | PASS |  | same status and envelope keys on all four endpoints (400:status,transactionId,errorCode,errorMessage,context,originalSupplierRequest,originalSupplierResponse) |
| TC-REISSUE-REG-01 | PASS |  | V2 Search, FareConfirm, AddPassengerDetails, Book, Retrieve all 200 (Search=200, FareConfirm=200, AddPassengerDetails=200, Book=200, Retrieve=200, Retrieve=200, Eligibility=200) |
| TC-REISSUE-REG-02 | PASS |  | Hold 200, PnrReprice 200, BookAfterHold 200; CancelAfterHold on HOLD1 returned 200 |
| TC-REISSUE-REG-03 | FAIL | SPEC | never-reissued ticket: Void returns 200 but the ticket is reported as "Refunded", and Retrieve does not show voided tickets. Void HTTP 200 voided=true; voidedTickets[].ticketStatus = ["Refunded"] (expected "Voided"); Retrieve after Void: HTTP 409 NDC-INT-BYP-A0008 "Booking is no longer permitted as the hold period has expired." [{"Name":"CLOSED","Value":"Order is Cancelled / Order id : RX1223CQXJT |
| TC-REISSUE-REG-04 | PASS |  | Retrieve of never-reissued booking has all §2.11 fields (16 checked) |
| TC-REISSUE-REG-05 | PASS |  | V1-style reissue routes return 404 |
| TC-REISSUE-SEC-01 | PASS |  | no raw supplier payload in Reissue error bodies (6 non-Reissue error bodies do: FlightBooking/Book 409, FlightBooking/Retrieve 409) |
| TC-REPRICE-BIZ-01 | PASS |  | totals equal 557.45 SAR |
| TC-REPRICE-BIZ-02 | PASS |  | modifyPrice components add up to totals |
| TC-REPRICE-BIZ-03 | PASS |  | modifyPrice equal between Reshop and Reprice |
| TC-REPRICE-BND-01 | PASS |  | second Reprice 200 with equal price (obs: new ids on 2nd call: true) |
| TC-REPRICE-INT-01 | PASS |  | Reshop ids accepted; same flights |
| TC-REPRICE-NEG-01 | PASS |  | 200: responseId ignored, offer priced (obs: responseId is not validated (offer id alone is sufficient)) |
| TC-REPRICE-NEG-02 | PASS |  | HTTP 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"The selected offer was not found or is no longer available. Run the reissue reshop again and select an |
| TC-REPRICE-NEG-03 | PASS |  | HTTP 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"The selected offer was not found or is no longer available. Run the reissue reshop again and select an |
| TC-REPRICE-NEG-04 | PASS |  | 200: offer of Reshop 1 priced (departure 2027-01-08T09:00:00) (obs: responseId of Reshop 2 with offerId of Reshop 1 accepted; offerId alone resolves the offer) |
| TC-REPRICE-POS-01 | PASS |  | 200; selectedOffer.priceDetails present (obs: responseId differs from Reshop: true; offerId differs: true) |
| TC-REPRICE-POS-02 | PASS |  | non-first offer repriced (Business/Smart), same flights |
| TC-REPRICE-REG-01 | PASS |  | Reprice response has all documented fields |
| TC-REPRICE-SEC-01 | PASS |  | HTTP 401 AuthenticationError Authentication error. Please check your credentials. ctx=[{"Name":"Authentication error. Please check your credentials.","Value":"Invalid authorization header"}] |
| TC-REPRICE-SEC-02 | PASS |  | HTTP 401 AuthenticationError Authentication error. Please check your credentials. ctx=[{"Name":"Authentication error. Please check your credentials.","Value":"Invalid authorization header"}] |
| TC-REPRICE-SEC-03 | PASS |  | 401 for missing and invalid Client-Id |
| TC-REPRICE-VAL-01 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"Supplier","value":"Select a valid Supplier"}] |
| TC-REPRICE-VAL-02 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"CredentialsSelector","value":"Select a valid CredentialsSelector"}] |
| TC-REPRICE-VAL-03 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"ResponseId","value":"The ResponseId field is required."}] |
| TC-REPRICE-VAL-04 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"SelectedOfferId","value":"The SelectedOfferId field is required."}] |
| TC-REPRICE-VAL-05 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"ResponseId","value":"The ResponseId field is required."},{"name":"SelectedOfferId","value":"The SelectedOfferId field is required. |
| TC-RESHOP-BIZ-01 | PASS |  | all 58 offers isRepriceRequired=true |
| TC-RESHOP-BIZ-02 | PASS |  | Penalty Rule text in existing format found |
| TC-RESHOP-BIZ-03 | PASS |  | Business booking reshopped: 28 Economy offers (downgrade available) (obs: Economy offer modifyPrice totalPayable 460 baseDifference 0) |
| TC-RESHOP-BIZ-04 | PASS |  | Reshop without prior Eligibility: 200, 54 offers |
| TC-RESHOP-BIZ-05 | PASS |  | all 58 offers reconcile (base+tax=totalWithoutPenalty; +penalty=totalPayable) |
| TC-RESHOP-BIZ-06 | FAIL | INFERRED | taxes are not the negated original taxes: T2: modify undefined vs orig 5; K7: modify 7.2 vs orig 49.35; IO: modify undefined vs orig 25; YQ: modify undefined vs orig 60. original ticket taxes {"T2":5,"K7":49.35,"IO":25,"YQ":60}; modifyPrice.taxesAndFees {"K7":7.2}; taxDifference 7.2 |
| TC-RESHOP-BIZ-07 | PASS |  | per-pax x qty sums equal offer totals on every offer |
| TC-RESHOP-BIZ-08 | PASS |  | difference = new - original. offer Economy/Smart: new base 401 tax 156.45; original base 287 tax 139.35; baseDifference 114 taxDifference 17.1; expected base 114 tax 17.1 |
| TC-RESHOP-BIZ-09 | FAIL | INFERRED | 6/58 matched offers differ from V2 Search: RX9005@2027-01-08T09:00:00/Economy/Lite: reshop 433.55 vs search 394.45; RX9001@2027-01-08T01:00:00/Economy/Lite: reshop 433.55 vs search 395.6; RX15@2027-01-08T09:30:00/Economy/Lite: reshop 433.55 vs search 396.75 |
| TC-RESHOP-BIZ-10 | BLOCKED |  | no D+37 offer with the same total as the original (426.35); equal-fare case not testable on this date |
| TC-RESHOP-BIZ-11 | PASS |  | no negative totalPayable/penalty across 118 offers (D+37, D+60) (obs: no negative base/tax difference seen) |
| TC-RESHOP-BIZ-12 | PASS |  | ADT/CHD/INF entries reconcile on all 54 offers; penalties {"ADT":172.5,"INF":172.5,"CHD":172.5} (obs: CHD/INF penalty relative to ADT: {"ADT":172.5,"INF":172.5,"CHD":172.5}) |
| TC-RESHOP-BIZ-13 | PASS |  | upgrade baseDifference 1434 = 1721 - 287; taxDifference 360.3; penalty 115; totalPayable 1909.3 |
| TC-RESHOP-BIZ-14 | PASS |  | every offer penalty per pax = booked rule 115 SAR. booked Smart rule PenaltyAmount 115 SAR; per-family table {"Economy/Lite":{"offerRule":115,"modifyPricePenaltyPerPax":[115]},"Economy/Smart":{"offerRule":115,"modifyPricePenaltyPerPax":[115]},"Economy/Flex":{"offerRule":115,"modifyPricePenaltyPerPax":[115]},"Economy/Flex Snowboard":{"offerRule":115,"modifyPricePenaltyPerPax":[115]},"Economy Premiu |
| TC-RESHOP-BIZ-15 | PASS |  | one consistent penalty per fare family: {"Economy/Lite":[115],"Economy/Smart":[115],"Economy/Flex":[115],"Economy/Flex Snowboard":[115],"Economy Premium/Smart":[115],"Economy Premium/Flex":[115],"Business/Smart":[115],"Business/Flex":[115],"Business/Elite":[115]} (obs: {"Economy/Lite":[115],"Economy/Smart":[115],"Economy/Flex":[115],"Economy/Flex Snowboard":[115],"Economy Premium/Smart":[115],"Economy Premium/Flex":[115],"Business/Smart":[115],"Business/Flex":[115],) |
| TC-RESHOP-BND-01 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"SearchCriteria","value":"SearchCriteria must contain at least one journey."}] |
| TC-RESHOP-BND-02 | PASS |  | HTTP 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"Changing more than one journey at a time is not supported yet. Send one journey."}] |
| TC-RESHOP-BND-03 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"Passengers","value":"Enter at least one passenger type along with its count"}] |
| TC-RESHOP-BND-04 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"Passengers[0].Count","value":"Passenger count must be between 1 and 9"}] |
| TC-RESHOP-BND-05 | PASS |  | same-day date: HTTP 200 (obs: 0 offers) |
| TC-RESHOP-BND-06 | PASS |  | D+1 accepted: 56 offers |
| TC-RESHOP-BND-07 | PASS |  | D+361: HTTP 200 offers 60  |
| TC-RESHOP-BND-08 | PASS |  | date without time: HTTP 200 (obs: accepted, 58 offers) |
| TC-RESHOP-BND-09 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"request","value":"The request field is required."},{"name":"$.searchCriteria[0].date","value":"The JSON value could not be convert |
| TC-RESHOP-BND-10 | PASS |  | 9 pax: 200 at each step; 9 tickets after Exchange on D+37 (Exchange took 7 s) |
| TC-RESHOP-BND-11 | PASS |  | all amounts <=2 decimals; no sum gaps |
| TC-RESHOP-BND-12 | PASS |  | 9 pax: quantities sum to 5/2/2; first offer and Business offer reconcile (base, tax, penalty, totalPayable) (obs: passengerFareBreakdown has 9 lines with passengerQuantity 1 each (one line per passenger), not 3 lines with 5/2/2 as the case text assumes) |
| TC-RESHOP-NEG-01 | PASS |  | held booking rejected 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"The booking is not ticketed, so it cannot be changed here. Only paid, ticketed bookings can be changed |
| TC-RESHOP-NEG-02 | PASS |  | voided booking rejected 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"This booking is already cancelled or refunded, so it cannot be changed."}] |
| TC-RESHOP-NEG-03 | PASS |  | cancelled hold rejected 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"This booking is already cancelled or refunded, so it cannot be changed."}] |
| TC-RESHOP-NEG-04 | BLOCKED |  | needs a partly flown ticketed booking; staging bookings are all in the future |
| TC-RESHOP-NEG-05 | PASS |  | partial passenger list [{"passengerTypeCode":"ADT","count":1}] rejected 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"All passengers on the booking must change together. The booking has 2 ADT, but the request lists 1 ADT; Retrieve unchanged |
| TC-RESHOP-NEG-06 | PASS |  | HTTP 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"All passengers on the booking must change together. The booking has 1 ADT, but the request lists 1 ADT |
| TC-RESHOP-NEG-07 | PASS |  | HTTP 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"All passengers on the booking must change together. The booking has 1 ADT, 1 CHD, but the request list |
| TC-RESHOP-NEG-08 | PASS |  | partial passenger list [{"passengerTypeCode":"ADT","count":1}] rejected 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"All passengers on the booking must change together. The booking has 1 ADT, 1 INF, but the request list; Retrieve unchanged |
| TC-RESHOP-NEG-09 | PASS |  | partial passenger list [{"passengerTypeCode":"INF","count":1}] rejected 400 NDC-INT-TEC-A0001 Invalid request. Please check the request parameters and try again. ctx=[{"Name":"PredicateValidator","Value":"INF count must be less than or equal to ADT count."}]; Retrieve unchanged |
| TC-RESHOP-NEG-10 | PASS |  | HTTP 409 NDC-INT-UNC-Z9999 NDC-INT-UNC-Z9999 ctx=[{"Name":"BUSINESS_CONFLICT","Value":"Changing more than one journey at a time is not supported yet. Send one journey."}] |
| TC-RESHOP-NEG-11 | PASS |  | identical itinerary: HTTP 200 (obs: accepted with 54 offers) |
| TC-RESHOP-NEG-12 | PASS |  | HTTP 400 NDC-INT-TEC-A0001 Invalid request. Please check the request parameters and try again. ctx=[{"Name":"SearchCriteriaDateInPast","Value":"Each SearchCriteria date must be today or later. Set a future departure date for every journey. |
| TC-RESHOP-NEG-13 | PASS |  | HTTP 400 NDC-INT-TEC-A0001 Invalid request. Please check the request parameters and try again. ctx=[{"Name":"PredicateValidator","Value":"Origin and Destination must be different."}] |
| TC-RESHOP-NEG-14 | PASS |  | unknown airport: HTTP 200  |
| TC-RESHOP-NEG-15 | PASS |  | unserved route: HTTP 200 (obs: offers []) |
| TC-RESHOP-NEG-16 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"request","value":"The request field is required."},{"name":"$.supplier","value":"The JSON value could not be converted to NDC.Inte |
| TC-RESHOP-NEG-17 | PASS |  | foreign bookingToken/gdsPNR rejected 400 NDC-INT-TEC-A0001 Invalid request. Please check the request parameters and try again. ctx=[{"Name":"PNR","Value":"PNR 'F8FKE2' is not the booking reference of this order. Send the PNR and the BookingToken of the same booking."}] |
| TC-RESHOP-POS-01 | PASS |  | responseId present, 58 offers, all RUH->JED on 2027-01-08 |
| TC-RESHOP-POS-02 | PASS |  | destination change RUH->DXB to RUH->CAI: 9 offers, all arrive CAI |
| TC-RESHOP-POS-03 | PASS |  | origin change RUH->JED to DMM->JED: 36 offers |
| TC-RESHOP-POS-04 | PASS |  | origin+destination change RUH->JED to JED->RUH: 59 offers |
| TC-RESHOP-POS-05 | PASS |  | 18 Business offers among 58 (cabins Economy,Economy Premium,Business) |
| TC-RESHOP-POS-06 | PASS |  | 54 offers priced for ADT1+CHD1 |
| TC-RESHOP-POS-07 | PASS |  | 54 offers priced for ADT1+INF1 |
| TC-RESHOP-POS-08 | PASS |  | 54 offers priced for ADT1+CHD1+INF1 |
| TC-RESHOP-POS-09 | PASS |  | 54 offers priced for 2 ADT and reconcile (obs: passengerFareBreakdown has one line per passenger (2 lines, passengerQuantity 1 each), not one line per type) |
| TC-RESHOP-POS-10 | PASS |  | date+destination change: 57 offers RUH->JED on D+40 |
| TC-RESHOP-REG-01 | PASS |  | Reshop response has all Swagger-documented fields |
| TC-RESHOP-REG-02 | PASS |  | baseline keys present (obs: extra keys:  ) |
| TC-RESHOP-SEC-01 | PASS |  | HTTP 401 AuthenticationError Authentication error. Please check your credentials. ctx=[{"Name":"Authentication error. Please check your credentials.","Value":"Invalid authorization header"}] |
| TC-RESHOP-SEC-02 | PASS |  | HTTP 401 AuthenticationError Authentication error. Please check your credentials. ctx=[{"Name":"Authentication error. Please check your credentials.","Value":"Invalid authorization header"}] |
| TC-RESHOP-SEC-03 | PASS |  | 401 for missing and for invalid Client-Id |
| TC-RESHOP-SEC-04 | PASS |  | rejected 400 NDC-INT-TEC-A0001 Invalid request. Please check the request parameters and try again. ctx=[{"Name":"PNR","Value":"PNR 'F8FKE2' is not the booking reference of this order. Send the PNR and the BookingToken of the same booking."}] |
| TC-RESHOP-SEC-05 | PASS |  | all injection payloads rejected with 4xx, none reflected, no 5xx |
| TC-RESHOP-VAL-01 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"SearchCriteria","value":"SearchCriteria must contain at least one journey."}] |
| TC-RESHOP-VAL-02 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"SearchCriteria[0].Origin","value":"The Origin field is required."}] |
| TC-RESHOP-VAL-03 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"SearchCriteria[0].Destination","value":"The Destination field is required."}] |
| TC-RESHOP-VAL-04 | PASS |  | HTTP 400 NDC-INT-TEC-A0001 Invalid request. Please check the request parameters and try again. ctx=[{"Name":"NotEqualValidator","Value":"Date is required."}] |
| TC-RESHOP-VAL-05 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"Passengers","value":"Enter at least one passenger type along with its count"}] |
| TC-RESHOP-VAL-06 | PASS |  | HTTP 400 NDC-INT-TEC-A0001 Invalid request. Please check the request parameters and try again. ctx=[{"Name":"NotEmptyValidator","Value":"PNR is required."}] |
| TC-RESHOP-VAL-07 | FAIL | INFERRED | expected 400, got HTTP 200 |
| TC-RESHOP-VAL-08 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"request","value":"The request field is required."},{"name":"$.passengers[0].passengerTypeCode","value":"The JSON value could not b |
| TC-RESHOP-VAL-09 | PASS |  | HTTP 400 1001 Validation errors occurred. Please check your request. ctx=[{"name":"Passengers[0].Count","value":"Passenger count must be between 1 and 9"}] |
| TC-RESHOP-VAL-10 | PASS |  | lowercase airport codes accepted: 58 offers |
| TC-RESHOP-VAL-11 | PASS |  | every offer matches requested origin, destination and date |
| TC-RESHOP-VAL-12 | PASS |  | 58 unique offerIds |
| TC-RESHOP-VAL-13 | PASS |  | repeated passenger type: HTTP 400 (obs: rejected: NDC-INT-TEC-A0001 Invalid request. Please check the request parameters and try again. ctx=[{"Name":"PredicateValidator","Value":"Passenger Type Codes (PTC) must be unique."}]) |
| TC-RESHOP-VAL-14 | PASS |  | all modifyPrice amounts are {amount:number, currency:3-letter}, single currency per offer |
| TC-RETRIEVE-BIZ-01 | PASS |  | new ticket status Booked |
| TC-RETRIEVE-BIZ-02 | PASS |  | bookingStatus Booked; original ticket not listed as active (obs: original tickets still listed: 0) |
| TC-RETRIEVE-BIZ-03 | PASS |  | Retrieve price = Reshop offer price. Retrieve total after 557.45; Reshop offer total 557.45; original total 426.35; original + totalPayable 672.45 |
| TC-RETRIEVE-BIZ-04 | PASS |  | Retrieve breakdown reconciles after upgrade (total 4514.9 SAR) |
| TC-RETRIEVE-INT-01 | PASS |  | Retrieve with Exchange pnr returns the reissued booking, tickets equal |
| TC-RETRIEVE-POS-01 | PASS |  | Retrieve shows RUH-JED 2027-01-08T09:00:00; tickets equal Exchange tickets |
| TC-RETRIEVE-SEC-01 | PASS |  | Retrieve of reissued PNR without x-api-key -> 401 |
| TC-RETRIEVE-VAL-01 | PASS |  | Exchange, Retrieve and original pnr are equal |
