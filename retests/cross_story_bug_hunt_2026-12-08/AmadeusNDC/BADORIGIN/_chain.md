# AmadeusNDC / BADORIGIN - Reshop with an unknown origin airport (source 68621, 68613 OmanAir)

- Run 2026-12-08 on https://ndc-integration-stg-ne-7.azurewebsites.net/ (supplier AmadeusNDC, selector EGY)
- **Verdict: FAIL**
- PNRs: 8AKBLJ

## Checks

| Check | Source bug(s) | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| RESHOP-UNKNOWN-ORIGIN | 68621, 68613 | FAIL | HTTP 409 offers 0 {"Status":409,"TransactionId":"5b507d95-52ee-4b0c-ba9e-8191a2dc9d9a","ErrorCode":"NDC-INT-UNC-Z9999","ErrorMessage":"NDC-INT-UNC-Z9999","Context":[{"Name":"41760","Value":"UNABLE TO PROCESS RESHOP - FLIGHT NOT AVAILABLE FOR THE REQUESTED ROUTE"}],"OriginalSupplierRequest":"<soapenv:Envelope xmlns:sec=\"http://xml.amadeus.com/2010/06/Security_v1\" xmlns:typ=\"http://xml.amadeus.com/2010/06/Types_v1 | 5b507d95-52ee-4b0c-ba9e-8191a2dc9d9a |

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 9e871518-505d-41da-bf39-56234ba301de | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | acbe97c0-1ee6-406e-b209-0fdd7b87edae | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | c26dce78-8fb2-4c8b-a007-90a5622190d3 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | c6537c43-5a7f-4122-abb5-9094142ffe62 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 632a552e-1ec6-428b-98fa-178c9423232c | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | aa2494d6-f1cf-4ca8-8789-14a46428e47e | 06_Eligibility_req_res.json |
| 7 | Reshop_UnknownOrigin | POST api/v2/Reissue/Reshop | 409 | 5b507d95-52ee-4b0c-ba9e-8191a2dc9d9a | 07_Reshop_UnknownOrigin_req_res.json |

## Observations

- booked offer: SM475 CAI-JED 2027-01-07T06:05:00 (10859.8 EGP)
- PNR 8AKBLJ / gdsPNR 8AJ3AE
- cleanup 8AKBLJ: void 200 cid f3b0b102-e3a5-4f0a-aab9-80be997a4e1b; after: no tickets (retrieve 409) => VOIDED
