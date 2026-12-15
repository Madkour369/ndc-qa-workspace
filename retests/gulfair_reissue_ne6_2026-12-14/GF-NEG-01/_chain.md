# GF-NEG-01 - Invalid / mismatched / cross-booking identifiers on Eligibility, Reshop, Reprice and Exchange

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RI-SEARCH-NEG-10, TC-RI-SEARCH-NEG-11, TC-RI-SEARCH-NEG-12, TC-RI-SEARCH-NEG-13, TC-RI-REVIEW-NEG-01, TC-RI-REVIEW-NEG-02, TC-RI-REVIEW-NEG-03, TC-RI-COMMIT-NEG-01, TC-RI-COMMIT-NEG-02, TC-RI-SEC-05, FLOW-V2-RI-01-NEGHOP1, FLOW-V2-RI-01-NEGHOP2, FLOW-V2-RI-01-NEGHOP3; #66441 bug patterns: #68363, #68613, #81032-pattern
- **Verdict: FAIL**
- identifier negatives
- PNRs: QOXPBH (voided/cancelled), QXZZKJ (STILL ACTIVE)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Negative | unknown PNR (TC-RI-SEARCH-NEG-10 / #68363) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. [raw supplier SOAP in body] |
| 2 | Eligibility | Negative | invalid bookingToken (TC-RI-SEARCH-NEG-11) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is an invalid token for TPC provider. |
| 3 | Eligibility | Negative | PNR A with bookingToken of B (TC-RI-SEARCH-NEG-11) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 403: Requested PNR/OrderID does not match with the BookingID [raw supplier SOAP in body] |
| 4 | Eligibility | Negative | missing bookingToken (TC-RI-SEARCH-VAL-01) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is required for TPConnects. |
| 5 | Eligibility | Negative | wrong gdsPNR (TC-RI-SEARCH-NEG-10) | FAIL | HTTP 200 {"isChangeable":true} |
| 6 | Eligibility | Negative | supplier EgyptAir on GulfAir PNR (TC-RI-SEARCH-NEG-13) | FAIL | HTTP 409 OperationNotSupported / This action is not currently supported by the selected supplier. / OperationNotSupported: EgyptAir does not exists |
| 7 | Eligibility | Negative | invalid credentialsSelector XXX (TC-RI-SEC-10) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.credentialsSelector: The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.SharedTypes.CredentialsSelector. Path: $.credentialsSelector / LineNumber: 0 / BytePositionI |
| 8 | Eligibility | Negative | other valid selector KSA on UAE booking (TC-RI-SEC-05) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. [raw supplier SOAP in body] |
| 9 | Reshop | Negative | unknown PNR (TC-RI-SEARCH-NEG-10 / #68363) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. [raw supplier SOAP in body] |
| 10 | Reshop | Negative | invalid bookingToken (TC-RI-SEARCH-NEG-11) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is an invalid token for TPC provider. |
| 11 | Reshop | Negative | PNR A with bookingToken of B (TC-RI-SEARCH-NEG-11) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 403: Requested PNR/OrderID does not match with the BookingID [raw supplier SOAP in body] |
| 12 | Reshop | Negative | missing bookingToken (TC-RI-SEARCH-VAL-01) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is required for TPConnects. |
| 13 | Reshop | Negative | wrong gdsPNR (TC-RI-SEARCH-NEG-10) | FAIL | HTTP 200 {"responseId":"2b351412-fce0-4f35-9fae-c76b9c612d4f","supplier":"GulfAir","journeys":{"GF-GF501-1":{"origin":"DXB","dest |
| 14 | Reshop | Negative | supplier EgyptAir on GulfAir PNR (TC-RI-SEARCH-NEG-13) | FAIL | HTTP 409 OperationNotSupported / This action is not currently supported by the selected supplier. / OperationNotSupported: EgyptAir does not exists |
| 15 | Reshop | Negative | invalid credentialsSelector XXX (TC-RI-SEC-10) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.credentialsSelector: The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.SharedTypes.CredentialsSelector. Path: $.credentialsSelector / LineNumber: 0 / BytePositionI |
| 16 | Reshop | Negative | other valid selector KSA on UAE booking (TC-RI-SEC-05) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. [raw supplier SOAP in body] |
| 17 | Reshop | Negative | passengers not matching the booking rejected: 2_ADT_on_1_ADT_booking (TC-RI-SEARCH-NEG-12) | FAIL | HTTP 200 20 offers |
| 18 | Reshop | Negative | passengers not matching the booking rejected: CHD_on_ADT_booking (TC-RI-SEARCH-NEG-12) | FAIL | HTTP 200 20 offers |
| 19 | Reshop | Negative | passengers not matching the booking rejected: INF_without_adult (TC 79675) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: INF count must be less than or equal to ADT count.  |
| 20 | Reshop | Validation | invalid passengerTypeCode XYZ rejected with 400 (TC-RI-SEARCH-VAL-01) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.passengers[0].passengerTypeCode: The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.PassengerTypeCodes. Path: $.passengers[0].passengerTypeCode / LineNumber: 0 / By |
| 21 | Reprice | Negative | responseId of A with offerId of B rejected (TC-RI-REVIEW-NEG-01) | FAIL | HTTP 200 |
| 22 | Reprice | Negative | new-booking Search ids rejected by Reprice (TC-RI-REVIEW-NEG-03) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response. |
| 23 | Reprice | Negative | unknown offerId rejected with 4xx (FLOW-V2-RI-01-NEGHOP2) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response. |
| 24 | Reprice | Negative | offer from an earlier Reshop after a re-run (TC-RI-REVIEW-NEG-02) | INFO | HTTP 200 (accepted = earlier search still valid) |
| 25 | Exchange | Negative | Exchange without a prior Reprice rejected (TC-RI-COMMIT-NEG-01) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response. |
| 26 | Exchange | Negative | Exchange with responseId of A and offer of B rejected (TC-RI-COMMIT-NEG-02 / FLOW-V2-RI-01-NEGHOP3) | FAIL | HTTP 200 |
| 27 | Exchange | Negative | Exchange with unknown ids rejected with 4xx (FLOW-V2-RI-01-NEGHOP3) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was not found, has expired or was already exchanged. Run the reissue reshop again and select an offer from the new response. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | A_Search | POST api/v2/FlightSearch/Search | 200 | 1270 | 4364cd68-8b7d-4497-b11c-b39e83f57fd3 | 01_A_Search_req_res.json |
| 2 | A_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5071 | 424b9ff7-7782-43df-b80f-7d61604c800f | 02_A_FareConfirm_req_res.json |
| 3 | A_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 166 | badbd88b-b097-4e63-8270-cc6f645d263f | 03_A_AddPassengerDetails_req_res.json |
| 4 | A_Book | POST api/v2/FlightBooking/Book | 200 | 37971 | d0b92bb0-b916-4488-9255-31206a9a4e5a | 04_A_Book_req_res.json |
| 5 | A_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9064 | f54f2404-3ecb-4945-89b8-f0cd750a3f63 | 05_A_Retrieve_req_res.json |
| 6 | B_Search | POST api/v2/FlightSearch/Search | 200 | 1575 | 24eecb2a-b6a3-47d3-a1e4-ab31653f55c5 | 06_B_Search_req_res.json |
| 7 | B_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5187 | 217427bf-5301-4adc-957a-a696808243d9 | 07_B_FareConfirm_req_res.json |
| 8 | B_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 198 | db4f6039-4539-46c6-8788-1f38a52e6528 | 08_B_AddPassengerDetails_req_res.json |
| 9 | B_Book | POST api/v2/FlightBooking/Book | 200 | 37951 | c0f33766-bf07-4726-bba3-26205507aab0 | 09_B_Book_req_res.json |
| 10 | B_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8547 | 47f5f941-0415-4827-9e66-82bd62440fae | 10_B_Retrieve_req_res.json |
| 11 | Eligibility_unknown_PNR | POST api/v2/Reissue/Eligibility | 409 | 1643 | a5875cba-6a37-440f-b1b9-2b05d3b0d168 | 11_Eligibility_unknown_PNR_req_res.json |
| 12 | Eligibility_invalid_bookingToken | POST api/v2/Reissue/Eligibility | 400 | 135 | 3423ccdf-9b92-4e00-8c27-1ed78408e243 | 12_Eligibility_invalid_bookingToken_req_res.json |
| 13 | Eligibility_PNR_A_with_bookingToken_of_B | POST api/v2/Reissue/Eligibility | 409 | 1720 | a82b92f0-b5fd-493f-9fa4-7e21a5dbdb5f | 13_Eligibility_PNR_A_with_bookingToken_of_B_req_res.json |
| 14 | Eligibility_missing_bookingToken | POST api/v2/Reissue/Eligibility | 400 | 129 | a1e22243-0477-4642-a78b-19e4d3cbb670 | 14_Eligibility_missing_bookingToken_req_res.json |
| 15 | Eligibility_wrong_gdsPNR | POST api/v2/Reissue/Eligibility | 200 | 3463 | 2654e655-33e7-4856-8d33-d9dc9240323f | 15_Eligibility_wrong_gdsPNR_req_res.json |
| 16 | Eligibility_supplier_EgyptAir_on_GulfAir_PNR | POST api/v2/Reissue/Eligibility | 409 | 131 | c3bf3e85-6aa4-4421-8119-ee42b51636f6 | 16_Eligibility_supplier_EgyptAir_on_GulfAir_PNR_req_res.json |
| 17 | Eligibility_invalid_credentialsSelector_XXX | POST api/v2/Reissue/Eligibility | 400 | 127 | d8162297-c86d-4367-8a8f-af3a104e9749 | 17_Eligibility_invalid_credentialsSelector_XXX_req_res.json |
| 18 | Eligibility_other_valid_selector_KSA_on_UAE_booking | POST api/v2/Reissue/Eligibility | 409 | 1740 | 151ee728-3c13-4149-92ac-636a0333618f | 18_Eligibility_other_valid_selector_KSA_on_UAE_booking_req_res.json |
| 19 | Reshop_unknown_PNR | POST api/v2/Reissue/Reshop | 409 | 1680 | d50427c2-4afc-4382-a135-2e6e0c645d69 | 19_Reshop_unknown_PNR_req_res.json |
| 20 | Reshop_invalid_bookingToken | POST api/v2/Reissue/Reshop | 400 | 145 | 06f5d5d1-abf7-4393-9fb3-9538b9c8df1c | 20_Reshop_invalid_bookingToken_req_res.json |
| 21 | Reshop_PNR_A_with_bookingToken_of_B | POST api/v2/Reissue/Reshop | 409 | 1638 | 55e46d08-446d-47ea-84df-10c2d2c565e2 | 21_Reshop_PNR_A_with_bookingToken_of_B_req_res.json |
| 22 | Reshop_missing_bookingToken | POST api/v2/Reissue/Reshop | 400 | 129 | e930ed0b-2c3b-47f5-8839-b9d0bfbf385f | 22_Reshop_missing_bookingToken_req_res.json |
| 23 | Reshop_wrong_gdsPNR | POST api/v2/Reissue/Reshop | 200 | 9378 | 35ac2c72-d174-4d12-a500-b3a26894f012 | 23_Reshop_wrong_gdsPNR_req_res.json |
| 24 | Reshop_supplier_EgyptAir_on_GulfAir_PNR | POST api/v2/Reissue/Reshop | 409 | 127 | b6b36797-733b-4ecd-839a-e8a9677a929f | 24_Reshop_supplier_EgyptAir_on_GulfAir_PNR_req_res.json |
| 25 | Reshop_invalid_credentialsSelector_XXX | POST api/v2/Reissue/Reshop | 400 | 126 | 63285c95-92a2-41f7-a0c4-d13b0ce521be | 25_Reshop_invalid_credentialsSelector_XXX_req_res.json |
| 26 | Reshop_other_valid_selector_KSA_on_UAE_booking | POST api/v2/Reissue/Reshop | 409 | 1703 | 20bc5f0a-c7fe-4b6a-9993-6f1c45782bfd | 26_Reshop_other_valid_selector_KSA_on_UAE_booking_req_res.json |
| 27 | Reshop_pax_2_ADT_on_1_ADT_booking | POST api/v2/Reissue/Reshop | 200 | 9374 | adc8da8a-92bd-417a-b1af-189806344dba | 27_Reshop_pax_2_ADT_on_1_ADT_booking_req_res.json |
| 28 | Reshop_pax_CHD_on_ADT_booking | POST api/v2/Reissue/Reshop | 200 | 9640 | eea1bb30-ec11-4d75-9844-f80fc73d2aaa | 28_Reshop_pax_CHD_on_ADT_booking_req_res.json |
| 29 | Reshop_pax_INF_without_adult | POST api/v2/Reissue/Reshop | 400 | 136 | 6190edb1-fb13-45a4-833f-395d0cc1301c | 29_Reshop_pax_INF_without_adult_req_res.json |
| 30 | Reshop_pax_invalid_type_XYZ | POST api/v2/Reissue/Reshop | 400 | 131 | 0df53d52-dd5d-4a44-8915-80b1c3d93946 | 30_Reshop_pax_invalid_type_XYZ_req_res.json |
| 31 | A_Reshop | POST api/v2/Reissue/Reshop | 200 | 9601 | d1be2ea6-b5c8-4889-8624-b1c0c9875da4 | 31_A_Reshop_req_res.json |
| 32 | B_Reshop | POST api/v2/Reissue/Reshop | 200 | 9612 | 8dbb5b5b-d75b-433b-a2b9-812d844d6e48 | 32_B_Reshop_req_res.json |
| 33 | Reprice_ResponseIdA_OfferIdB | POST api/v2/Reissue/Reprice | 200 | 7913 | baae8754-f1b4-43da-a583-644a2e8857d0 | 33_Reprice_ResponseIdA_OfferIdB_req_res.json |
| 34 | Reprice_WithV2SearchIds | POST api/v2/Reissue/Reprice | 409 | 145 | f828bd90-6552-4108-a64a-d723f972e691 | 34_Reprice_WithV2SearchIds_req_res.json |
| 35 | Reprice_InvalidOfferId | POST api/v2/Reissue/Reprice | 409 | 153 | e9794316-dd4e-4811-a3d9-8f6793c08c52 | 35_Reprice_InvalidOfferId_req_res.json |
| 36 | A_Reshop_Rerun | POST api/v2/Reissue/Reshop | 200 | 9677 | 50311a0a-d35c-4f89-9d8a-fbd97ba743ed | 36_A_Reshop_Rerun_req_res.json |
| 37 | Reprice_StaleResponseId_AfterRerun | POST api/v2/Reissue/Reprice | 200 | 7794 | caede0eb-b7a7-4038-a937-1499f908964d | 37_Reprice_StaleResponseId_AfterRerun_req_res.json |
| 38 | Exchange_WithoutReprice_ReshopIds | POST api/v2/Reissue/Exchange | 409 | 145 | eb57983f-9c16-4204-97cc-0ba61e73e270 | 38_Exchange_WithoutReprice_ReshopIds_req_res.json |
| 39 | B_Reprice | POST api/v2/Reissue/Reprice | 200 | 7935 | 03e96c35-c142-4141-b40d-3bf9eca36c4c | 39_B_Reprice_req_res.json |
| 40 | A_Reprice | POST api/v2/Reissue/Reprice | 200 | 7708 | 9bb6bafd-4fbe-47b8-b5cf-20d933adca3f | 40_A_Reprice_req_res.json |
| 41 | Exchange_RepriceA_OfferB | POST api/v2/Reissue/Exchange | 200 | 29310 | 0ea84638-9cde-45aa-85a1-20e25b7f09b6 | 41_Exchange_RepriceA_OfferB_req_res.json |
| 42 | Exchange_InvalidIds | POST api/v2/Reissue/Exchange | 409 | 161 | 40f38511-d360-457d-b732-e5726571ebb2 | 42_Exchange_InvalidIds_req_res.json |

## Observations

- A_offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- A_PNR QOXPBH / gdsPNR "" (Book, UAE); tickets GF-722137052117(Booked)
- B_offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- B_PNR QXZZKJ / gdsPNR "" (Book, UAE); tickets GF-722137052044(Booked)
- !!! cross-booking Exchange was accepted: null-722137052118(Booked)
- cleanup QOXPBH: Void 200 cid aaae71cd-534f-4cc9-9c83-968dca20cf7b ["722137052117:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup QXZZKJ: Void 409 cid 43918ab1-ceaf-4c71-aa88-9e56b6f591da ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 403: Void not allowed on exchanged ticket. Please contact airline
