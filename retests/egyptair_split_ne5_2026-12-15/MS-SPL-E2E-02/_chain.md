# MS-SPL-E2E-02 - Void after a whole-booking Exchange matches the advertised voidCapability

- Run: 2026-12-15T12:20:57.858Z -> 2026-12-15T12:22:53.756Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Cleanup; type: End-to-end
- **Verdict: FAIL**
- voidCapability VoidNotAllowed; Void 409
- PNRs: ZJGZXX (STILL ACTIVE)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Void result matches the advertised voidCapability after an Exchange | PASS | voidCapability VoidNotAllowed (Exchange said VoidNotAllowed); Void HTTP 409 NDC-INT-SUP-A0002 / An external technical issue occurred. Please contact the supplier. / 400: Error occurred while getting response from MS supplier | 823f9822-689d-45fd-8d88-d2d8c5b7d35d |
| 2 | Void error carries no raw supplier payload | FAIL | raw supplier payload in body | 823f9822-689d-45fd-8d88-d2d8c5b7d35d |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1317 | a0673c49-f66e-4ce4-a794-b6e295806c80 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 882 | 68af3b40-d970-4055-82b1-7e1ec65ef2e7 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 169 | f46a1a21-7cb8-4c45-8273-542d7f460537 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 21250 | 8392420d-727c-45cc-807d-19c3224c2595 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7987 | 71990de4-31a9-4edc-9427-beb0af8bc40f | 05_Retrieve_req_res.json |
| 6 | Reshop_WholeBooking | POST api/v2/Reissue/Reshop | 200 | 7079 | fe37a7cf-c71d-4a92-bef2-846fbeeb0f6a | 06_Reshop_WholeBooking_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 2717 | e0ac6a8e-c561-4e06-ae41-8752df4fb19b | 07_Reprice_req_res.json |
| 8 | Exchange | POST api/v2/Reissue/Exchange | 200 | 38523 | 3f79cb72-cd38-4eb1-a052-1cea1c7c92cb | 08_Exchange_req_res.json |
| 9 | PostExchange_Retrieve_BeforeVoid | POST api/v2/FlightBooking/Retrieve | 200 | 7515 | 7dc18fe4-7e1d-4ec6-9a35-e7c8e241237a | 09_PostExchange_Retrieve_BeforeVoid_req_res.json |
| 10 | PostExchange_Void | POST api/v2/FlightBooking/Void | 409 | 2810 | 823f9822-689d-45fd-8d88-d2d8c5b7d35d | 10_PostExchange_Void_req_res.json |
| 11 | PostExchange_Retrieve_AfterVoid | POST api/v2/FlightBooking/Retrieve | 200 | 7701 | 17c79aff-a3d8-42b3-aa97-3ef7245fef97 | 11_PostExchange_Retrieve_AfterVoid_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJGZXX gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758758(Booked)","PAX3":"772453758759(Booked)"}
- cleanup ZJGZXX: Void 409 cid bbd0c98d-9df5-4a41-9943-3ff2e8503488 NDC-INT-SUP-A0002 | An external technical issue occurred. Please contact the supplier. | 400: Error occurred while getting response from MS supplier; after: Booked MS-772453758762(Booked), MS-772453758763(Booked) => STILL ACTIVE
