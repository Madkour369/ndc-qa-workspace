# EgyptAir Reissue retest on ne4 – 2026-12-08

Environment: `https://ndc-integration-stg-ne-4.azurewebsites.net/`, supplier `EgyptAir`, selector `EGY`.
Source list: Notion `Issue Tracking` (EgyptAir rows in `Testing`, export of 2026-12-08).
Runner: `reissue/harness/egy/retest_ne4.mjs` (one fresh PNR per bug, chain from `01_Search`).
Evidence: `BUG-NN/NN_<Endpoint>_req_res.json` + `_chain.md`; only `x-api-key`, `bookingToken` and supplier login values are redacted.

## Results, ADO and Notion

| # | Bug | Verdict | PNR | ADO (child of #69743) | Notion status after sync |
|---|---|---|---|---|---|
| 1 | Retrieve after Exchange shows the old ticket number | PASS | YE5P89 | #81037 Resolved | Resolved |
| 2 | Reshop priceDetails do not add up | PASS | YE5ISC | #81038 Resolved | Resolved |
| 3 | One-way booking reshopped as a round trip | PASS | YE5QPQ | #81039 Resolved | Resolved |
| 4 | PNR can be reissued only once | PASS | YE87BR | #81040 Resolved | Resolved |
| 5 | Retrieve price shows only the exchange charge | PASS | YE82FR | #81041 Resolved | Resolved |
| 6 | Reshop modifyPrice.taxesAndFees empty (Reprice part fixed) | FAIL | YE7HD7 | #81030 New | In progress (left as set by the developer) |
| 7 | Re-collected taxes reported as baseDifference (also checked at 128 EGP in BUG-10b) | PASS | YE8JJZ | #81042 Resolved | Resolved |
| 8 | Wrong pnr/bookingToken pair accepted by Eligibility | FAIL | YE7W55, YE7RWD | #81032 New | In progress (left as set by the developer) |
| 9 | Reshop returns no offers for more than one passenger | PASS | YE5SLD | #81043 Resolved | Resolved |
| 10a/b/c | Exchange 409 "could not create the payment" (round trip, multi-city, negative difference) | PASS (negative difference not reproducible) | YE9E29, YEB29G, YEBELT | – | In progress (not changed) |
| – | Void after Exchange returns 409 | Pending, still reproduces | (all reissued PNRs) | #81044 New, tag Pending | Pending |
| – | Round trip: outbound moved after inbound | Pending, not retested | – | #81045 New, tag Pending | Pending |

ADO tags `Verified-Fixed`, `Retest-PASS` and `Blocked` could not be created with the QC PAT (TF401289); only the existing `Pending` tag was applied.

## PNRs still active (Void after Exchange returns 409 NDC-INT-SUP-A0002; need a manual cancel)

YE5P89, YE87BR, YE82FR, YE7HD7, YE8JJZ, YE9E29, YEB29G, YEBELT.
