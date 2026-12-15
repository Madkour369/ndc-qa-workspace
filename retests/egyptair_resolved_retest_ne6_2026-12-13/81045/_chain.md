# ADO #81045 - [Reshop] Round trip: outbound can be moved after the inbound date

- Retest date: 2026-12-13, environment ne6 (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier EgyptAir, selector EGY
- **Verdict: PASS**
- Reshop with outbound after inbound: HTTP 409, 0 offers, 0 out-of-order priced offers
- PNRs: Z8IKRQ (voided)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 03dcf835-492f-4f3a-8c4e-baa75494b82f | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 14cb0bb8-7a3a-4a3c-a36d-f310446a2f30 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | fa960192-3abb-46a4-8a47-d389bf74da08 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 2a064869-9ea0-445f-b300-c485f0463507 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 207c264d-cef6-473b-890d-9174ed59300f | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4ec94e36-6827-4e45-a3c4-88c4c08f4c74 | 06_Eligibility_req_res.json |
| 7 | Reshop_OutboundAfterInbound | POST api/v2/Reissue/Reshop | 409 | 8e4bd851-229a-4e29-9207-41605fae0846 | 07_Reshop_OutboundAfterInbound_req_res.json |

## Observations

- Cleanup: first Void 409 NDC-INT-UNC-Z9999 "ITEM NOT VOIDED: SYSTEM UNABLE TO PROCESS" (cid 39332d15-b24d-4121-93ea-d1ce39c9d01c); retry Void 200 (cid c7dd9cbd-6852-4965-9b21-ad96939d1ea1), PNR Z8IKRQ cancelled. See Cleanup_Void_Z8IKRQ_retry_req_res.json.
- booked offer 20323 EGP: MS905 CAI-DXB 2027-01-12T13:45:00 | MS906 DXB-CAI 2027-01-19T20:00:00
- PNR Z8IKRQ / gdsPNR 
- Reshop outbound 2027-01-26 / inbound 2027-01-19 -> HTTP 409, offers 0, out-of-order offers 0 {"Status":409,"TransactionId":"8e4bd851-229a-4e29-9207-41605fae0846","ErrorCode":"NDC-INT-UNC-Z9999","ErrorMessage":"NDC-INT-UNC-Z9999","Context":[{"Name":"BUSINESS_CONFLICT","Value":"The requested dates put a journey before the one that precedes it 
- Chain stops at Reshop on purpose (no Exchange) so the PNR can be voided.
- cleanup Z8IKRQ: Void 409 cid 39332d15-b24d-4121-93ea-d1ce39c9d01c; tickets after: MS-772453758456(Booked); bookingStatus Booked => STILL ACTIVE {"Status":409,"TransactionId":"39332d15-b24d-4121-93ea-d1ce39c9d01c","ErrorCode":"NDC-INT-UNC-Z9999","ErrorMessage":"NDC-INT-UNC-Z9999","Context":[{"Value":"ITEM NOT VOIDED: SYSTEM UNABLE TO PROCESS"}],"OriginalSupplierRequest":"<soapenv:Envelope xml
