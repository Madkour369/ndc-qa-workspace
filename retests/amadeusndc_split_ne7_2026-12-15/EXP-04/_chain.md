# EXP-04 - SM network/cabins for reissue business cases (Search only)

- Run: 2026-12-15T13:54:29.487Z -> 2026-12-15T13:54:44.264Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Exploration; type: Exploration
- **Verdict: INFO**
- probe
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search_CAI-JED | POST api/v2/FlightSearch/Search | 200 | 2755 | 4eefbef9-f764-480b-9d53-021b63084c4b | 01_Search_CAI-JED_req_res.json |
| 2 | Search_CAI-RUH | POST api/v2/FlightSearch/Search | 200 | 2021 | 0d4d533f-50c6-42a1-b5c4-0b45a2f62415 | 02_Search_CAI-RUH_req_res.json |
| 3 | Search_CAI-KWI | POST api/v2/FlightSearch/Search | 200 | 1685 | f602b103-a44b-4217-a8a6-2160d62b5bc8 | 03_Search_CAI-KWI_req_res.json |
| 4 | Search_CAI-DXB | POST api/v2/FlightSearch/Search | 200 | 1470 | fb2d0b9d-ec58-4a30-bf83-785be6c0aead | 04_Search_CAI-DXB_req_res.json |
| 5 | Search_CAI-AMM | POST api/v2/FlightSearch/Search | 200 | 1395 | 7fe0bbc8-b4ff-4040-9d14-a2b855a95755 | 05_Search_CAI-AMM_req_res.json |
| 6 | Search_CAI-DMM | POST api/v2/FlightSearch/Search | 200 | 3360 | 9a0d5935-4f54-46c7-82ed-2e8d1d505768 | 06_Search_CAI-DMM_req_res.json |
| 7 | Search_JED-CAI | POST api/v2/FlightSearch/Search | 200 | 2009 | 99083850-96be-4e96-ab24-9697de7962d2 | 07_Search_JED-CAI_req_res.json |

## Observations

- CAI-JED: HTTP 200; 32 offers, 12 SM; cabins Economy; direct 3; price range 14370.8-19866.8
- CAI-RUH: HTTP 200; 28 offers, 8 SM; cabins Economy; direct 1; price range 4961.8-10457.8
- CAI-KWI: HTTP 200; 22 offers, 2 SM; cabins Economy; direct 1; price range 10004.8-20665.8
- CAI-DXB: HTTP 200; 20 offers, 0 SM; cabins ; direct 0; price range -
- CAI-AMM: HTTP 200; 20 offers, 0 SM; cabins ; direct 0; price range -
- CAI-DMM: HTTP 200; 21 offers, 1 SM; cabins Economy; direct 1; price range 5011.8-5011.8
- JED-CAI: HTTP 200; 32 offers, 12 SM; cabins Economy; direct 4; price range 11465-21235
