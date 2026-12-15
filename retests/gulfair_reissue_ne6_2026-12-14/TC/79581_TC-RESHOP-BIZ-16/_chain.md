# 79581_TC-RESHOP-BIZ-16 - TC-RESHOP-BIZ-16 - Round trip reshopped for the return leg only keeps the outbound leg unchanged

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Business Rule; #66441 test cases: TC-RESHOP-BIZ-16; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 200
- PNRs: OZUSII (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Business Rule | every offer keeps the booked outbound flight | PASS | 0/20 offers without GF0501 2027-01-13T07:45:00; e.g. - |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 4098 | a1df2fdb-75e9-468f-9ae7-a354399ff86e | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5736 | a3f79728-d8d8-430f-bbed-c330c59c31b9 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 165 | 7516d449-3855-49c8-aab9-12b1430bc436 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 39563 | 0fff8334-22fa-472b-8b1f-7817eebea0fb | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10446 | 6830f6f9-c633-4137-80b6-6ca570626b75 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 12318 | 2e0c8fc5-4344-4889-9b8b-75c3ab9ad743 | 06_Reshop_req_res.json |

## Observations

- offer 1520 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00 | GF504 BAH-DXB 2027-01-20T09:40:00
- PNR OZUSII / gdsPNR "" (Book, UAE); tickets GF-722137052571(Booked)
- cleanup OZUSII: Void 200 cid b721702b-0ecf-4184-817b-9870325a2e39 ["722137052571:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
