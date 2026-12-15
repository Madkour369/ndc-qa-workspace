# GF-VAL-01 - Reshop request validation: airports, dates, criteria, field types, JSON/Content-Type, injection

- Run date: 2026-12-15, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector KSA
- Category: Validation; #66441 test cases: TC-RI-SEARCH-NEG-04, TC-RI-SEARCH-NEG-05, TC-RI-SEARCH-NEG-01, TC-RI-SEARCH-NEG-07, TC-RI-SEARCH-NEG-08, TC-RI-SEARCH-NEG-09, TC-RI-SEARCH-BND-01, TC-RI-SEARCH-VAL-01, TC-RI-NFR-04, TC-RI-SEC-07; #66441 bug patterns: #68613, #68621, #79451
- **Verdict: FAIL**
- Reshop/Eligibility/Reprice/Exchange validation
- PNRs: RQHIDX (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | lowercase airports dxb bah (lowercase handling (accepted or a clean 400)) | PASS | HTTP 200 (18 offers) |
| 2 | Reshop | Negative | unknown origin ZZZ (#68621 / TC-RI-SEARCH-NEG-09) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available [raw supplier SOAP in body] |
| 3 | Reshop | Negative | unknown origin XXX (#68621) | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 201: Offers are not available [raw supplier SOAP in body] |
| 4 | Reshop | Validation | malformed airport D1 (TC-RI-SEARCH-NEG-09) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SearchCriteria[0].Origin: Origin must be a 3-letter IATA airport/city code. |
| 5 | Reshop | Validation | four letter airport DXBB (TC-RI-SEARCH-NEG-09) | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / SearchCriteria[0].Origin: Origin must be a 3-letter IATA airport/city code. |
| 6 | Reshop | Validation | origin equals destination (TC-RI-SEARCH-NEG-08) | PASS | HTTP 400 NDC-INT-TEC-A0001 / Invalid request. Please check the request parameters and try again. / PredicateValidator: Origin and Destination must be different. |
| 7 | Reshop | Negative | unserved route DXB-JFK (#68613) | FAIL | HTTP 200 (70 offers) |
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
| 22 | Reshop | Validation | unknown extra fields (TC-RI-NFR-04 (ignored or rejected)) | PASS | HTTP 200 (18 offers) |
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
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1525 | 86a21c93-5156-43fe-b163-52295ff428f4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5282 | b772c047-1e74-4873-b44b-870b2e8f61fb | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 181 | e8a02285-42f1-4731-8053-7c6b1eb73047 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40613 | e1627cc3-59ca-4c74-b399-becbb84be745 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9906 | 595e76e1-90c9-4b9b-8be2-50ea11008c26 | 05_Retrieve_req_res.json |
| 6 | Reshop_lowercase_airports_dxb_bah | POST api/v2/Reissue/Reshop | 200 | 9755 | 9e7dd82a-7d01-4c8b-a082-8211e836f74d | 06_Reshop_lowercase_airports_dxb_bah_req_res.json |
| 7 | Reshop_unknown_origin_ZZZ | POST api/v2/Reissue/Reshop | 409 | 9044 | 9d9da164-d3d7-46b4-8314-61c605e3ca2c | 07_Reshop_unknown_origin_ZZZ_req_res.json |
| 8 | Reshop_unknown_origin_XXX | POST api/v2/Reissue/Reshop | 409 | 9076 | 756f1953-d807-4aaa-b8e5-ec33a0ec1533 | 08_Reshop_unknown_origin_XXX_req_res.json |
| 9 | Reshop_malformed_airport_D1 | POST api/v2/Reissue/Reshop | 400 | 123 | 8ea1e685-9f19-42bb-9fce-430e3311b400 | 09_Reshop_malformed_airport_D1_req_res.json |
| 10 | Reshop_four_letter_airport_DXBB | POST api/v2/Reissue/Reshop | 400 | 118 | e953d175-9d5e-476c-bc8d-40c24b2fd09c | 10_Reshop_four_letter_airport_DXBB_req_res.json |
| 11 | Reshop_origin_equals_destination | POST api/v2/Reissue/Reshop | 400 | 127 | d7fb1b16-d6a7-4005-b4e8-d8664dc6f9c2 | 11_Reshop_origin_equals_destination_req_res.json |
| 12 | Reshop_unserved_route_DXB-JFK | POST api/v2/Reissue/Reshop | 200 | 14334 | 80877ef8-50ab-42ad-92e6-fafdfbc67835 | 12_Reshop_unserved_route_DXB-JFK_req_res.json |
| 13 | Reshop_past_date_D-3 | POST api/v2/Reissue/Reshop | 400 | 125 | ffad01d1-0380-42df-a94f-d44777b8a2c6 | 13_Reshop_past_date_D-3_req_res.json |
| 14 | Reshop_today_D+0 | POST api/v2/Reissue/Reshop | 200 | 12621 | 559f5cbf-9738-4db2-94a3-6010be2b01a8 | 14_Reshop_today_D+0_req_res.json |
| 15 | Reshop_tomorrow_D+1 | POST api/v2/Reissue/Reshop | 200 | 12480 | fdda7603-e2a7-4e6f-b4e5-d225b17bf14a | 15_Reshop_tomorrow_D+1_req_res.json |
| 16 | Reshop_far_date_D+355 | POST api/v2/Reissue/Reshop | 409 | 9845 | a159468a-0130-4827-a84e-6ba6b906c108 | 16_Reshop_far_date_D+355_req_res.json |
| 17 | Reshop_beyond_schedule_D+400 | POST api/v2/Reissue/Reshop | 409 | 8875 | 2a44f788-bdd7-4185-adaa-7f4c9b637379 | 17_Reshop_beyond_schedule_D+400_req_res.json |
| 18 | Reshop_invalid_date_2027-13-45 | POST api/v2/Reissue/Reshop | 400 | 115 | eb294fc8-9041-446c-97e5-0cdd4094e123 | 18_Reshop_invalid_date_2027-13-45_req_res.json |
| 19 | Reshop_same_itinerary_as_original | POST api/v2/Reissue/Reshop | 200 | 9812 | 4a60cf92-eb30-45bb-bbb1-048b148b131b | 19_Reshop_same_itinerary_as_original_req_res.json |
| 20 | Reshop_OW_to_RT_trip_type_change | POST api/v2/Reissue/Reshop | 409 | 3860 | 495bf80b-e1a5-422a-89f9-cf24b7dc43e0 | 20_Reshop_OW_to_RT_trip_type_change_req_res.json |
| 21 | Reshop_empty_searchCriteria | POST api/v2/Reissue/Reshop | 400 | 119 | 7e97fa17-44dc-4168-8426-2a0c1eabff69 | 21_Reshop_empty_searchCriteria_req_res.json |
| 22 | Reshop_missing_searchCriteria | POST api/v2/Reissue/Reshop | 400 | 117 | eb745af5-d4a3-4e47-9f8f-b8417ff78b46 | 22_Reshop_missing_searchCriteria_req_res.json |
| 23 | Reshop_missing_passengers | POST api/v2/Reissue/Reshop | 400 | 120 | 131e1fba-abef-4898-a149-a5b0e2db7935 | 23_Reshop_missing_passengers_req_res.json |
| 24 | Reshop_missing_pnr | POST api/v2/Reissue/Reshop | 400 | 124 | f3ba8d7b-aaf9-42b5-b421-993d4c8643b3 | 24_Reshop_missing_pnr_req_res.json |
| 25 | Reshop_pnr_wrong_type_number | POST api/v2/Reissue/Reshop | 400 | 119 | 8f1c4f15-f8ae-4542-a76a-7e877dfaec4d | 25_Reshop_pnr_wrong_type_number_req_res.json |
| 26 | Reshop_count_zero | POST api/v2/Reissue/Reshop | 400 | 115 | db007924-0977-4056-81e7-843c6fef5de4 | 26_Reshop_count_zero_req_res.json |
| 27 | Reshop_unknown_extra_fields | POST api/v2/Reissue/Reshop | 200 | 11278 | eb44f250-9c9d-458c-a47f-c8b422d1c113 | 27_Reshop_unknown_extra_fields_req_res.json |
| 28 | Reshop_injection_in_pnr | POST api/v2/Reissue/Reshop | 400 | 120 | 45eb5b3b-5cb6-459f-8ccf-a14edb5c11e1 | 28_Reshop_injection_in_pnr_req_res.json |
| 29 | Reshop_malformed_JSON | POST api/v2/Reissue/Reshop | 400 | 121 | 46385768-f622-48fb-b843-3b4df1742673 | 29_Reshop_malformed_JSON_req_res.json |
| 30 | Reshop_wrong_content_type_text_plain | POST api/v2/Reissue/Reshop | 400 | 121 | 3653a547-a9ab-440c-b6b0-84b096c06ae7 | 30_Reshop_wrong_content_type_text_plain_req_res.json |
| 31 | Eligibility_missing_gdsPNR | POST api/v2/Reissue/Eligibility | 200 | 3664 | bf656d0d-8c1a-4bbe-9163-085ee1152f50 | 31_Eligibility_missing_gdsPNR_req_res.json |
| 32 | Eligibility_empty_body | POST api/v2/Reissue/Eligibility | 400 | 122 | febcd6d0-1682-4ed6-8717-1f9788d48298 | 32_Eligibility_empty_body_req_res.json |
| 33 | Reprice_empty_body | POST api/v2/Reissue/Reprice | 400 | 117 | c0f67336-b81d-4f00-8495-dad7425a69eb | 33_Reprice_empty_body_req_res.json |
| 34 | Exchange_empty_body | POST api/v2/Reissue/Exchange | 400 | 118 | 1a32f419-05c1-4817-9924-d9d2dcdd43f6 | 34_Exchange_empty_body_req_res.json |

## Observations

- offer 966 SAR ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-14T07:45:00
- PNR RQHIDX / gdsPNR "" (Book, KSA); tickets GF-722137054043(Booked)
- cleanup RQHIDX: Void 200 cid cc489f1f-974b-4e49-91be-9a534188e73b ["722137054043:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
