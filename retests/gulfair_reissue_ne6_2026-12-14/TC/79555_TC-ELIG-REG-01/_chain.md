# 79555_TC-ELIG-REG-01 - TC-ELIG-REG-01 - Eligibility response keeps the documented fields

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Regression; #66441 test cases: TC-ELIG-REG-01; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OZSGVE (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Eligibility | Regression | isChangeable present and boolean | PASS | HTTP 200 keys: isChangeable |
| 2 | Eligibility | Regression | isSplitSupported (DTO rev 3, split feature PENDING) present | INFO | keys: isChangeable |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1443 | 37fff3c3-8100-41e2-bb58-bbd119a9de7d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5016 | a8550a74-982f-4097-a8c8-ddd84ac5419c | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 210 | 181c5497-e048-49f6-8080-df7b4e9dfacd | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39753 | 122d8557-d926-4c2e-a52d-0691852c5175 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 12046 | be7c3f77-07bb-4836-95de-50422d5a2f83 | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4309 | 5f7ec560-2dce-45f8-a518-e6a428b990e5 | 06_Eligibility_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZSGVE / gdsPNR "" (Book, UAE); tickets GF-722137052450(Booked)
- cleanup OZSGVE: Void 200 cid fae4996d-9bb8-4667-9ce7-2e08c4e27066 ["722137052450:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
