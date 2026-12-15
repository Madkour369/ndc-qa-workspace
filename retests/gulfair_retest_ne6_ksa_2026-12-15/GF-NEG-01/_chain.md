# GF-NEG-01 - Invalid / mismatched / cross-booking identifiers on Eligibility, Reshop, Reprice and Exchange

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Negative; #66441 test cases: TC-RI-SEARCH-NEG-10, TC-RI-SEARCH-NEG-11, TC-RI-SEARCH-NEG-12, TC-RI-SEARCH-NEG-13, TC-RI-REVIEW-NEG-01, TC-RI-REVIEW-NEG-02, TC-RI-REVIEW-NEG-03, TC-RI-COMMIT-NEG-01, TC-RI-COMMIT-NEG-02, TC-RI-SEC-05, FLOW-V2-RI-01-NEGHOP1, FLOW-V2-RI-01-NEGHOP2, FLOW-V2-RI-01-NEGHOP3; #66441 bug patterns: #68363, #68613, #81032-pattern
- **Verdict: FAIL**
- identifier negatives
- PNRs: PAOAHK (voided/cancelled), RSBTXD (STILL ACTIVE)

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
| 8 | Eligibility | Negative | other valid selector KSA on UAE booking (TC-RI-SEC-05) | FAIL | HTTP 200 {"isChangeable":true} |
| 9 | Reshop | Negative | unknown PNR (TC-RI-SEARCH-NEG-10 / #68363) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. [raw supplier SOAP in body] |
| 10 | Reshop | Negative | invalid bookingToken (TC-RI-SEARCH-NEG-11) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is an invalid token for TPC provider. |
| 11 | Reshop | Negative | PNR A with bookingToken of B (TC-RI-SEARCH-NEG-11) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 403: Requested PNR/OrderID does not match with the BookingID [raw supplier SOAP in body] |
| 12 | Reshop | Negative | missing bookingToken (TC-RI-SEARCH-VAL-01) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / bookingToken: Booking Token is required for TPConnects. |
| 13 | Reshop | Negative | wrong gdsPNR (TC-RI-SEARCH-NEG-10) | FAIL | HTTP 200 {"responseId":"079fb2c8-dd85-40f6-a16a-39804563d643","supplier":"GulfAir","journeys":{"GF-GF501-1":{"origin":"DXB","dest |
| 14 | Reshop | Negative | supplier EgyptAir on GulfAir PNR (TC-RI-SEARCH-NEG-13) | FAIL | HTTP 409 OperationNotSupported / This action is not currently supported by the selected supplier. / OperationNotSupported: EgyptAir does not exists |
| 15 | Reshop | Negative | invalid credentialsSelector XXX (TC-RI-SEC-10) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.credentialsSelector: The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.SharedTypes.CredentialsSelector. Path: $.credentialsSelector / LineNumber: 0 / BytePositionI |
| 16 | Reshop | Negative | other valid selector KSA on UAE booking (TC-RI-SEC-05) | FAIL | HTTP 200 {"responseId":"de080bd9-6975-4c37-8e8b-a023931ef98a","supplier":"GulfAir","journeys":{"GF-GF501-1":{"origin":"DXB","dest |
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
| 1 | A_Search | POST api/v2/FlightSearch/Search | 200 | 5429 | 9972c464-16a3-4637-808d-76b2efa5726c | 01_A_Search_req_res.json |
| 2 | A_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 7094 | f8dcc601-4245-41ec-8271-d45c01ae616f | 02_A_FareConfirm_req_res.json |
| 3 | A_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 1191 | a15d1b0a-6d80-497c-966e-b20bd98513c0 | 03_A_AddPassengerDetails_req_res.json |
| 4 | A_Book | POST api/v2/FlightBooking/Book | 200 | 48332 | 376220c5-4914-4aef-aa4f-9b61166d7261 | 04_A_Book_req_res.json |
| 5 | A_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12374 | ab781eed-62ff-4f81-a693-f88d28561a29 | 05_A_Retrieve_req_res.json |
| 6 | B_Search | POST api/v2/FlightSearch/Search | 200 | 1963 | 8cf3e351-f53b-4b95-bc5d-e4f9454788f3 | 06_B_Search_req_res.json |
| 7 | B_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5906 | abaad1ba-8751-4cc3-b1ce-2287fd0852b8 | 07_B_FareConfirm_req_res.json |
| 8 | B_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 182 | 77995251-33c5-46b5-a87d-30905854f067 | 08_B_AddPassengerDetails_req_res.json |
| 9 | B_Book | POST api/v2/FlightBooking/Book | 200 | 42130 | 8f3e0730-9981-4fdb-9305-d60fb6cc11c7 | 09_B_Book_req_res.json |
| 10 | B_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9155 | 2b2431ba-7b72-425b-9125-835ad494890c | 10_B_Retrieve_req_res.json |
| 11 | Eligibility_unknown_PNR | POST api/v2/Reissue/Eligibility | 409 | 2564 | 05fcba76-cd41-4b3a-9f4c-7b694c4f37f3 | 11_Eligibility_unknown_PNR_req_res.json |
| 12 | Eligibility_invalid_bookingToken | POST api/v2/Reissue/Eligibility | 400 | 170 | e7d8f7b7-fd81-433c-9e36-560746d877dc | 12_Eligibility_invalid_bookingToken_req_res.json |
| 13 | Eligibility_PNR_A_with_bookingToken_of_B | POST api/v2/Reissue/Eligibility | 409 | 2142 | e29eae4d-7df9-488a-8755-cb8e294191d4 | 13_Eligibility_PNR_A_with_bookingToken_of_B_req_res.json |
| 14 | Eligibility_missing_bookingToken | POST api/v2/Reissue/Eligibility | 400 | 118 | 9092a42a-729a-42c5-8ad0-7592049305af | 14_Eligibility_missing_bookingToken_req_res.json |
| 15 | Eligibility_wrong_gdsPNR | POST api/v2/Reissue/Eligibility | 200 | 7034 | fece0143-cf2e-40f1-8a0f-9157e3c3266f | 15_Eligibility_wrong_gdsPNR_req_res.json |
| 16 | Eligibility_supplier_EgyptAir_on_GulfAir_PNR | POST api/v2/Reissue/Eligibility | 409 | 129 | b2e49d28-19c3-4b64-9eb7-d36994f81646 | 16_Eligibility_supplier_EgyptAir_on_GulfAir_PNR_req_res.json |
| 17 | Eligibility_invalid_credentialsSelector_XXX | POST api/v2/Reissue/Eligibility | 400 | 126 | 618266da-30a4-471a-a950-81c73dfa788d | 17_Eligibility_invalid_credentialsSelector_XXX_req_res.json |
| 18 | Eligibility_other_valid_selector_KSA_on_UAE_booking | POST api/v2/Reissue/Eligibility | 200 | 5516 | 9ff21544-e061-46bb-bf05-893d2a8c431b | 18_Eligibility_other_valid_selector_KSA_on_UAE_booking_req_res.json |
| 19 | Reshop_unknown_PNR | POST api/v2/Reissue/Reshop | 409 | 2874 | 25cfc5ae-400b-4c21-b14a-b5c306112d4f | 19_Reshop_unknown_PNR_req_res.json |
| 20 | Reshop_invalid_bookingToken | POST api/v2/Reissue/Reshop | 400 | 144 | 14706193-6804-4b9c-ae70-a6ae0d5448b4 | 20_Reshop_invalid_bookingToken_req_res.json |
| 21 | Reshop_PNR_A_with_bookingToken_of_B | POST api/v2/Reissue/Reshop | 409 | 4098 | b35b8e06-2ae7-4374-91d3-814c84224cd6 | 21_Reshop_PNR_A_with_bookingToken_of_B_req_res.json |
| 22 | Reshop_missing_bookingToken | POST api/v2/Reissue/Reshop | 400 | 140 | 2cce499c-4453-477a-ba8b-bab4f936ee3b | 22_Reshop_missing_bookingToken_req_res.json |
| 23 | Reshop_wrong_gdsPNR | POST api/v2/Reissue/Reshop | 200 | 10985 | 3e6da9c3-9044-4216-972f-ca90ee3d1bbe | 23_Reshop_wrong_gdsPNR_req_res.json |
| 24 | Reshop_supplier_EgyptAir_on_GulfAir_PNR | POST api/v2/Reissue/Reshop | 409 | 122 | fa724d1c-f83b-4b63-a45a-ba52c4615518 | 24_Reshop_supplier_EgyptAir_on_GulfAir_PNR_req_res.json |
| 25 | Reshop_invalid_credentialsSelector_XXX | POST api/v2/Reissue/Reshop | 400 | 125 | 70febc90-5fde-4b07-bccc-a57e5ea424ef | 25_Reshop_invalid_credentialsSelector_XXX_req_res.json |
| 26 | Reshop_other_valid_selector_KSA_on_UAE_booking | POST api/v2/Reissue/Reshop | 200 | 10045 | b670bd17-1c53-40da-9e67-d5af872a9547 | 26_Reshop_other_valid_selector_KSA_on_UAE_booking_req_res.json |
| 27 | Reshop_pax_2_ADT_on_1_ADT_booking | POST api/v2/Reissue/Reshop | 200 | 9734 | e956cbd4-125e-4b00-bbaf-3b6be06beab6 | 27_Reshop_pax_2_ADT_on_1_ADT_booking_req_res.json |
| 28 | Reshop_pax_CHD_on_ADT_booking | POST api/v2/Reissue/Reshop | 200 | 9638 | d49df888-ab30-4b75-b70d-bdf8d267c023 | 28_Reshop_pax_CHD_on_ADT_booking_req_res.json |
| 29 | Reshop_pax_INF_without_adult | POST api/v2/Reissue/Reshop | 400 | 134 | d0c5169a-f090-4835-bd33-ea5d22f54954 | 29_Reshop_pax_INF_without_adult_req_res.json |
| 30 | Reshop_pax_invalid_type_XYZ | POST api/v2/Reissue/Reshop | 400 | 130 | 0e14ba06-84bb-4036-9a8f-4dfdd302d787 | 30_Reshop_pax_invalid_type_XYZ_req_res.json |
| 31 | A_Reshop | POST api/v2/Reissue/Reshop | 200 | 9732 | c23a0708-0f94-4865-93e3-48b14dc056f1 | 31_A_Reshop_req_res.json |
| 32 | B_Reshop | POST api/v2/Reissue/Reshop | 200 | 12232 | 1eb8c882-7074-40ce-b899-f9e77afa9f8e | 32_B_Reshop_req_res.json |
| 33 | Reprice_ResponseIdA_OfferIdB | POST api/v2/Reissue/Reprice | 200 | 7987 | 49982621-2bbd-4e25-93ae-c62deb74cc5c | 33_Reprice_ResponseIdA_OfferIdB_req_res.json |
| 34 | Reprice_WithV2SearchIds | POST api/v2/Reissue/Reprice | 409 | 131 | a05422c0-7fa0-4bc3-80cf-638a9ecd066c | 34_Reprice_WithV2SearchIds_req_res.json |
| 35 | Reprice_InvalidOfferId | POST api/v2/Reissue/Reprice | 409 | 129 | 5f9965f8-7641-414f-a629-152423f0b26c | 35_Reprice_InvalidOfferId_req_res.json |
| 36 | A_Reshop_Rerun | POST api/v2/Reissue/Reshop | 200 | 10158 | 1d59b749-2876-4c07-8a7a-af94d62cefc9 | 36_A_Reshop_Rerun_req_res.json |
| 37 | Reprice_StaleResponseId_AfterRerun | POST api/v2/Reissue/Reprice | 200 | 7922 | 3ef3eb80-037d-4198-8161-f78e46e1c59e | 37_Reprice_StaleResponseId_AfterRerun_req_res.json |
| 38 | Exchange_WithoutReprice_ReshopIds | POST api/v2/Reissue/Exchange | 409 | 193 | 8d42a3d3-abb9-4551-b20f-5f22d84b15a1 | 38_Exchange_WithoutReprice_ReshopIds_req_res.json |
| 39 | B_Reprice | POST api/v2/Reissue/Reprice | 200 | 8357 | c4a2e0f8-157b-4ac1-bd8e-2ce8df7a5d41 | 39_B_Reprice_req_res.json |
| 40 | A_Reprice | POST api/v2/Reissue/Reprice | 200 | 8730 | 0454b10a-1191-49df-90b3-a09ef0845a0f | 40_A_Reprice_req_res.json |
| 41 | Exchange_RepriceA_OfferB | POST api/v2/Reissue/Exchange | 200 | 33181 | 56edb563-0868-4c1a-a861-1fe8b465e1ff | 41_Exchange_RepriceA_OfferB_req_res.json |
| 42 | Exchange_InvalidIds | POST api/v2/Reissue/Exchange | 409 | 123 | c8e78016-f732-4d27-a503-c870c7cb00da | 42_Exchange_InvalidIds_req_res.json |

## Observations

- A_offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- A_PNR PAOAHK / gdsPNR "" (Book, KSA); tickets GF-722137054021(Booked)
- B_offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-15T07:45:00
- B_PNR RSBTXD / gdsPNR "" (Book, KSA); tickets GF-722137054027(Booked)
- !!! cross-booking Exchange was accepted: GF-722137053880(Booked)
- cleanup PAOAHK: Void 200 cid 91ca41d2-1989-4e09-98f5-8a0e7b54e98e ["722137054021:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup RSBTXD: Void 409 cid 2427b1c2-6539-4ccd-aa25-60d2594cb7ce ; Retrieve after: HTTP 200; STILL ACTIVE NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 403: Void not allowed on exchanged ticket. Please contact airline
