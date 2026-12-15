# AM-RI-12 - Reprice twice and Reshop twice give the same amounts

- Run: 2026-12-15T14:41:54.104Z -> 2026-12-15T14:42:54.675Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Reissue consistency; type: Positive
- **Verdict: PASS**
- consistency
- PNRs: 9FQ87O (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | two Reshops return the same amounts for the same flight/family | PASS | payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8) / payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8) | b3815ba8-d658-44a3-8ff5-b2cbc9779b12 |
| 2 | Reprice twice gives the same amounts | PASS | HTTP 200 payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8) / HTTP 200 payable 2450.8 (base 700, tax 128.8, penalty 1622, withoutPenalty 828.8) | 1069cf32-00e6-4903-8465-60923c05426f |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1797 | dfa88864-8648-4942-a1ab-a59ef50d6a3d | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 777 | eb34279f-092b-4b34-bfc6-fe7fc099c5e4 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 130 | 73301e24-90b7-4fba-b8ba-cbdef717bd7e | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 20866 | 8b84e9b7-71fe-460d-9d35-123eecc229dd | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 6301 | 6b871445-9379-46fc-a8e4-17493b20e81c | 05_Retrieve_req_res.json |
| 6 | Reshop_1 | POST api/v2/Reissue/Reshop | 200 | 5064 | 4ef91905-5f1c-4e24-bd66-e101adccd071 | 06_Reshop_1_req_res.json |
| 7 | Reshop_2 | POST api/v2/Reissue/Reshop | 200 | 5470 | b3815ba8-d658-44a3-8ff5-b2cbc9779b12 | 07_Reshop_2_req_res.json |
| 8 | Reprice_1 | POST api/v2/Reissue/Reprice | 200 | 2486 | 717a2ad5-7ae9-4c8b-bab3-75e1ab4ded15 | 08_Reprice_1_req_res.json |
| 9 | Reprice_2 | POST api/v2/Reissue/Reprice | 200 | 1977 | 1069cf32-00e6-4903-8465-60923c05426f | 09_Reprice_2_req_res.json |

## Observations

- offer 14370.8 EGP canBeHeld true: SM471 CAI-JED 2027-01-26T01:25:00
- PNR 9FQ87O gdsPNR 9FQ5MD; passengers ["PAX2:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"3812408222850(Booked)"}
- cleanup 9FQ87O: Void 200 cid aad6cdeb-17bc-4bba-bd9c-89a7dae159c6 ; after: Retrieve 409 => VOIDED/CANCELLED
