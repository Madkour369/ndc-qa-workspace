# Gulf Air ne6 retest 2026-12-15: per-bug verdicts

| Bug | Verdict | Case | Case verdict | Check (12-14 FAIL) | Now | Detail now |
|---|---|---|---|---|---|---|
| GF-BUG-01 | Not Fixed | TC/79506_TC-REISSUE-BIZ-03 | FAIL | penalty returned and equal to the fare-rule fee 257 | FAIL | booked ECONOMY SMART; reshop penalty 0; reprice penalty 0 |
| GF-BUG-01 | Not Fixed | TC/79569_TC-RESHOP-BIZ-15 | FAIL | LIGHT (ECONOMY LIGHT): same-family penalty = fare-rule fee 331 | FAIL | HTTP 200; 5 offers; penalties 170 |
| GF-BUG-01 | Not Fixed | TC/79569_TC-RESHOP-BIZ-15 | FAIL | SMART (ECONOMY SMART): same-family penalty = fare-rule fee 257 | FAIL | HTTP 200; 5 offers; penalties 0 |
| GF-BUG-01 | Not Fixed | TC/79569_TC-RESHOP-BIZ-15 | FAIL | FG_SMART (FALCON GOLD SMART): same-family penalty = fare-rule fee 588 | FAIL | HTTP 200; 5 offers; penalties 300 |
| GF-BUG-01 | Not Fixed | GF-BIZ-01 | PASS | Light fare: change penalty or not-changeable | PASS | isChangeable true; same-family penalties 170 (Light fares normally carry a change fee) |
| GF-BUG-02 | Not Fixed | TC/79562_TC-RESHOP-BIZ-08 | FAIL | differences = new minus original on every offer | FAIL | 15/20: new 140/0 vs orig 560/360 -> diff -420/-360, got 140/0; new 2430/345 vs orig 560/360 -> diff 1870/-15, got 2430/345 |
| GF-BUG-02 | Not Fixed | TC/79560_TC-RESHOP-BIZ-06 | FAIL | credited (negative) original taxes listed | FAIL | taxesAndFees [] |
| GF-BUG-03 | Not Fixed | TC/79444_TC-REPRICE-NEG-04 | FAIL | mixed ids rejected | FAIL | HTTP 200 |
| GF-BUG-03 | Not Fixed | TC/79629_TC-EXCHANGE-SEC-08 | FAIL | altered_responseId rejected | FAIL | HTTP 200 |
| GF-BUG-03 | Not Fixed | TC/79629_TC-EXCHANGE-SEC-08 | FAIL | altered_offerId rejected | FAIL | HTTP 200 |
| GF-BUG-03 | Not Fixed | TC/79629_TC-EXCHANGE-SEC-08 | FAIL | nothing exchanged (tickets unchanged) | FAIL | before GF-722137053582(Booked) / after GF-722137053481(Booked) |
| GF-BUG-04 | Not Fixed | TC/79532_TC-REISSUE-SEC-01 | FAIL | no raw supplier payload / credentials in error bodies | FAIL | Reshop 409 raw=true; Reshop 409 raw=true; Eligibility 400 raw=false |
| GF-BUG-04 | Not Fixed | TC/79636_TC-REISSUE-SEC-03 | FAIL | error body has no OriginalSupplierRequest/Response | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking.; raw true / HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not av |
| GF-BUG-04 | Not Fixed | TC/79636_TC-REISSUE-SEC-03 | FAIL | error body has no OriginalSupplierRequest/Response | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking.; raw true / HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not av |
| GF-BUG-04 | Not Fixed | GF-CAP-02 | FAIL | error body does not echo the raw supplier SOAP request/response | FAIL | OriginalSupplierRequest/OriginalSupplierResponse returned (TPConnects SecurityHeader agent, agency name, travel agent id, full order payload) |
| GF-BUG-05 | Not Fixed | TC/79563_TC-RESHOP-BIZ-09 | FAIL | priceDetails.totalAmount = Search totalAmount for the same flight and family | FAIL | 20/20 differ; e.g. ECONOMY SMART reshop 0 vs search 920; ECONOMY FLEX reshop 140 vs search 1060 |
| GF-BUG-05 | Not Fixed | GF-POS-01 | FAIL | offers[].priceDetails equals the V2 Search price of the same flight/RBD/family | FAIL | Reshop priceDetails total 0 AED (base 0, tax 0) vs Search total 920 AED (base 560, tax 360); original booking total 920 AED; modifyPrice.totalPayable 0 |
| GF-BUG-06 | Not Fixed | TC/79507_TC-RESHOP-BIZ-02 | FAIL | every offer carries the date-change penalty in rulesAndPenalties | FAIL | 0/20 offers; priceClasses 4 |
| GF-BUG-06 | Not Fixed | GF-POS-01 | FAIL | exchange penalty text returned (rulesAndPenalties) | FAIL | no rulesAndPenalties/penalty text on any of 20 offers (offer keys: isRepriceRequired,offerId,offerJourneys,passengerFareBreakdown,priceDetails,modifyPrice) |
| GF-BUG-07 | Not Fixed | TC/79538_TC-EXCHANGE-INT-02 | FAIL | Void of the reissued ticket: HTTP 200 and tickets Voided | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / Unknown: Error description not available; after: GF-722137053585(Booked) |
| GF-BUG-07 | Not Fixed | GF-POS-01 | FAIL | reissued ticket can be voided the same day | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / Unknown: Error description not available ""; Retrieve voidCapability before the Void "VoidNotAllowed" |
| GF-BUG-08 | Fixed | all retest bookings (call logs) | PASS | 36 fresh bookings voided before any Exchange: voidCapability on the first Retrieve ["FullVoidOnlyAllowed"]; 0 said VoidNotAllowed but Void returned 200 | | |
| GF-BUG-09 | Not Fixed | TC/79431_TC-RESHOP-NEG-06 | FAIL | Passengers with an extra type not in the booking is rejected | FAIL | HTTP 200 |
| GF-BUG-09 | Not Fixed | TC/79645_TC-RESHOP-NEG-05 | FAIL | Passengers with fewer adults than the booking is rejected (4xx) | FAIL | HTTP 200; 18 offers priced for ADTx2 |
| GF-BUG-10 | Not Fixed | TC/79446_TC-EXCHANGE-NEG-02 | FAIL | second Exchange rejected | FAIL | HTTP 200 |
| GF-BUG-10 | Not Fixed | GF-COM-01 | FAIL | duplicate Exchange after success does not issue another ticket | FAIL | HTTP 200 GF-722137053607(Booked) |
| GF-BUG-10 | Not Fixed | GF-COM-01 | FAIL | Exchange with the superseded first Reprice rejected after the booking was reissued | FAIL | HTTP 200 GF-722137053607(Booked) |
| GF-BUG-11 | Not Fixed | TC/79631_TC-ELIG-SEC-08 | FAIL | same status and error code for both | FAIL | unknown: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. / real+wrong: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check t |
| GF-BUG-11 | Not Fixed | TC/79632_TC-RESHOP-SEC-12 | FAIL | same status and error code | FAIL | unknown: HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. / real+wrong token: HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please c |
| GF-BUG-11 | Not Fixed | GF-NEG-01 | FAIL | unknown PNR | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. [raw supplier SOAP in body] / HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: |
| GF-BUG-11 | Not Fixed | GF-NEG-01 | FAIL | PNR A with bookingToken of B | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 403: Requested PNR/OrderID does not match with the BookingID [raw supplier SOAP in body] / HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 403: Requested PNR/OrderID does |
| GF-BUG-11 | Not Fixed | GF-NEG-01 | FAIL | unknown PNR | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. [raw supplier SOAP in body] / HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: |
| GF-BUG-11 | Not Fixed | GF-NEG-01 | FAIL | PNR A with bookingToken of B | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 403: Requested PNR/OrderID does not match with the BookingID [raw supplier SOAP in body] / HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 403: Requested PNR/OrderID does |
| GF-BUG-12 | Not Fixed | TC/79438_TC-RESHOP-NEG-15 | FAIL | unserved DXB-LYR: HTTP 200 with 0 offers (no error) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available; 0 offers |
| GF-BUG-12 | Not Fixed | GF-VAL-01 | FAIL | unknown origin ZZZ | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available [raw supplier SOAP in body] |
| GF-BUG-12 | Not Fixed | GF-VAL-01 | FAIL | unknown origin XXX | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available [raw supplier SOAP in body] |
| GF-BUG-12 | Not Fixed | GF-VAL-01 | FAIL | far date D+355 | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available [raw supplier SOAP in body] |
| GF-BUG-12 | Not Fixed | GF-VAL-01 | FAIL | beyond schedule D+400 | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available [raw supplier SOAP in body] |
| GF-BUG-13 | Not Fixed | GF-CAP-02 | FAIL | EGY-selector Gulf Air booking created | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / ERR.SP.PROVIDER_ERROR: Unable to switch to EGP & PaymentInfo: 15876.00 EGP & ACCEPTED |
| GF-BUG-14 | Not Fixed | GF-POS-01 | FAIL | flight number format same as Reshop/Reprice | FAIL | reprice marketingFlightNumber "501" / exchange "0501" |
| GF-BUG-14 | Not Fixed | GF-POS-01 | FAIL | tickets carry carrierCode and ticketStatus | PASS | {"PAX1":{"ticketStatus":"Booked","ticketNumber":"722137053480","carrierCode":"GF"}} |
| GF-BUG-15 | Not Fixed | GF-POS-06 | FAIL | Exchange baggage/priceClass references resolve | FAIL | 1/1 dangling |
| GF-BUG-16 | Not Fixed | TC/79469_TC-ELIG-VAL-04 | FAIL | A missing "gdsPNR" field is rejected | FAIL | HTTP 200 |
| GF-BUG-16 | Not Fixed | TC/79471_TC-ELIG-VAL-06 | FAIL | empty gdsPNR rejected | FAIL | HTTP 200 |
| GF-BUG-16 | Not Fixed | GF-NEG-01 | FAIL | wrong gdsPNR | FAIL | HTTP 200 {"isChangeable":true} / HTTP 200 {"responseId":"3a2c890b-ff97-4cd6-8c96-2ca7c25dfda4","supplier":"GulfAir","journeys":{"GF-GF501-1":{"origin":"DXB","dest |
| GF-BUG-16 | Not Fixed | GF-NEG-01 | FAIL | wrong gdsPNR | FAIL | HTTP 200 {"isChangeable":true} / HTTP 200 {"responseId":"3a2c890b-ff97-4cd6-8c96-2ca7c25dfda4","supplier":"GulfAir","journeys":{"GF-GF501-1":{"origin":"DXB","dest |
| GF-BUG-17 | Not Fixed | all retest bookings (call logs) | FAIL | 36 Retrieves after a successful Void: 36 returned 4xx (409 [{"Name":"OK","Value":"Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1"}]), 36 with raw supplier payload | | |
| GF-BUG-18 | Not Fixed | TC/79644_TC-EXCHANGE-BIZ-01 | FAIL | infant still linked to its adult after Exchange | FAIL | before [{"id":"PAX2","parent":"PAX1"}] / after [{"id":"PAX2","parent":null}] |
| GF-BUG-18 | Not Fixed | TC/79589_TC-RETRIEVE-BIZ-07 | FAIL | baggageDetails = repriced offer baggage | FAIL | retrieve [] / reprice [] |
| GF-BUG-19 | Fixed | TC/79594_TC-RESHOP-VAL-16 | PASS | offset_plus4: no server error and offers depart on 2027-01-10 | PASS | HTTP 200; departure days 2027-01-11 |
| GF-BUG-20 | Not Fixed | TC/79602_TC-RESHOP-VAL-17 | FAIL | A numeric supplier value is rejected and never routes to another supplier | FAIL | HTTP 409 OperationNotSupported / This action is not currently supported by the selected supplier. / OperationNotSupported: SabreNdc does not exists |
| GF-BUG-20 | Not Fixed | TC/79634_TC-ELIG-SEC-09 | FAIL | supplier "gulfair" rejected | FAIL | HTTP 200 / HTTP 200 |
| GF-BUG-20 | Not Fixed | TC/79634_TC-ELIG-SEC-09 | FAIL | supplier "GULFAIR" rejected | FAIL | HTTP 200 / HTTP 200 |
| GF-BUG-20 | Not Fixed | TC/79634_TC-ELIG-SEC-09 | FAIL | supplier " GulfAir " rejected | FAIL | HTTP 200 |
| GF-BUG-21 | Not Fixed | TC/79635_TC-REISSUE-SEC-02 | FAIL | Void of A with B's ticket numbers rejected | FAIL | HTTP 200 |
| GF-BUG-22 | Not Fixed | TC/79686_TC-SPLIT-POS-04 | FAIL | partial paxIds selection rejected with 409 (Gulf Air has no split support) | FAIL | HTTP 200; 20 offers priced for ADTx2 |
| GF-BUG-22 | Not Fixed | TC/79686_TC-SPLIT-POS-04 | FAIL | Exchange of a partial selection does not reissue the passengers that were not selected | FAIL | HTTP 200; selected PAX2; tickets before {"PAX1":"722137053473","PAX2":"722137053474"} after {"PAX1":"722137053587","PAX2":"722137053588"}; reissued PAX1,PAX2; Exchange pnr RYWLQO (parent RYWLQO); originalPnr absent |
| GF-BUG-22 | Not Fixed | TC/79657_TC-SPLIT-POS-02 | FAIL | partial paxIds selection rejected with 409 (Gulf Air has no split support) | FAIL | HTTP 200; 18 offers priced for ADTx2 |
| GF-BUG-22 | Not Fixed | TC/79656_TC-SPLIT-REG-01 | FAIL | isChangeable = true and isSplitSupported = false | FAIL | HTTP 200 {"isChangeable":true} (isSplitSupported absent) |
| GF-BUG-22 | Not Fixed | TC/79661_TC-SPLIT-VAL-01 | FAIL | count greater than the number of paxIds is rejected (4xx, no 5xx) | FAIL | HTTP 200; 18 offers priced for ADTx2; sent [{"passengerTypeCode":"ADT","count":2,"paxIds":["PAX1"]}] |
| GF-BUG-23 | Not Fixed | TC/TC-RI-SEARCH-BND-03 | FAIL | infant aged 2 on D+37: Reshop rejected, or offers price the passenger as CHD | FAIL | HTTP 200; offer passenger types ADT,INF |
| GF-BUG-24 | Not Fixed | TC/79510_TC-RESHOP-BIZ-03 | FAIL | Economy offers returned for the Business booking | FAIL | 0/10 Economy offers (cabins: BUSINESS) |
| GF-BUG-25 | Not Fixed | TC/79616_TC-RESHOP-SEC-09 | FAIL | 5 MB body: rejected (4xx) within 60 s, no 5xx | FAIL | HTTP 200 17053 ms  |
