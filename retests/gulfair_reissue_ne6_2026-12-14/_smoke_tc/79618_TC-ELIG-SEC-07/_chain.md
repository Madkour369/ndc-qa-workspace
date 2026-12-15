# 79618_TC-ELIG-SEC-07 - TC-ELIG-SEC-07 - XML body, external-entity payload and other content types are rejected and nothing is expanded

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-ELIG-SEC-07; #66441 bug patterns: -
- **Verdict: PASS**
- xml_xxe 400, text_plain 400, form 400
- PNRs: OXVMXF (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Security | xml_xxe: rejected (4xx), nothing expanded | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / :  / request: The request field is required. |
| 2 | Eligibility | Security | text_plain: rejected (4xx), nothing expanded | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / :  / request: The request field is required. |
| 3 | Eligibility | Security | form: rejected (4xx), nothing expanded | PASS | HTTP 400 1001 / Validation errors occurred. Please check your request. / :  / request: The request field is required. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1356 | e471228c-9002-4817-b5f7-441f38f6d7a4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5123 | 5248fe9f-5fce-4e90-88b8-be7f67bb82c1 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 254 | f7b8e3dc-9d7c-49e4-89d5-1d9cb2d682f5 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 36896 | ced720c0-2868-4f49-bb06-e373d576217d | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8885 | fb6b9eff-b07a-4fcf-9f86-e39a62e3c3be | 05_Retrieve_req_res.json |
| 6 | Eligibility_xml_xxe | POST api/v2/Reissue/Eligibility | 400 | 127 | 3c6dcf2e-5136-4367-940e-ca5f6eccb127 | 06_Eligibility_xml_xxe_req_res.json |
| 7 | Eligibility_text_plain | POST api/v2/Reissue/Eligibility | 400 | 122 | 30d30df3-770e-4cf9-b428-3edb40f8330a | 07_Eligibility_text_plain_req_res.json |
| 8 | Eligibility_form | POST api/v2/Reissue/Eligibility | 400 | 124 | c90506be-2462-470c-83b9-e58087b66830 | 08_Eligibility_form_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OXVMXF / gdsPNR "" (Book, UAE); tickets GF-722137052231(Booked)
- cleanup OXVMXF: Void 200 cid 64211785-b05b-4872-af68-3e7d97631674 ["722137052231:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
