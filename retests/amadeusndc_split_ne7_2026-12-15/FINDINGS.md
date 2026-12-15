# AmadeusNDC Split + Reissue: QC run, 2026-12-15

- **Environment:** ne7 Container App `https://ndc-integration-stg-ne-7.calmplant-96dd21b3.northeurope.azurecontainerapps.io/`.
  The ne7 azurewebsites host is stopped (403).
- **Supplier:** AmadeusNDC, Air Cairo (SM).
- **Selector and currency:** credentialsSelector EGY, prices in EGP.
- **Routes:** CAI-JED (CAI-RUH for the destination change). SM offers Economy families only: SPECIAL, ECONOMY, ECO FLEX, PROMO.
- **Scope:** User Story #83682 "Implement Amadeus Reissue + Split PNR", Task #83707 "Implement Split Pnr AmadeusNDC".
- **Tested:** the new `POST api/v2/FlightBooking/Split` endpoint, and the reissue business rules and pricing around it (Eligibility → Reshop → Reprice → Exchange → Retrieve).
- **Booking rule:** every case booked its own fresh PNR.

## Result

| | Count |
|---|---|
| Cases | 66 (65 planned + AM-SPL-NEG-31, added during the run) |
| PASS | 31 |
| FAIL | 34 |
| BLOCKED | 1: AM-SPL-NEG-15, Book 409 "119" on all 3 attempts (AMS-BUG-06) |
| Book calls | 95 (20 returned 409 "119") |
| Successful splits | 22 |
| Exchanges | 15 |

- Test cases: `amadeusndc_split_reissue_test_cases.csv`.
- Results: `amadeusndc_split_reissue_test_results.csv`, with a column mapping each case to its Notion card(s).
- Per case: `<case>/_chain.md`, `<case>/_result.json`, and one `NN_<step>_req_res.json` per call.
- Payloads are raw staging data. Only credentials are redacted: x-api-key, bookingToken, PCC and agent ids.
- Credential scan (`reissue/harness/gf/secret_scan.mjs`) on this folder and `reissue/harness/am/`: 1041 files, 0 findings.

**Run summary.** Most of the 34 FAILs come from the same few defects: `isSplitPnrSupported` (7 cases), reissue tax handling (15 exchanges), and the Amadeus single-passenger limit.

**What works:**
- Split of one passenger, including from a 9-adult booking and from a held booking.
- Adult + infant together.
- Two splits in a row.
- Tickets keep their numbers.
- Prices, base, tax and every tax code partition exactly between the parent and the new PNR.
- The infant stays linked to its adult.
- Contacts are copied.
- Void of both PNRs after a split.
- Validation:
  - 400 for missing/empty/duplicate ids, count mismatch, count 0/10, 100 ids, 10-character PNR and missing selector;
  - 401 without x-api-key or Client-Id;
  - 409 for an unknown id, an infant alone, all passengers, a one-passenger booking, cross-booking ids, a repeated split and a GulfAir supplier.
- Split → reissue of the new PNR or the parent.
- Change penalty = the booked fare's CHANGE rule (SPECIAL 30 USD = 1622 EGP, PROMO 40 USD = 2162 EGP), per passenger, no infant penalty.
- Per-type amounts are counted correctly for 2 ADT + CHD + INF.
- Reshop/Reprice consistency.
- Past date rejected 400.

## Bugs (Notion Issue Tracking, Status Open, assigned to Abdelrahman Said)

| Card | Priority | Endpoint | Finding | Cases |
|---|---|---|---|---|
| [AMS-BUG-01](https://app.notion.com/p/43764d547cab810dad0af60f5f5c9254) | High | Split | A child can travel alone: Split moves a CHD alone (200 → 9FOVWW), and two single-adult splits leave the CHD alone on the parent (9FOIXM). An infant alone is rejected. | NEG-11, NEG-31 |
| [AMS-BUG-02](https://app.notion.com/p/43764d547cab8116ac88d8ac2b833316) | High | Split | More than one seated passenger in one call → 409 "43286 Multiple passenger split is not allowed" (raw Amadeus error). The swagger allows count 1-9. | POS-03, POS-06, NEG-12 |
| [AMS-BUG-03](https://app.notion.com/p/43764d547cab819894b1fc4f803aeee2) | High | Split | Split of a reissued booking → 409 "38658 Technical Error - Please contact your helpdesk" (AC: split including multiple reissues). | POS-11 |
| [AMS-BUG-04](https://app.notion.com/p/43764d547cab81a6920def47b02cd871) | High | Split, Book | 409 bodies return the raw Amadeus SOAP (OriginalSupplierRequest/Response) with the security header (PseudoCityCode, UsernameToken, Password element). This was fixed earlier on Reshop. | NEG-12, NEG-18, NEG-24, POS-11, Book 119 |
| [AMS-BUG-05](https://app.notion.com/p/43764d547cab81fabec5e3760ecbc1ad) | Medium | Retrieve, Split | `isSplitPnrSupported` is false everywhere although Split works (22/22). | CAP-02, POS-01/02/05/07/12/13 |
| [AMS-BUG-06](https://app.notion.com/p/43764d547cab815eab8efb1990c3b9c4) | High | Book | Book 409 "119 UNABLE TO RETRIEVE PNR" after Amadeus created the order (about 9-10 s instead of 18-25 s): 20 orphan orders that cannot be retrieved or voided (list below). | 20 Book calls |
| [AMS-BUG-07](https://app.notion.com/p/43764d547cab8129befedc6c5e1a593a) | High | Reshop, Reprice, Exchange | Reissue tax handling, details below this table. | all 15 exchanges, RI-10 |
| [AMS-BUG-08](https://app.notion.com/p/43764d547cab8195bf0ee50bd05c9128) | Medium | Reshop | Trip-type change (one way → round trip) is rejected with a 409 whose message is wrong. AC "Reissue by Trip Type"; needs a PO decision. | RI-04 (RI-05 same 409, accepted by its own expected result) |
| [AMS-BUG-09](https://app.notion.com/p/43764d547cab8121a47fd28024e203fa) | Medium | CancelAfterHold, Void | Held bookings and held split PNRs cannot be released: CancelAfterHold 409 OperationNotSupported; Void 409 "368 ATC REFUND NOT AUTHORIZED". | CAP-04 |
| [AMS-BUG-10](https://app.notion.com/p/43764d547cab818aa25aebaf5ae062dc) | Low | Split | passengerIds have no format/length check; `<script>` and 500-character ids are echoed back unescaped in a 409. | NEG-16 |

**AMS-BUG-07 in detail.** Amadeus charges E3/Q7/XL (128.8 per passenger) again on every reissue, even for the same fare (RI-10: taxDifference 128.8, totalPayable 1750.8 instead of the penalty 1622).
- Reshop and Reprice quote the new fare without these taxes.
- Reshop `taxesAndFees` is empty.
- The Reprice `taxesAndFees` add up to 6699.6, while its `totalTaxAmount` is 6570.8.
- The reissued ticket lists E3/Q7/XL twice, and three times after a second reissue.
- The post-exchange total includes the penalty as a PENF ancillary.

**Comments added to existing cards (statuses unchanged):**
- **BLOCKED-8** (Void after reissue, Open): still reproduces on all 14 reissued PNRs. `voidCapability` is now None after Exchange.
- **Eligibility 500 with another selector** (Open): Split under UAE also returns 500 (NEG-19).
- **BLOCKED-11** (Resolved): the total now adds up, but the duplicated tax lines remain.
- **Raw Amadeus XML in errors** (Resolved, Reshop): the same leak now appears on Split and Book (→ AMS-BUG-04).

## Observations (no card)

- **AM-SPL-POS-04:** the swagger says "An infant moves with its adult", but listing only the adult returns 409 "adult and infant ... must be moved together". The case expected the infant to follow automatically. Listing both works (POS-05). The developer should confirm which behaviour is intended and align the swagger text.
- **Fare family keys differ:** V2 Search keys `priceClasses` by fare basis (e.g. `VEGOW-ADT`, name SPECIALEU), while Retrieve and Reshop key them by family (`SPECIALEU`, name SPECIAL).
- **Search tax breakdown:** V2 Search offers have no `taxesAndFees`. FareConfirm and Book list the 13 codes. This is noted inside AMS-BUG-07.
- **Earlier suspicion dropped:** "infant loses parentPaxRefId after a split" (from exploration EXP-03) is not a bug. The evidence shows PAX3 INF still linked to PAX2, and POS-07 confirms it.
- **Book 119 is not only a load effect:** it happened with 7, 2 and 1 workers.

## Bookings left on staging

- **Reissued, Void refused (BLOCKED-8), 14:** 9FLYO9, 9FMARA, 9FLOUK, 9FLG9X, 9FP4AQ, 9FMISQ, 9FPGXA, 9FJTLB, 9FOJ2A, 9FQE7N, 9FOZGW, 9FPEN4, 9FQ48T, 9FLQSX.
- **On hold until 2026-12-17 14:00 UTC, 2:** 9FLAZ4 and its split child 9FLALU. CancelAfterHold and Void are both refused (AMS-BUG-09).
- **Orphan Amadeus orders from Book 409 "119", 20.** No PNR or bookingToken was returned. They need manual cancellation in Amadeus:
  - SM3819FIJTP00, SM3819FJ8FG00, SM3819FL8T800, SM3819FLSI300, SM3819FLE3W00
  - SM3819FM2B200, SM3819FLXXK00, SM3819FMGDB00, SM3819FL62K00, SM3819FLVPQ00
  - SM3819FMEWT00, SM3819FMAJF00, SM3819FM4UO00, SM3819FO6GX00, SM3819FP39A00
  - SM3819FOOE800, SM3819FOBL200, SM3819FOBTA00, SM3819FQ7FH00, SM3819FPVGN00
- **Possible orphan, 1:** AM-RI-04 attempt 1. QC stopped the worker while its Book was in flight (14:12 UTC, 1 ADT, 2027-01-19). See `_blocked_attempts/AM-RI-04_worker_stopped/README.md`.
- **Voided:** all other PNRs (70).

## Run notes (harness, not product)

- **Detector false positive:** the first workers used a raw-payload detector that matched the field name `originalSupplierResponse` even when its value was null. NEG-08 and NEG-21 were re-graded FAIL → PASS from the saved responses with `reissue/harness/am/regrade_raw.mjs`. NEG-12 kept its FAIL: its body carries real SOAP.
- **NEG-07:** re-graded to PASS. A lowercase id that was accepted is an allowed outcome, so the parent losing that passenger is correct. The harness is fixed.
- **RI-05:** re-graded to PASS. Its expected result accepts a clear rejection of the trip-type change.
- **RI-10:** the booked flight no longer sold SPECIAL on that date, so the case was graded post-run on the same-family, same-price offer (SM475) from the same Reshop response. The first attempt used the wrong family key (harness bug, fixed) and is in `_blocked_attempts/`.
- **RI-13:** attempt 1 was invalid because the date offset shifted D-1 into the future (harness bug, fixed). It was re-run and PASSED.
- **Parallel runs:** first 7 workers, then 2, then 1. Worker dates were shifted (`AM_DOFF`) after the SM flights on 2027-01-14 went "waitlist closed". Blocked first attempts are kept in `_blocked_attempts/`, and every case result comes from one clean chain.
- **Scripts:** `reissue/harness/am/` holds:
  - `split_am.mjs`: runner;
  - `split_cases_am.mjs`: catalogue;
  - `split_csv_am.mjs`: CSVs;
  - `summarize_am.mjs`: produces `_summary.json`;
  - `split_notion_am.mjs`: Notion cards; results in `_notion_result.json`;
  - `regrade_raw.mjs`: the raw-payload re-grade.
