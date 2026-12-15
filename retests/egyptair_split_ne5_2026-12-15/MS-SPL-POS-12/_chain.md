# MS-SPL-POS-12 - paxIds on a one-passenger booking is a whole-booking reissue

- Run: 2026-12-15T12:11:46.581Z -> 2026-12-15T12:13:02.473Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Boundary; type: Boundary
- **Verdict: PASS**
- HTTP 200
- PNRs: ZJEL6Y (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | one-passenger booking with its own paxId: Reshop 200 priced for 1 ADT | PASS | HTTP 200; ADT | 55477aa9-fbf3-42f1-a675-d26767cacf2d |
| 2 | Reprice 200 priced for 1 ADT | PASS | HTTP 200; ADT | 067c9588-f1d2-45dc-b218-c3c077243772 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 4928 | 6de7db81-409c-4b40-938f-0d62017aa7e4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1897 | 01552fcf-51ff-4463-89ce-3f252cfc9327 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 783 | db4ef317-9b4d-4aa6-bf5c-405db8dccddc | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 24325 | 42d4b991-1017-490d-8b3d-13226d616c39 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8691 | e36dc8ae-d780-4d1b-a1cf-ef103233ab0f | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4124 | 4abc3db1-6b14-4f27-90dd-bb27c57f2341 | 06_Eligibility_req_res.json |
| 7 | Reshop_OwnPaxId | POST api/v2/Reissue/Reshop | 200 | 8050 | 55477aa9-fbf3-42f1-a675-d26767cacf2d | 07_Reshop_OwnPaxId_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 3380 | 067c9588-f1d2-45dc-b218-c3c077243772 | 08_Reprice_req_res.json |

## Observations

- offer 11333 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJEL6Y gdsPNR ; passengers ["PAX2:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758645(Booked)"}
- advertised split capability: Retrieve.isSplitPnrSupported=false, Eligibility.isSplitSupported= (isChangeable true) -> graded as NO split support
- cleanup ZJEL6Y: Void 200 cid 99ef5d92-3793-4ba0-b947-5735b6319946 ; after: Retrieve 409 => VOIDED/CANCELLED
