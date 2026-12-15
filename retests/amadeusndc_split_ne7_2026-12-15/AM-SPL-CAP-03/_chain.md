# AM-SPL-CAP-03 - Eligibility returns isChangeable = true for a ticketed booking and for a split (new) PNR

- Run: 2026-12-15T14:10:27.578Z -> 2026-12-15T14:12:10.379Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Capability; type: Positive
- **Verdict: PASS**
- 200/200/200
- PNRs: 9FLDYR (voided/cancelled), 9FLMJJ (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | original booking: Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | f3f9de57-547f-4711-95ad-f77ca97f9f69 |
| 2 | new (split) PNR: Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | 7138721e-2b06-4732-86ff-02bcee51ad9d |
| 3 | parent PNR after the split: Eligibility isChangeable = true | PASS | HTTP 200 {"isChangeable":true} | ba736a7e-790e-481b-8c12-b67f5b42a63c |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1553 | 15b33e18-7c7b-4202-95d8-0e3d3dc00885 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 955 | d4202e88-12e5-46a5-a710-269d3edffa00 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 140 | 57a75015-b60c-4e8f-b51d-67ea9015050a | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 27082 | 70631a57-14f6-4c03-8ed7-d56da4d9ab86 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 8509 | 89c4457f-50b6-4e5a-9c11-87d42b50d195 | 05_Retrieve_req_res.json |
| 6 | Eligibility_Original | POST api/v2/Reissue/Eligibility | 200 | 2805 | f3f9de57-547f-4711-95ad-f77ca97f9f69 | 06_Eligibility_Original_req_res.json |
| 7 | Split | POST api/v2/FlightBooking/Split | 200 | 20843 | 216f085f-0b93-4f6e-b31b-85bc85b0fc96 | 07_Split_req_res.json |
| 8 | Eligibility_NewPNR | POST api/v2/Reissue/Eligibility | 200 | 2550 | 7138721e-2b06-4732-86ff-02bcee51ad9d | 08_Eligibility_NewPNR_req_res.json |
| 9 | Eligibility_Parent | POST api/v2/Reissue/Eligibility | 200 | 2751 | ba736a7e-790e-481b-8c12-b67f5b42a63c | 09_Eligibility_Parent_req_res.json |

## Observations

- offer 21741.6 EGP canBeHeld true: SM475 CAI-JED 2027-01-14T06:05:00
- PNR 9FLDYR gdsPNR 9FLTZN; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222721(Booked)","PAX3":"3812408222722(Booked)"}
- Split: new PNR 9FLMJJ gdsPNR 9FL8HH; passengers ["PAX3:ADT"]; tickets {"PAX3":"3812408222722(Booked)"}; price 10870.8 = base 4300 + tax 6570.8; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed
- cleanup 9FLDYR: Void 200 cid ca45eaed-1582-4b46-b176-b42478d37835 ; after: Retrieve 409 => VOIDED/CANCELLED
- cleanup 9FLMJJ: Void 200 cid 7a84d0b7-887d-4c94-ab59-d9afc84f8416 ; after: Retrieve 409 => VOIDED/CANCELLED
