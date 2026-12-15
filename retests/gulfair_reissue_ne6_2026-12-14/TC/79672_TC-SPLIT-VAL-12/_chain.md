# 79672_TC-SPLIT-VAL-12 - TC-SPLIT-VAL-12 - A paxId with different letter case is handled consistently

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Validation; #66441 test cases: TC-SPLIT-VAL-12; #66441 bug patterns: -
- **Verdict: FAIL**
- 200/200
- PNRs: OYCZKX (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Validation | same outcome for the id and its lower-case form, and the partial selection rejected (409, no split support) (GF-BUG-22) | FAIL | PAX2 HTTP 200 / pax2 HTTP 200 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1291 | fa56377b-441b-47f4-b399-218a37cd1949 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5262 | 07117657-981c-4b1d-a294-2d4afe244f0f | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 211 | ca525698-7571-4e43-abdf-c4fe3bf7e135 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41643 | ee3bb511-71c2-4e67-916e-805c09ff660a | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9820 | 0243398c-17b5-4ed3-b6e5-7c3bd87b1d83 | 05_Retrieve_req_res.json |
| 6 | Reshop_PaxId_AsIs | POST api/v2/Reissue/Reshop | 200 | 10645 | 1b98db96-7198-4958-9645-fcb8bfca0fae | 06_Reshop_PaxId_AsIs_req_res.json |
| 7 | Reshop_PaxId_Lower | POST api/v2/Reissue/Reshop | 200 | 11370 | 74cd9240-c5ab-40de-852a-1fab1bc78394 | 07_Reshop_PaxId_Lower_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYCZKX / gdsPNR "" (Book, UAE); tickets GF-722137052664(Booked), GF-722137052665(Booked)
- cleanup OYCZKX: Void 200 cid 06b221c1-4458-42b2-9ebe-480aff033e9e ["722137052664:Voided","722137052665:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
