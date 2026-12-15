# GF-VAL-01 - Reshop request validation: airports, dates, criteria, field types, JSON/Content-Type, injection

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-RI-SEARCH-NEG-04, TC-RI-SEARCH-NEG-05, TC-RI-SEARCH-NEG-01, TC-RI-SEARCH-NEG-07, TC-RI-SEARCH-NEG-08, TC-RI-SEARCH-NEG-09, TC-RI-SEARCH-BND-01, TC-RI-SEARCH-VAL-01, TC-RI-NFR-04, TC-RI-SEC-07; #66441 bug patterns: #68613, #68621, #79451
- **Verdict: FAIL**
- Reshop/Eligibility/Reprice/Exchange validation
- PNRs: RZGZCD (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | lowercase airports dxb bah (lowercase handling (accepted or a clean 400)) | PASS | HTTP 200 (20 offers) |
| 2 | Reshop | Negative | unknown origin ZZZ (#68621 / TC-RI-SEARCH-NEG-09) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available [raw supplier SOAP in body] |
| 3 | Reshop | Negative | unknown origin XXX (#68621) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available [raw supplier SOAP in body] |
| 4 | Reshop | Validation | malformed airport D1 (TC-RI-SEARCH-NEG-09) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SearchCriteria[0].Origin: Origin must be a 3-letter IATA airport/city code. |
| 5 | Reshop | Validation | four letter airport DXBB (TC-RI-SEARCH-NEG-09) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SearchCriteria[0].Origin: Origin must be a 3-letter IATA airport/city code. |
| 6 | Reshop | Validation | origin equals destination (TC-RI-SEARCH-NEG-08) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: Origin and Destination must be different. |
| 7 | Reshop | Negative | unserved route DXB-JFK (#68613) | FAIL | HTTP 200 (84 offers) |
| 8 | Reshop | Validation | past date D-3 (TC-RI-SEARCH-NEG-07) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / SearchCriteriaDateInPast: Each SearchCriteria date must be today or later. |
| 9 | Reshop | Boundary | today D+0 (TC-RI-SEARCH-BND-01) | PASS | HTTP 200 (12 offers) |
| 10 | Reshop | Boundary | tomorrow D+1 (TC-RI-SEARCH-BND-01) | PASS | HTTP 200 (20 offers) |
| 11 | Reshop | Boundary | far date D+355 (TC-RI-SEARCH-BND-01) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available [raw supplier SOAP in body] |
| 12 | Reshop | Boundary | beyond schedule D+400 (TC-RI-SEARCH-BND-01) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available [raw supplier SOAP in body] |
| 13 | Reshop | Validation | invalid date 2027-13-45 (TC-RI-SEARCH-VAL-01) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / request: The request field is required. / $.searchCriteria[0].date: The date is not a valid ISO 8601 date, for example 2026-12-16 or 2026-12-16T00:00:00Z. |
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
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1797 | 5b9c07f1-467d-49f7-90c0-23117538d5ee | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5876 | 8d632952-68d4-4636-bc2f-f75006af75c0 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 191 | 57c53db1-af58-449d-abfc-1b6a51f7dd1f | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40974 | 952b906a-9ae8-49ee-9a42-d9aa8fdce098 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8836 | c17d9871-81f4-418d-8f3c-5db98628df86 | 05_Retrieve_req_res.json |
| 6 | Reshop_lowercase_airports_dxb_bah | POST api/v2/Reissue/Reshop | 200 | 10136 | 9c7519f3-7cc4-4f88-b8a1-dccbe0ad9f82 | 06_Reshop_lowercase_airports_dxb_bah_req_res.json |
| 7 | Reshop_unknown_origin_ZZZ | POST api/v2/Reissue/Reshop | 409 | 8219 | 4354037c-d424-4f28-b596-77842f76f40e | 07_Reshop_unknown_origin_ZZZ_req_res.json |
| 8 | Reshop_unknown_origin_XXX | POST api/v2/Reissue/Reshop | 409 | 8655 | 36352465-5ac8-4b8f-8c4a-96ece808ee24 | 08_Reshop_unknown_origin_XXX_req_res.json |
| 9 | Reshop_malformed_airport_D1 | POST api/v2/Reissue/Reshop | 400 | 117 | 961d4963-579d-4ddb-b95c-ae4447ff9625 | 09_Reshop_malformed_airport_D1_req_res.json |
| 10 | Reshop_four_letter_airport_DXBB | POST api/v2/Reissue/Reshop | 400 | 118 | d6935c6e-8bdf-45e9-8d8f-e760af1ee4b9 | 10_Reshop_four_letter_airport_DXBB_req_res.json |
| 11 | Reshop_origin_equals_destination | POST api/v2/Reissue/Reshop | 400 | 125 | 8551855a-232e-4888-b669-db62f0a7cf9b | 11_Reshop_origin_equals_destination_req_res.json |
| 12 | Reshop_unserved_route_DXB-JFK | POST api/v2/Reissue/Reshop | 200 | 15808 | f78cafb2-066f-42e7-98d4-4ed75bfddfa8 | 12_Reshop_unserved_route_DXB-JFK_req_res.json |
| 13 | Reshop_past_date_D-3 | POST api/v2/Reissue/Reshop | 400 | 126 | 5fdb6c95-0836-4915-b6d3-8942b79d88b4 | 13_Reshop_past_date_D-3_req_res.json |
| 14 | Reshop_today_D+0 | POST api/v2/Reissue/Reshop | 200 | 9820 | a1bed039-7273-4367-9054-d7f9899a5c89 | 14_Reshop_today_D+0_req_res.json |
| 15 | Reshop_tomorrow_D+1 | POST api/v2/Reissue/Reshop | 200 | 9357 | e2eb9489-319a-494f-98a9-561601d625a9 | 15_Reshop_tomorrow_D+1_req_res.json |
| 16 | Reshop_far_date_D+355 | POST api/v2/Reissue/Reshop | 409 | 8616 | aacd3660-1ae6-43fb-9150-62cc08fc897d | 16_Reshop_far_date_D+355_req_res.json |
| 17 | Reshop_beyond_schedule_D+400 | POST api/v2/Reissue/Reshop | 409 | 8776 | ff665b27-12e7-49d9-a612-7cfb86b711ba | 17_Reshop_beyond_schedule_D+400_req_res.json |
| 18 | Reshop_invalid_date_2027-13-45 | POST api/v2/Reissue/Reshop | 400 | 126 | fe0d0536-e5f5-4ccb-9411-201caebb3433 | 18_Reshop_invalid_date_2027-13-45_req_res.json |
| 19 | Reshop_same_itinerary_as_original | POST api/v2/Reissue/Reshop | 200 | 9447 | e21e27bc-982f-4591-8110-8ee8dcc5bfd0 | 19_Reshop_same_itinerary_as_original_req_res.json |
| 20 | Reshop_OW_to_RT_trip_type_change | POST api/v2/Reissue/Reshop | 409 | 3469 | 9cde9188-1d0a-4c44-9143-9c935c93038f | 20_Reshop_OW_to_RT_trip_type_change_req_res.json |
| 21 | Reshop_empty_searchCriteria | POST api/v2/Reissue/Reshop | 400 | 117 | d5efd863-9849-4ba7-93fa-f278d2410ff3 | 21_Reshop_empty_searchCriteria_req_res.json |
| 22 | Reshop_missing_searchCriteria | POST api/v2/Reissue/Reshop | 400 | 115 | eaf7601d-d011-4c9d-8f43-b12160190f2c | 22_Reshop_missing_searchCriteria_req_res.json |
| 23 | Reshop_missing_passengers | POST api/v2/Reissue/Reshop | 400 | 115 | b67da67c-391e-42f3-a67b-e54d14238c11 | 23_Reshop_missing_passengers_req_res.json |
| 24 | Reshop_missing_pnr | POST api/v2/Reissue/Reshop | 400 | 232 | 3175ba5f-16f5-4749-8264-03715a84287c | 24_Reshop_missing_pnr_req_res.json |
| 25 | Reshop_pnr_wrong_type_number | POST api/v2/Reissue/Reshop | 400 | 117 | a4d21c6a-729b-4e30-9f18-594b8079e1db | 25_Reshop_pnr_wrong_type_number_req_res.json |
| 26 | Reshop_count_zero | POST api/v2/Reissue/Reshop | 400 | 118 | 1899b344-438d-4390-919b-231d398a2657 | 26_Reshop_count_zero_req_res.json |
| 27 | Reshop_unknown_extra_fields | POST api/v2/Reissue/Reshop | 200 | 10144 | babf5a3b-edfc-4dc7-8252-0f08b7d96157 | 27_Reshop_unknown_extra_fields_req_res.json |
| 28 | Reshop_injection_in_pnr | POST api/v2/Reissue/Reshop | 400 | 117 | f180611d-739a-4a75-ba22-21829b354758 | 28_Reshop_injection_in_pnr_req_res.json |
| 29 | Reshop_malformed_JSON | POST api/v2/Reissue/Reshop | 400 | 116 | 1973824a-12b4-4855-96b8-db61a33b3141 | 29_Reshop_malformed_JSON_req_res.json |
| 30 | Reshop_wrong_content_type_text_plain | POST api/v2/Reissue/Reshop | 400 | 115 | b8065762-c065-4347-8498-6e380c54b488 | 30_Reshop_wrong_content_type_text_plain_req_res.json |
| 31 | Eligibility_missing_gdsPNR | POST api/v2/Reissue/Eligibility | 200 | 3540 | 21491ba6-889c-4e69-9af6-6ea01650c1ed | 31_Eligibility_missing_gdsPNR_req_res.json |
| 32 | Eligibility_empty_body | POST api/v2/Reissue/Eligibility | 400 | 121 | fdf5ca71-6760-4593-9002-4c1cf700b95c | 32_Eligibility_empty_body_req_res.json |
| 33 | Reprice_empty_body | POST api/v2/Reissue/Reprice | 400 | 117 | 8ec2895d-67ee-4ae2-bbc6-d5ed5402d9cf | 33_Reprice_empty_body_req_res.json |
| 34 | Exchange_empty_body | POST api/v2/Reissue/Exchange | 400 | 127 | bfbc870c-4f1f-4616-b459-e2f73b958d0b | 34_Exchange_empty_body_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RZGZCD / gdsPNR "" (Book, UAE); tickets GF-722137053614(Booked)
- cleanup RZGZCD: Void 200 cid 95884501-3cf9-452b-b1e5-dd75aa6cb8af ["722137053614:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
