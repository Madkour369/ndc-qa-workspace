# AirCairo (SM) retest of the 12 Notion AC-BUG items on the ne4 Container App (2026-12-13)

- Host: `https://ndc-integration-stg-ne-4.calmplant-96dd21b3.northeurope.azurecontainerapps.io/`, supplier AirCairo,
  credentialsSelector EGY, API v2. One fresh PNR chain per bug from `01_Search`; every PNR voided at the end of its case.
- Source: Notion Issue Tracking (AC-BUG-01..12, assignee Ahmed Aboraya). Notion was only read, not changed.
- Runner: `reissue/harness/ac/retest_ne4c.mjs <1..12>`; state `~/.ndc/ac_ne4c_retest_state.json`.
  Consoles: `run_console_2-12.log`, `run_console_3_8.log` (AC-BUG-03/08 re-run with shorter names: AirCairo limits
  adult+infant name data with the same surname to 57 characters; first run was blocked at AddPassengerDetails).
- Evidence: raw staging payloads, credentials only redacted (x-api-key, bookingToken, agency/agent ids). Credential scan: 0 findings.
- ADO: the bugs verified fixed were filed as **Resolved/Fixed** child Bugs of User Story **#83680**, assigned to Ahmed Aboraya,
  each with its full call chain attached (`AC-BUG-NN_*`): AC-BUG-01 → **#83724**, AC-BUG-07 → **#83725**.

| AC | Notion status | Result on ne4 Container App | Key Correlation IDs | ADO |
|---|---|---|---|---|
| AC-BUG-01 Exchange always 409 "offer expired" | Resolved | **PASS**: Exchange 200, new ticket SM-3812408224308 + penalty EMD | Exchange 2b9aa09e-5a7b-4712-bf43-db89ed89df5a | #83724 (Resolved) |
| AC-BUG-02 Raw supplier SOAP in error responses | Won't fix | FAIL: 2 of 3 supplier 409s carry OriginalSupplierRequest/Response with security-header data | Reshop ZZZ 1f95a59b-b9e9-45bc-841f-e25d89e19baf | — |
| AC-BUG-03 Passenger mix not validated in Reshop | Won't fix | FAIL: 2 ADT / infant as CHD / 3 ADT all 200 with 45 offers on a 2 ADT + 1 INF booking | see `AC-BUG-03/_chain.md` | — |
| AC-BUG-04 No fare-family data in Reshop | Testing | FAIL (partly fixed): priceClasses now 4 and 74/74 refs resolve; baggageDetails still empty, 0/74 baggage refs | see `AC-BUG-04/_chain.md` | — |
| AC-BUG-05 priceDetails show the penalty as the fare | Testing | FAIL (partly fixed): priceDetails = new fare (8882.8) and baseDifference 0 are right; taxDifference 119.8 although tax is unchanged | see `AC-BUG-05/_chain.md` | — |
| AC-BUG-06 Other credentialsSelectors see the booking | Won't fix | FAIL: UAE / KSA / USA all 200 isChangeable=true | see `AC-BUG-06/_chain.md` | — |
| AC-BUG-07 Book with seat / baggage / meal 409 | Resolved | **PASS**: seat 1A booked with EMD; meal + extra bag booked with 2 EMDs | Book seat 35fdeb16-365d-4e7d-b669-e2aa6d9ed303, Book anc 750fe55f-f514-40b8-adcc-cb2b5a9a906f | #83725 (Resolved) |
| AC-BUG-08 Penalty split evenly, infant included | Testing | FAIL: 4 lines of qty 1, penalty 1508.25 each (INF = ADT) | see `AC-BUG-08/_chain.md` | — |
| AC-BUG-09 Reprice accepts another booking's offerId | Won't fix | FAIL: Reprice responseId A + offerId B → 200 | see `AC-BUG-09/_chain.md` | — |
| AC-BUG-10 Round trip out-of-order / both legs | Testing | FAIL (partly fixed): out-of-order now 409 BUSINESS_CONFLICT; both-leg Reshop still 200 with 0 offers | see `AC-BUG-10/_chain.md` | — |
| AC-BUG-11 Unknown airport → supplier 409 | Won't fix | FAIL: ZZZ and XXX → 409 supplier error, not 400 | see `AC-BUG-11/_chain.md` | — |
| AC-BUG-12 gdsPNR not required | Won't fix | FAIL: Eligibility and Reshop without gdsPNR → 200 (AirCairo returns gdsPNR "" on Book) | see `AC-BUG-12/_chain.md` | — |

**New observation (not one of the 12, not filed):** after a successful Exchange (AC-BUG-01, PNR 94IZO6) the Retrieve still
lists the old ticket 3812408224307 while the EMD is linked to the new ticket 3812408224308, and Retrieve total is 119.8 EGP
(only the exchange tax) instead of the fare (Retrieve cid c5a7593e-0012-42c1-9a75-0c66093b8603).

**Active PNR needing manual cancel:** 94IZO6 (exchanged; Void returned 409 NDC-INT-UNC-Z9999). All other 14 PNRs voided.
