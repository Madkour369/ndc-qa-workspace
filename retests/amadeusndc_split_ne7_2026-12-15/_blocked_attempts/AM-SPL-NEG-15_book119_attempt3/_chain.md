# AM-SPL-NEG-15 - Split of booking A with booking B's bookingToken is rejected

- Run: 2026-12-15T14:42:15.862Z -> 2026-12-15T14:43:15.699Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Split identifiers; type: Negative
- **Verdict: BLOCKED**
- B_Book HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | 119: UNABLE TO RETRIEVE PNR
- PNRs: 9FPOX6 (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | A_Search | POST api/v2/FlightSearch/Search | 200 | 1359 | 216119cd-3f37-422c-abcb-5d1521b9befd | 01_A_Search_req_res.json |
| 2 | A_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 745 | e4e98704-1279-4f11-ae97-1c3feafb1c35 | 02_A_FareConfirm_req_res.json |
| 3 | A_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 145 | b943cb95-3e22-4473-8973-5853c93a5204 | 03_A_AddPassengerDetails_req_res.json |
| 4 | A_Book | POST api/v2/FlightBooking/Book | 200 | 22811 | 1d267714-80a2-4151-83c7-4f8b4e68b177 | 04_A_Book_req_res.json |
| 5 | A_Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6353 | 9bd2e510-aff0-40f4-81da-2032133208cd | 05_A_Retrieve_req_res.json |
| 6 | B_Search | POST api/v2/FlightSearch/Search | 200 | 1810 | bd414bed-e9f5-42f5-917c-df2f39115887 | 06_B_Search_req_res.json |
| 7 | B_FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 804 | 98ed58a7-9b10-445c-ae67-e0afca3f3339 | 07_B_FareConfirm_req_res.json |
| 8 | B_AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 141 | 226686b5-30c5-4d3a-be73-2a41e24a9890 | 08_B_AddPassengerDetails_req_res.json |
| 9 | B_Book | POST api/v2/FlightBooking/Book | 409 | 8759 | 78e01f3d-3c09-4cec-aae1-1a46d8d6a195 | 09_B_Book_req_res.json |

## Observations

- A_offer 30141.6 EGP canBeHeld true: SM471 CAI-JED 2027-02-09T01:25:00
- A_PNR 9FPOX6 gdsPNR 9FQ9N8; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222851(Booked)","PAX3":"3812408222852(Booked)"}
- B_offer 30141.6 EGP canBeHeld true: SM471 CAI-JED 2027-02-09T01:25:00
- cleanup 9FPOX6: Void 200 cid 143b2bf6-e1ae-4054-bec9-f57fb7c9eeb5 ; after: Retrieve 409 => VOIDED/CANCELLED
