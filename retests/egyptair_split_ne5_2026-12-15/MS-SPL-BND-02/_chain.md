# MS-SPL-BND-02 - Split one adult from a nine-passenger booking

- Run: 2026-12-15T12:17:30.119Z -> 2026-12-15T12:19:34.950Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Boundary; type: Boundary
- **Verdict: FAIL**
- HTTP 200; 9 passengers priced
- PNRs: ZJGKWC (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | partial paxIds selection: rejected with 409 because the booking advertises no split support (79699) | FAIL | HTTP 200; 16 offers; offers[0] priced for ADT+ADT+ADT+ADT+ADT+ADT+ADT+ADT+ADT (requested ADT) | 1e448470-0e08-46ef-a6ba-8e8bfc8853ea |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1122 | b55ca6b7-9ba3-4697-a470-7171ee1faf38 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 932 | 6cebeaf6-a64b-4900-ab9d-cdb909cc6bcc | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 225 | e0aa2c8f-36c5-4291-9d04-7ed9400a18d1 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 35009 | be1b9f94-9f7d-46d6-b330-ac71f13a75c2 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 13017 | 010f2f5a-1b3e-4800-a1c6-5274073741da | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 6963 | 704022a1-d233-408b-8891-3b5c362c31a6 | 06_Eligibility_req_res.json |
| 7 | Reshop_Split_1of9 | POST api/v2/Reissue/Reshop | 200 | 13755 | 1e448470-0e08-46ef-a6ba-8e8bfc8853ea | 07_Reshop_Split_1of9_req_res.json |

## Observations

- offer 101997 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJGKWC gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT","PAX4:ADT","PAX5:ADT","PAX6:ADT","PAX7:ADT","PAX8:ADT","PAX9:ADT","PAX10:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758716(Booked)","PAX3":"772453758721(Booked)","PAX4":"772453758719(Booked)","PAX5":"772453758724(Booked)","PAX6":"772453758717(Booked)","PAX7":"772453758723(Booked)","PAX8":"772453758718(Booked)","PAX9":"772453758722(Booked)","PAX10":"772453758720(Booked)"}
- advertised split capability: Retrieve.isSplitPnrSupported=false, Eligibility.isSplitSupported= (isChangeable true) -> graded as NO split support
- cleanup ZJGKWC: Void 409 cid f925d9bc-c48d-49b4-a3d9-7d94fd728321 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | undefined: ITEM NOT VOIDED: SYSTEM UNABLE TO PROCESS; after: Booked MS-772453758720(Booked) => STILL ACTIVE
