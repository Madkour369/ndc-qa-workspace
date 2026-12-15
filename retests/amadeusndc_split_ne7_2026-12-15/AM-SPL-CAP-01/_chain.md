# AM-SPL-CAP-01 - Search returns Air Cairo (SM) offers via AmadeusNDC for a mixed ADT/CHD/INF party

- Run: 2026-12-15T14:08:51.897Z -> 2026-12-15T14:08:59.782Z, environment https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier AmadeusNDC, selector EGY
- Area: Capability; type: Positive
- **Verdict: FAIL**
- 32 offers
- PNRs: none

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | Search 200 with at least one SM offer | PASS | HTTP 200; 32 offers, 12 SM | 277cf04c-0f55-40d6-aa16-8e1d9213a42b |
| 2 | Search offer SEGOW-ADT SM475 CAI-JED 2027-01-14T06:05:00: priceDetails and passengerFareBreakdown add up | FAIL | taxesAndFees [] while totalTaxAmount 24649.2; ADT: taxesAndFees [] while paxTotalTaxAmount 6570.8; CHD: taxesAndFees [] while paxTotalTaxAmount 6570.8; INF: taxesAndFees [] while paxTotalTaxAmount 4936.8 | 277cf04c-0f55-40d6-aa16-8e1d9213a42b |
| 3 | Search offer SEGOW-ADT SM477 CAI-JED 2027-01-14T14:00:00: priceDetails and passengerFareBreakdown add up | FAIL | taxesAndFees [] while totalTaxAmount 24649.2; ADT: taxesAndFees [] while paxTotalTaxAmount 6570.8; CHD: taxesAndFees [] while paxTotalTaxAmount 6570.8; INF: taxesAndFees [] while paxTotalTaxAmount 4936.8 | 277cf04c-0f55-40d6-aa16-8e1d9213a42b |
| 4 | Search offer SEGOW-ADT SM479 CAI-JED 2027-01-14T22:40:00: priceDetails and passengerFareBreakdown add up | FAIL | taxesAndFees [] while totalTaxAmount 24649.2; ADT: taxesAndFees [] while paxTotalTaxAmount 6570.8; CHD: taxesAndFees [] while paxTotalTaxAmount 6570.8; INF: taxesAndFees [] while paxTotalTaxAmount 4936.8 | 277cf04c-0f55-40d6-aa16-8e1d9213a42b |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search_2ADT_1CHD_1INF | POST api/v2/FlightSearch/Search | 200 | 7859 | 277cf04c-0f55-40d6-aa16-8e1d9213a42b | 01_Search_2ADT_1CHD_1INF_req_res.json |

## Observations

