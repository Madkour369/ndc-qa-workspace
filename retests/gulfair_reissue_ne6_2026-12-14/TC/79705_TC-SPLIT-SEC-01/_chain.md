# 79705_TC-SPLIT-SEC-01 - TC-SPLIT-SEC-01 - A paxId of a booking made under another credentialsSelector cannot be split

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-SPLIT-SEC-01; #66441 bug patterns: -
- **Verdict: FAIL**
- 200/409
- PNRs: OYDACC (voided/cancelled), OYCUWA (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Reshop | Security | KSA passenger id on the UAE booking: rejected (409), no split (GF-BUG-22) | FAIL | HTTP 200; 20 offers |
| 2 | Reshop | Security | UAE booking addressed with credentialsSelector KSA: rejected (4xx) | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 603: Access denied: You donât have permission to perform any actions on this booking. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1374 | a638600f-9676-4c43-93d0-18732b16b9e0 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5193 | 6dade3ec-7fb5-47f9-a4e0-b2ecd13ed8fa | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 203 | b7067f5d-1438-4a07-b32b-e49205b48d47 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 45327 | bc0d79ac-2272-4c97-b707-4bd83c85cecf | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 10943 | 9a1cc559-d820-44a8-891c-83ee22e2b3a6 | 05_Retrieve_req_res.json |
| 6 | KSA_Search | POST api/v2/FlightSearch/Search | 200 | 1955 | e8afc4d0-0c6c-472f-8811-af444dd84af0 | 06_KSA_Search_req_res.json |
| 7 | KSA_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5359 | 100163ef-b1ad-44b6-97d2-6d201fdb5adf | 07_KSA_FareConfirm_req_res.json |
| 8 | KSA_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 214 | d70309c1-14cd-485d-94c6-30000946ff5e | 08_KSA_AddPassengerDetails_req_res.json |
| 9 | KSA_Book | POST api/v2/FlightBooking/Book | 200 | 41291 | 137f6f8d-15aa-4cf4-8799-39531db6f267 | 09_KSA_Book_req_res.json |
| 10 | KSA_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9612 | 07f6398f-c1fa-4edf-875c-a8f7bb38ca2f | 10_KSA_Retrieve_req_res.json |
| 11 | Reshop_KSA_PaxId_on_UAE | POST api/v2/Reissue/Reshop | 200 | 11317 | cc38d469-cd7c-4dcb-adef-0dbcdde02e54 | 11_Reshop_KSA_PaxId_on_UAE_req_res.json |
| 12 | Reshop_UAE_Booking_under_KSA | POST api/v2/Reissue/Reshop | 409 | 2354 | f7536e89-681f-43a2-95d0-d15fabbd32a1 | 12_Reshop_UAE_Booking_under_KSA_req_res.json |

## Observations

- offer 1840 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYDACC / gdsPNR "" (Book, UAE); tickets GF-722137052683(Booked), GF-722137052684(Booked)
- KSA_offer 786 SAR ECONOMY W ECONOMY SMART canBeHeld true: GF162 RUH-BAH 2027-01-14T06:50:00
- KSA_PNR OYCUWA / gdsPNR "" (Book, KSA); tickets GF-722137052800(Booked)
- UAE booking OYDACC ids PAX1,PAX2; KSA booking OYCUWA ids PAX1 (positional ids, the KSA id also exists in the UAE booking)
- cleanup OYDACC: Void 200 cid e7fce32b-8dd4-4c79-8749-76afcbe01a67 ["722137052683:Voided","722137052684:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
- cleanup OYCUWA: Void 200 cid a71956f3-0d12-4c36-b18d-6ddc373d2599 ["722137052800:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
