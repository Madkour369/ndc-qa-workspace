# AmadeusNDC / SPLIT - Split one of two adults via Reshop paxIds (source 74413 AJet, 80774/80784/80981 OmanAir; TC 79714/79699)

- Run 2026-12-08 on https://ndc-integration-stg-ne-7.azurewebsites.net/ (supplier AmadeusNDC, selector EGY)
- **Verdict: BLOCKED** - FareConfirm 409
- PNRs: none

## Checks

| Check | Source bug(s) | Verdict | Detail | Correlation ID |
|---|---|---|---|---|

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | fe590254-e080-48a9-b532-e7998efd8433 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 409 | 1971181f-b080-4618-9986-b9c807a0232c | 02_FareConfirm_req_res.json |

## Observations

- booked offer: AF655 DXB-CDG 2027-01-07T01:30:00 | AF1680 CDG-LHR 2027-01-07T07:25:00 (49514.04 EGP)
