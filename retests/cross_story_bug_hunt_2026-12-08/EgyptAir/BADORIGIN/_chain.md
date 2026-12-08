# EgyptAir / BADORIGIN - Reshop with an unknown origin airport (source 68621, 68613 OmanAir)

- Run 2026-12-08 on https://ndc-integration-stg-ne-4.azurewebsites.net/ (supplier EgyptAir, selector EGY)
- **Verdict: FAIL**
- PNRs: YEPNNW

## Checks

| Check | Source bug(s) | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| RESHOP-UNKNOWN-ORIGIN | 68621, 68613 | FAIL | HTTP 409 offers 0 {"Status":409,"TransactionId":"516d95a0-ba1e-473f-9772-4f1354b26dc5","ErrorCode":"NDC-INT-UNC-Z9999","ErrorMessage":"NDC-INT-UNC-Z9999","Context":[{"Value":"UNABLE TO PROCESS SHOPPING: NO ITINERARY FOUND FOR REQUESTED SEGMENT 1"}],"OriginalSupplierRequest":"<soapenv:Envelope xmlns:iata=\"http://www.iata.org/IATA/2015/00/2018.2/request\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" xmlns | 516d95a0-ba1e-473f-9772-4f1354b26dc5 |

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | f0fa1902-0833-41dd-9148-e80cb7be1328 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 9121ff49-a45d-472f-9d53-ec7343207465 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 200ac49e-9be5-4489-a2d3-60bac4c553bc | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | e14846a2-bcd0-4d84-86c7-73de06239ec6 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | f2fd9156-6ee8-4730-9e40-19bd9636f90e | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | e9ceefcd-c5df-4296-9fda-6e772ee7c753 | 06_Eligibility_req_res.json |
| 7 | Reshop_UnknownOrigin | POST api/v2/Reissue/Reshop | 409 | 516d95a0-ba1e-473f-9772-4f1354b26dc5 | 07_Reshop_UnknownOrigin_req_res.json |

## Observations

- booked offer: MS905 CAI-DXB 2027-01-07T13:45:00 (11321 EGP)
- PNR YEPNNW / gdsPNR -
- cleanup YEPNNW: void 200 cid b1638f07-ff16-4c0f-a93e-7510249ed43f; after: no tickets (retrieve 409) => VOIDED
