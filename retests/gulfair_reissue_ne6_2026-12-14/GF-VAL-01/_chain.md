# GF-VAL-01 - Reshop request validation: airports, dates, criteria, field types, JSON/Content-Type, injection

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RI-SEARCH-NEG-04, TC-RI-SEARCH-NEG-05, TC-RI-SEARCH-NEG-01, TC-RI-SEARCH-NEG-07, TC-RI-SEARCH-NEG-08, TC-RI-SEARCH-NEG-09, TC-RI-SEARCH-BND-01, TC-RI-SEARCH-VAL-01, TC-RI-NFR-04, TC-RI-SEC-07; #66441 bug patterns: #68613, #68621, #79451
- **Verdict: FAIL**
- Reshop/Eligibility/Reprice/Exchange validation
- PNRs: TFFPSJ (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | lowercase airports dxb bah (lowercase handling (accepted or a clean 400)) | PASS | HTTP 200 (20 offers) |
| 2 | Reshop | Negative | unknown origin ZZZ (#68621 / TC-RI-SEARCH-NEG-09) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available [raw supplier SOAP in body] |
| 3 | Reshop | Negative | unknown origin XXX (#68621) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available [raw supplier SOAP in body] |
| 4 | Reshop | Validation | malformed airport D1 (TC-RI-SEARCH-NEG-09) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SearchCriteria[0].Origin: Origin must be a 3-letter IATA airport/city code. |
| 5 | Reshop | Validation | four letter airport DXBB (TC-RI-SEARCH-NEG-09) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SearchCriteria[0].Origin: Origin must be a 3-letter IATA airport/city code. |
| 6 | Reshop | Validation | origin equals destination (TC-RI-SEARCH-NEG-08) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: Origin and Destination must be different. |
| 7 | Reshop | Negative | unserved route DXB-JFK (#68613) | INFO | HTTP 200 (84 offers) [QC regrade FAIL -> INFO: test assumption wrong: Gulf Air serves DXB-JFK via BAH (GF91 BAH-JFK), so offers are expected] |
| 8 | Reshop | Validation | past date D-3 (TC-RI-SEARCH-NEG-07) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / SearchCriteriaDateInPast: Each SearchCriteria date must be today or later. |
| 9 | Reshop | Boundary | today D+0 (TC-RI-SEARCH-BND-01) | PASS | HTTP 200 (12 offers) |
| 10 | Reshop | Boundary | tomorrow D+1 (TC-RI-SEARCH-BND-01) | PASS | HTTP 200 (20 offers) |
| 11 | Reshop | Boundary | far date D+355 (TC-RI-SEARCH-BND-01) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available [raw supplier SOAP in body] |
| 12 | Reshop | Boundary | beyond schedule D+400 (TC-RI-SEARCH-BND-01) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available [raw supplier SOAP in body] |
| 13 | Reshop | Validation | invalid date 2027-13-45 (TC-RI-SEARCH-VAL-01) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.searchCriteria[0].date: The JSON value could not be converted to System.DateTime. Path: $.searchCriteria[0].date / LineNumber: 0 / BytePositionInLine: 272. |
| 14 | Reshop | Negative | same itinerary as original (TC-RI-SEARCH-NEG-04 (rejected or same-day options)) | PASS | HTTP 200 (20 offers) |
| 15 | Reshop | Negative | OW to RT trip type change (TC-RI-SEARCH-NEG-01) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The request lists 2 journeys but the booking has only 1. |
| 16 | Reshop | Validation | empty searchCriteria (TC 79451 / TC-RI-SEARCH-NEG-05) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SearchCriteria: SearchCriteria must contain at least one journey. |
| 17 | Reshop | Validation | missing searchCriteria (TC-RI-SEARCH-NEG-05) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SearchCriteria: SearchCriteria must contain at least one journey. |
| 18 | Reshop | Validation | missing passengers (TC-RI-SEARCH-VAL-01) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / Passengers: Enter at least one passenger type along with its count |
| 19 | Reshop | Validation | missing pnr (TC-RI-SEARCH-VAL-01) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / NotEmptyValidator: PNR is required. |
| 20 | Reshop | Validation | pnr wrong type number (TC-RI-SEARCH-VAL-01) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.pnr: The JSON value could not be converted to System.String. Path: $.pnr / LineNumber: 0 / BytePositionInLine: 62. |
| 21 | Reshop | Validation | count zero (TC-RI-SEARCH-VAL-01) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / Passengers[0].Count: Passenger count must be between 1 and 9 |
| 22 | Reshop | Validation | unknown extra fields (TC-RI-NFR-04 (ignored or rejected)) | PASS | HTTP 200 (20 offers) |
| 23 | Reshop | Security | injection in pnr (TC-RI-SEC-07) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / PNR: Maximum length of a PNR is 9 characters |
| 24 | Reshop | Validation | malformed JSON (TC-RI-NFR-04) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.searchCriteria[0]: Expected depth to be zero at the end of the JSON payload. There is an open JSON object or array that should be closed. Path: $.searchCriteria[0] / LineNumber: 0 / BytePositi |
| 25 | Reshop | Validation | wrong content type text plain (TC-RI-NFR-04) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / :  / request: The request field is required. |
| 26 | Eligibility | Validation | gdsPNR omitted (Gulf Air gdsPNR is empty on Book) (TC-RI-SEARCH-VAL-01) | INFO | HTTP 200 {"isChangeable":true}; booking gdsPNR "" |
| 27 | Eligibility | Validation | empty body rejected with 400 (TC-RI-SEARCH-VAL-01) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / NotEmptyValidator: PNR is required. / bookingToken: Booking Token is required for TPConnects. |
| 28 | Reprice | Validation | empty body rejected with 400 (TC-RI-REVIEW-VAL-02) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / ResponseId: The ResponseId field is required. / SelectedOfferId: The SelectedOfferId field is required. |
| 29 | Exchange | Validation | empty body rejected with 400 (TC-RI-COMMIT-VAL-03) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / ResponseId: The ResponseId field is required. / SelectedOfferId: The SelectedOfferId field is required. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1254 | 261171f1-db1e-4618-867b-3ddf1898714a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 4915 | b65843a7-d672-4086-abe5-f13e15c1143a | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 213 | 727d66de-b361-44c1-9e0b-c3c756a74c2f | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 38011 | 540d8e05-0a6c-4ee9-a7c9-0a2b9ad39750 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9107 | fa5dd98d-de9d-4c5b-a822-b1f75226cfc2 | 05_Retrieve_req_res.json |
| 6 | Reshop_lowercase_airports_dxb_bah | POST api/v2/Reissue/Reshop | 200 | 9446 | a2192033-18ce-4dcc-93ab-3edb6ca045d2 | 06_Reshop_lowercase_airports_dxb_bah_req_res.json |
| 7 | Reshop_unknown_origin_ZZZ | POST api/v2/Reissue/Reshop | 409 | 8101 | 0bffa5be-327a-4bca-93b4-8550245cdb47 | 07_Reshop_unknown_origin_ZZZ_req_res.json |
| 8 | Reshop_unknown_origin_XXX | POST api/v2/Reissue/Reshop | 409 | 8977 | 063a9018-ad43-4168-9e54-f5e671fd9294 | 08_Reshop_unknown_origin_XXX_req_res.json |
| 9 | Reshop_malformed_airport_D1 | POST api/v2/Reissue/Reshop | 400 | 127 | b711859d-1108-43b9-a75d-347e68ede16b | 09_Reshop_malformed_airport_D1_req_res.json |
| 10 | Reshop_four_letter_airport_DXBB | POST api/v2/Reissue/Reshop | 400 | 126 | b6e5806a-3766-40f1-80b3-c57e2201d70a | 10_Reshop_four_letter_airport_DXBB_req_res.json |
| 11 | Reshop_origin_equals_destination | POST api/v2/Reissue/Reshop | 400 | 136 | 413a9c4b-b390-461f-b59f-5bd8f063bf77 | 11_Reshop_origin_equals_destination_req_res.json |
| 12 | Reshop_unserved_route_DXB-JFK | POST api/v2/Reissue/Reshop | 200 | 15526 | a2c7501a-5af1-492a-b032-7b8b1d5c44a0 | 12_Reshop_unserved_route_DXB-JFK_req_res.json |
| 13 | Reshop_past_date_D-3 | POST api/v2/Reissue/Reshop | 400 | 132 | 34ed2766-c394-4e23-ab6b-0ed65f333e01 | 13_Reshop_past_date_D-3_req_res.json |
| 14 | Reshop_today_D+0 | POST api/v2/Reissue/Reshop | 200 | 10809 | 43d811e8-75fc-4f89-b483-d1616b7f7cb8 | 14_Reshop_today_D+0_req_res.json |
| 15 | Reshop_tomorrow_D+1 | POST api/v2/Reissue/Reshop | 200 | 10592 | c8540e57-7f11-47ba-bd04-0b8c3b1ce620 | 15_Reshop_tomorrow_D+1_req_res.json |
| 16 | Reshop_far_date_D+355 | POST api/v2/Reissue/Reshop | 409 | 8415 | 68e554f2-c650-4ddb-b3dd-7818ac082dcc | 16_Reshop_far_date_D+355_req_res.json |
| 17 | Reshop_beyond_schedule_D+400 | POST api/v2/Reissue/Reshop | 409 | 8297 | 9fade2c4-d023-4179-a42a-40fc1f9d5d4e | 17_Reshop_beyond_schedule_D+400_req_res.json |
| 18 | Reshop_invalid_date_2027-13-45 | POST api/v2/Reissue/Reshop | 400 | 130 | 45e38169-69ff-47d1-9b68-76982a76857d | 18_Reshop_invalid_date_2027-13-45_req_res.json |
| 19 | Reshop_same_itinerary_as_original | POST api/v2/Reissue/Reshop | 200 | 10111 | e9db69aa-ae46-41ba-8d0c-1d24091d1fd3 | 19_Reshop_same_itinerary_as_original_req_res.json |
| 20 | Reshop_OW_to_RT_trip_type_change | POST api/v2/Reissue/Reshop | 409 | 3437 | 298e08d5-0ad8-4ea6-9391-88b0b8d4855a | 20_Reshop_OW_to_RT_trip_type_change_req_res.json |
| 21 | Reshop_empty_searchCriteria | POST api/v2/Reissue/Reshop | 400 | 128 | 38bbc5ee-7dec-4c38-802e-982a3df6c649 | 21_Reshop_empty_searchCriteria_req_res.json |
| 22 | Reshop_missing_searchCriteria | POST api/v2/Reissue/Reshop | 400 | 124 | 8c75343d-8b44-42a2-b7f6-2d1a909ed72f | 22_Reshop_missing_searchCriteria_req_res.json |
| 23 | Reshop_missing_passengers | POST api/v2/Reissue/Reshop | 400 | 123 | f030aaa9-690e-4a60-9560-1a3c8d74fa50 | 23_Reshop_missing_passengers_req_res.json |
| 24 | Reshop_missing_pnr | POST api/v2/Reissue/Reshop | 400 | 138 | fdc0ba2e-b59d-4ad1-a0f4-2ee874723816 | 24_Reshop_missing_pnr_req_res.json |
| 25 | Reshop_pnr_wrong_type_number | POST api/v2/Reissue/Reshop | 400 | 126 | 5e190b40-5da6-40d3-8200-2c6cee2ccd99 | 25_Reshop_pnr_wrong_type_number_req_res.json |
| 26 | Reshop_count_zero | POST api/v2/Reissue/Reshop | 400 | 125 | 72edae33-1d83-4147-9cf9-2d68820fa0c0 | 26_Reshop_count_zero_req_res.json |
| 27 | Reshop_unknown_extra_fields | POST api/v2/Reissue/Reshop | 200 | 9337 | 10f1d5a5-8d95-4b1c-a10e-1b7650cfd69e | 27_Reshop_unknown_extra_fields_req_res.json |
| 28 | Reshop_injection_in_pnr | POST api/v2/Reissue/Reshop | 400 | 126 | 9ed5156b-4992-4657-8f1c-0889e229e494 | 28_Reshop_injection_in_pnr_req_res.json |
| 29 | Reshop_malformed_JSON | POST api/v2/Reissue/Reshop | 400 | 126 | 2c96f51b-5ae5-4f00-8b39-04f6239cf934 | 29_Reshop_malformed_JSON_req_res.json |
| 30 | Reshop_wrong_content_type_text_plain | POST api/v2/Reissue/Reshop | 400 | 129 | cc7ff38b-3c4a-4d65-82fb-6dda99b8d6e3 | 30_Reshop_wrong_content_type_text_plain_req_res.json |
| 31 | Eligibility_missing_gdsPNR | POST api/v2/Reissue/Eligibility | 200 | 3566 | a4235491-ab04-49b0-8192-f9cfbe221555 | 31_Eligibility_missing_gdsPNR_req_res.json |
| 32 | Eligibility_empty_body | POST api/v2/Reissue/Eligibility | 400 | 139 | 75058aab-686e-46ff-a143-96a48ce0fd18 | 32_Eligibility_empty_body_req_res.json |
| 33 | Reprice_empty_body | POST api/v2/Reissue/Reprice | 400 | 127 | f4414107-4d5a-4f31-b502-abf70b4ecf47 | 33_Reprice_empty_body_req_res.json |
| 34 | Exchange_empty_body | POST api/v2/Reissue/Exchange | 400 | 126 | ae1b7e33-18b2-4964-97ac-bd0cf87e75a1 | 34_Exchange_empty_body_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR TFFPSJ / gdsPNR "" (Book, UAE); tickets GF-722137052045(Booked)
- cleanup TFFPSJ: Void 200 cid b87b0c27-5d95-4cb1-8839-4e5db83a4cd9 ["722137052045:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
