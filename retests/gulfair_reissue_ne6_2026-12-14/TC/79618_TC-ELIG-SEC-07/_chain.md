# 79618_TC-ELIG-SEC-07 - TC-ELIG-SEC-07 - XML body, external-entity payload and other content types are rejected and nothing is expanded

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-ELIG-SEC-07; #66441 bug patterns: -
- **Verdict: PASS**
- xml_xxe 400, text_plain 400, form 400
- PNRs: OYZBKW (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | xml_xxe: rejected (4xx), nothing expanded | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / :  / request: The request field is required. |
| 2 | Eligibility | Security | text_plain: rejected (4xx), nothing expanded | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / :  / request: The request field is required. |
| 3 | Eligibility | Security | form: rejected (4xx), nothing expanded | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / :  / request: The request field is required. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1279 | b2bdae17-121b-4a08-81ed-0681833caf40 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5099 | 9d962cb3-3872-4faf-adb8-5d23b3e9ba2e | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 170 | 9e7572c3-55ba-4bd6-9728-73e1ca95b452 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 40989 | 7619e679-a2bb-4795-8577-159ad13f5a81 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9946 | d24ced95-7d2a-4a0a-816b-5e133c661e64 | 05_Retrieve_req_res.json |
| 6 | Eligibility_xml_xxe | POST api/v2/Reissue/Eligibility | 400 | 127 | d42ff9bc-709a-4c12-ac5d-05c582e74643 | 06_Eligibility_xml_xxe_req_res.json |
| 7 | Eligibility_text_plain | POST api/v2/Reissue/Eligibility | 400 | 124 | ea330ef6-b63a-4d1d-ba45-a577ef627df4 | 07_Eligibility_text_plain_req_res.json |
| 8 | Eligibility_form | POST api/v2/Reissue/Eligibility | 400 | 127 | 62f4e130-ae0d-4f18-babf-aa23cf7e205e | 08_Eligibility_form_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYZBKW / gdsPNR "" (Book, UAE); tickets GF-722137052598(Booked)
- cleanup OYZBKW: Void 200 cid 08cb85ad-5332-4902-b5be-24e5a85544d7 ["722137052598:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
