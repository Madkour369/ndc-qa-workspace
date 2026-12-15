# GF-NEG-01 - Invalid / mismatched / cross-booking identifiers on Eligibility, Reshop, Reprice and Exchange

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-RI-SEARCH-NEG-10, TC-RI-SEARCH-NEG-11, TC-RI-SEARCH-NEG-12, TC-RI-SEARCH-NEG-13, TC-RI-REVIEW-NEG-01, TC-RI-REVIEW-NEG-02, TC-RI-REVIEW-NEG-03, TC-RI-COMMIT-NEG-01, TC-RI-COMMIT-NEG-02, TC-RI-SEC-05, FLOW-V2-RI-01-NEGHOP1, FLOW-V2-RI-01-NEGHOP2, FLOW-V2-RI-01-NEGHOP3; #66441 bug patterns: #68363, #68613, #81032-pattern
- **Verdict: FAIL**
- identifier negatives
- PNRs: PBUFVY (voided/cancelled), RODGYH (STILL ACTIVE)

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
| 13 | Reshop | Negative | wrong gdsPNR (TC-RI-SEARCH-NEG-10) | FAIL | HTTP 200 {"responseId":"3a2c890b-ff97-4cd6-8c96-2ca7c25dfda4","supplier":"GulfAir","journeys":{"GF-GF501-1":{"origin":"DXB","dest |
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
| 1 | A_Search | POST api/v2/FlightSearch/Search | 200 | 7005 | 36774d4c-0e35-4d74-a005-3f1cfa3e1f1d | 01_A_Search_req_res.json |
| 2 | A_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5679 | e84e9c89-f663-43b4-9ab3-97fb0ffc942a | 02_A_FareConfirm_req_res.json |
| 3 | A_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 402 | 8d8c0c6e-cd5f-467c-bf3e-24536fcd6a1c | 03_A_AddPassengerDetails_req_res.json |
| 4 | A_Book | POST api/v2/FlightBooking/Book | 200 | 47376 | 630b99ed-045c-45a6-839c-b61b089129d0 | 04_A_Book_req_res.json |
| 5 | A_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 11513 | f526166b-4dbd-4b7c-87cf-9510d3523001 | 05_A_Retrieve_req_res.json |
| 6 | B_Search | POST api/v2/FlightSearch/Search | 200 | 1370 | 27b68b16-1651-4ec3-8858-1ed41e03d850 | 06_B_Search_req_res.json |
| 7 | B_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5192 | 709ed301-f4b6-4953-a930-79a891913bf8 | 07_B_FareConfirm_req_res.json |
| 8 | B_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 165 | ccfb87aa-717e-45d1-80cb-c603121f264a | 08_B_AddPassengerDetails_req_res.json |
| 9 | B_Book | POST api/v2/FlightBooking/Book | 200 | 42806 | 862ca904-7605-40e4-b466-1ba9035c61ba | 09_B_Book_req_res.json |
| 10 | B_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10835 | 738ff3ce-6871-4a2f-892f-43ecb1b6739d | 10_B_Retrieve_req_res.json |
| 11 | Eligibility_unknown_PNR | POST api/v2/Reissue/Eligibility | 409 | 2852 | d4930533-f8b0-4158-bb93-4c72d1413b83 | 11_Eligibility_unknown_PNR_req_res.json |
| 12 | Eligibility_invalid_bookingToken | POST api/v2/Reissue/Eligibility | 400 | 160 | 3360cec8-f5b2-4435-adae-021e650e4cfb | 12_Eligibility_invalid_bookingToken_req_res.json |
| 13 | Eligibility_PNR_A_with_bookingToken_of_B | POST api/v2/Reissue/Eligibility | 409 | 3749 | b1715bcb-db37-487d-a720-c8b79fe6d7fe | 13_Eligibility_PNR_A_with_bookingToken_of_B_req_res.json |
| 14 | Eligibility_missing_bookingToken | POST api/v2/Reissue/Eligibility | 400 | 118 | 94e800b6-80fb-4e6e-a5d6-4c6190110e2c | 14_Eligibility_missing_bookingToken_req_res.json |
| 15 | Eligibility_wrong_gdsPNR | POST api/v2/Reissue/Eligibility | 200 | 5875 | c92aba54-e442-4d2e-b11a-482aec92c359 | 15_Eligibility_wrong_gdsPNR_req_res.json |
| 16 | Eligibility_supplier_EgyptAir_on_GulfAir_PNR | POST api/v2/Reissue/Eligibility | 409 | 122 | d5e6ab9d-9c9e-4430-8825-26290bbb1242 | 16_Eligibility_supplier_EgyptAir_on_GulfAir_PNR_req_res.json |
| 17 | Eligibility_invalid_credentialsSelector_XXX | POST api/v2/Reissue/Eligibility | 400 | 124 | 5d3205ff-e3dc-447e-9c1c-7e0fced564f0 | 17_Eligibility_invalid_credentialsSelector_XXX_req_res.json |
| 18 | Eligibility_other_valid_selector_KSA_on_UAE_booking | POST api/v2/Reissue/Eligibility | 409 | 2712 | 137625df-c1cc-47a8-b72b-5cce5af235da | 18_Eligibility_other_valid_selector_KSA_on_UAE_booking_req_res.json |
| 19 | Reshop_unknown_PNR | POST api/v2/Reissue/Reshop | 409 | 4081 | 21861da1-1ab0-48a4-bdba-e0c844628fae | 19_Reshop_unknown_PNR_req_res.json |
| 20 | Reshop_invalid_bookingToken | POST api/v2/Reissue/Reshop | 400 | 139 | 2076b227-e0a8-4008-b867-b2792310fb3b | 20_Reshop_invalid_bookingToken_req_res.json |
| 21 | Reshop_PNR_A_with_bookingToken_of_B | POST api/v2/Reissue/Reshop | 409 | 2558 | fc554b9f-7bed-4ae8-95b9-20a27349897f | 21_Reshop_PNR_A_with_bookingToken_of_B_req_res.json |
| 22 | Reshop_missing_bookingToken | POST api/v2/Reissue/Reshop | 400 | 119 | 0243d055-65d5-4017-afe9-e0136f5ecb4b | 22_Reshop_missing_bookingToken_req_res.json |
| 23 | Reshop_wrong_gdsPNR | POST api/v2/Reissue/Reshop | 200 | 11281 | 743c69f1-7c73-4266-a3cc-40fc636efd8b | 23_Reshop_wrong_gdsPNR_req_res.json |
| 24 | Reshop_supplier_EgyptAir_on_GulfAir_PNR | POST api/v2/Reissue/Reshop | 409 | 121 | 8dd8a39c-90cc-4c4e-a9b2-79dfb28c53b6 | 24_Reshop_supplier_EgyptAir_on_GulfAir_PNR_req_res.json |
| 25 | Reshop_invalid_credentialsSelector_XXX | POST api/v2/Reissue/Reshop | 400 | 115 | f27d6fc3-67f6-4e92-94c3-5e1eb12459a4 | 25_Reshop_invalid_credentialsSelector_XXX_req_res.json |
| 26 | Reshop_other_valid_selector_KSA_on_UAE_booking | POST api/v2/Reissue/Reshop | 409 | 2644 | ae029b6e-f2a3-42d7-b1e7-9cbe3930f1f9 | 26_Reshop_other_valid_selector_KSA_on_UAE_booking_req_res.json |
| 27 | Reshop_pax_2_ADT_on_1_ADT_booking | POST api/v2/Reissue/Reshop | 200 | 11019 | 38d21b32-9c0e-4e8a-9e0d-079a202ad5ae | 27_Reshop_pax_2_ADT_on_1_ADT_booking_req_res.json |
| 28 | Reshop_pax_CHD_on_ADT_booking | POST api/v2/Reissue/Reshop | 200 | 9275 | de3ebed6-cd09-4bbf-8eef-a0cfea6aedf8 | 28_Reshop_pax_CHD_on_ADT_booking_req_res.json |
| 29 | Reshop_pax_INF_without_adult | POST api/v2/Reissue/Reshop | 400 | 122 | 75f2ca91-5421-4908-92ba-3de80c3c0dd8 | 29_Reshop_pax_INF_without_adult_req_res.json |
| 30 | Reshop_pax_invalid_type_XYZ | POST api/v2/Reissue/Reshop | 400 | 117 | 38187214-ea42-47e9-a031-878e6bd63f90 | 30_Reshop_pax_invalid_type_XYZ_req_res.json |
| 31 | A_Reshop | POST api/v2/Reissue/Reshop | 200 | 9942 | f9303677-bb86-46a8-98a7-9809346f190d | 31_A_Reshop_req_res.json |
| 32 | B_Reshop | POST api/v2/Reissue/Reshop | 200 | 10685 | 7115f7d2-461f-4e34-b367-2f5bd810eabc | 32_B_Reshop_req_res.json |
| 33 | Reprice_ResponseIdA_OfferIdB | POST api/v2/Reissue/Reprice | 200 | 7972 | 1a5d2936-91bf-4ea9-84d8-1dae93dbbd97 | 33_Reprice_ResponseIdA_OfferIdB_req_res.json |
| 34 | Reprice_WithV2SearchIds | POST api/v2/Reissue/Reprice | 409 | 122 | d281148f-d34f-4dbb-ab51-5eb5e3e0faf7 | 34_Reprice_WithV2SearchIds_req_res.json |
| 35 | Reprice_InvalidOfferId | POST api/v2/Reissue/Reprice | 409 | 122 | 592fc7fd-ff7c-48c1-96b3-3753fa178e7e | 35_Reprice_InvalidOfferId_req_res.json |
| 36 | A_Reshop_Rerun | POST api/v2/Reissue/Reshop | 200 | 10770 | fed19a63-1593-43c9-82cd-c01a3ed1cb8e | 36_A_Reshop_Rerun_req_res.json |
| 37 | Reprice_StaleResponseId_AfterRerun | POST api/v2/Reissue/Reprice | 200 | 7796 | 02cab866-c42e-45f2-856f-07dfb4960d7d | 37_Reprice_StaleResponseId_AfterRerun_req_res.json |
| 38 | Exchange_WithoutReprice_ReshopIds | POST api/v2/Reissue/Exchange | 409 | 168 | e36b507c-051d-40ef-a11d-c3eebb50973c | 38_Exchange_WithoutReprice_ReshopIds_req_res.json |
| 39 | B_Reprice | POST api/v2/Reissue/Reprice | 200 | 7973 | 9117b30f-8233-467e-af60-382bc59288d1 | 39_B_Reprice_req_res.json |
| 40 | A_Reprice | POST api/v2/Reissue/Reprice | 200 | 8934 | f0c4cf74-7773-45ba-b1b4-f06ca5720e09 | 40_A_Reprice_req_res.json |
| 41 | Exchange_RepriceA_OfferB | POST api/v2/Reissue/Exchange | 200 | 33088 | 3b81276a-64ec-45aa-9a5d-15838b3efbca | 41_Exchange_RepriceA_OfferB_req_res.json |
| 42 | Exchange_InvalidIds | POST api/v2/Reissue/Exchange | 409 | 123 | 849ce75e-1d69-44ab-9304-297ef75d651c | 42_Exchange_InvalidIds_req_res.json |

## Observations

- A_offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- A_PNR PBUFVY / gdsPNR "" (Book, UAE); tickets GF-722137053477(Booked)
- B_offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-15T07:45:00
- B_PNR RODGYH / gdsPNR "" (Book, UAE); tickets GF-722137053584(Booked)
- !!! cross-booking Exchange was accepted: GF-722137053487(Booked)
- cleanup PBUFVY: Void 200 cid c0093835-2a9f-4e7d-b87f-1cec24aa1ddf ["722137053477:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup RODGYH: Void 409 cid 7fad1d69-a96c-47bb-823b-223a8cc8bbc2 ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 403: Void not allowed on exchanged ticket. Please contact airline
