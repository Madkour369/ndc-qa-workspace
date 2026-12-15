# 79597_TC-EXCHANGE-NEG-07 - TC-EXCHANGE-NEG-07 - Two different repriced offers exchanged at the same time on one PNR give one reissue only

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Negative; #66441 test cases: TC-EXCHANGE-NEG-07; #66441 bug patterns: -
- **Verdict: INCONCLUSIVE** (runner graded FAIL; see the note at the end)
- 409/409
- PNRs: OYMNYR (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Negative | exactly one Exchange succeeded and the booking has one ticket set | FAIL | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / 540: The fare for your selected flight has changed. Please reshop again to view the latest prices. / HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: Another exchange of this booking is in progress. Retrieve the booking before trying again.; retrieve GF-722137052737(Booked) |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 3954 | b61a8725-35a0-44ef-8ebc-5851452d22f4 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5108 | 8900a241-0c13-4733-a497-fa25bfde5cab | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 200 | 2628822a-4210-4999-af6b-d7c5a87c7a6e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 41461 | cd0d4aa9-3549-4e22-8714-0bdd99d44f4b | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9382 | 91fe3506-6a6d-47ef-a57f-8f05cf814dcd | 05_Retrieve_req_res.json |
| 6 | Retrieve_Before | POST api/v2/FlightBooking/Retrieve | 200 | 10099 | 058fcb95-a0d9-4a16-ad34-bf354ba918e3 | 06_Retrieve_Before_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 11285 | bb0940ff-70c2-4cd2-89a9-48f7f08e03aa | 07_Reshop_req_res.json |
| 8 | Reprice_Offer1 | POST api/v2/Reissue/Reprice | 200 | 9010 | 49c8c510-5851-4f27-bd4a-086065541f44 | 08_Reprice_Offer1_req_res.json |
| 9 | Reprice_Offer2 | POST api/v2/Reissue/Reprice | 200 | 8686 | 1617d597-5d28-4dcc-8417-91a96a8ec707 | 09_Reprice_Offer2_req_res.json |
| 10 | Exchange_Offer1_parallel | POST api/v2/Reissue/Exchange | 409 | 11481 | e5a84924-d267-437c-bfd3-bf314a135faa | 10_Exchange_Offer1_parallel_req_res.json |
| 11 | Exchange_Offer2_parallel | POST api/v2/Reissue/Exchange | 409 | 592 | 19e8986e-2083-499a-8c6d-fd82d59f96cd | 11_Exchange_Offer2_parallel_req_res.json |
| 12 | Retrieve_After | POST api/v2/FlightBooking/Retrieve | 200 | 8612 | dbf82b63-9b69-4904-8f80-bdf9b1efe67f | 12_Retrieve_After_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OYMNYR / gdsPNR "" (Book, UAE); tickets GF-722137052737(Booked)
- cleanup OYMNYR: Void 200 cid 505b8732-b76a-4cd0-af2a-bf034ef97a4b ["722137052737:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED


## Review note

INCONCLUSIVE (graded FAIL by the runner): neither parallel Exchange succeeded (offer 1: 409 540 "fare has changed"; offer 2: 409 "Another exchange of this booking is in progress"). Offer 1 was repriced before offer 2, so the supplier may have superseded it; the in-progress lock behaved as expected. Not logged as a defect. Same outcome on the first attempt (OYHYAR, _tc_superseded/). Parallel Exchange of the same repriced offer is covered by 79630 / 79446.
