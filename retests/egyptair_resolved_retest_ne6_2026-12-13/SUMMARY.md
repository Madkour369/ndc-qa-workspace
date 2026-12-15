# EgyptAir Reissue: retest of the Resolved bugs under ADO #69743 on ne6 (2026-12-13)

- Environment: ne6, `https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/` (Container App;
  the old App Service URL `ndc-integration-stg-ne-6.azurewebsites.net` returned 403 "Web App - Unavailable").
- Supplier EgyptAir, credentialsSelector EGY, API v2. One fresh PNR chain per bug from `01_Search`.
- Runner: `reissue/harness/egy/retest_ne6.mjs <ADO id>`; state `~/.ndc/egy_ne6_retest_state.json`.
- Evidence: raw staging payloads; x-api-key, bookingToken and agency IDs (AgencyID, IATANumber) redacted.
- ADO update script (not in Git): `%TEMP%/ado/ne6_update.mjs`. Every bug got a comment with the call table and
  `NE6-<id>_*` attachments.

| ADO | Title | State | Verdict | Key Correlation IDs | PNRs |
|---|---|---|---|---|---|
| #81030 | Reshop taxesAndFees empty while taxDifference > 0 | Resolved -> **Active** (Not fixed) | FAIL, partially fixed: list is now one generic `TAX` = 13 EGP; Reprice gives Q7 = 2 + XL = 11 | Reshop 9bd0d4c2-fa39-4499-b370-613975e6fe2f, Reprice 27da4cd1-cef4-4e92-aff5-91d4bf99275c | Z8I4KJ voided |
| #81032 | Eligibility accepts a wrong PNR/token pair | Resolved -> Resolved (comment) | Still reproduces; as designed per dev (commit 38ff93858). PO decision needed | A+tokenB 35378dca-46d7-467c-aaa9-8cc2daff5364, B+tokenA 8aba3380-bd1f-4d22-be5a-bede9e595c4a | Z8HFO5, Z8ITBJ voided |
| #81044 | Void after Exchange returns 409 | Resolved -> Resolved (comment) | Still reproduces; supplier limitation per dev | Void 0fced1f9-61b5-46a8-9705-253f7a403efa | **Z8IU73 active** |
| #81045 | Round trip: outbound moved after inbound | Resolved -> **Closed** (Verified) | PASS: Reshop 409 BUSINESS_CONFLICT | Reshop 8e4bd851-229a-4e29-9207-41605fae0846 | Z8IKRQ voided (2nd try) |
| #82991 | First penalty EMD lost after 2nd exchange | Resolved -> **Closed** (Verified) | PASS: both EMDs, ancillaries 4000, total 13392 | Exchange2 781fa834-fad0-494d-b93e-ef16dd008996, Retrieve 89259583-d4d4-4778-a263-3830611402ff | **Z8JY8Y active** |

#81030 Description was also filled in (it was empty on the board).

Active PNRs that need a manual cancel (Void after Exchange returns 409 NDC-INT-SUP-A0002): **Z8IU73**, **Z8JY8Y**.
