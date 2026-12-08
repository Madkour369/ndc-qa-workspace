# Cross-story bug hunt – 2026-12-08

Scenarios taken from the 72 Bugs under ADO User Stories #66441 (Oman Air Reissue, 27), #66442 (A-Jet Reissue, 21) and
#66444 (Aegean Reissue, 24), replayed on:

- **EgyptAir** – ne4 `https://ndc-integration-stg-ne-4.azurewebsites.net/`, selector `EGY`, MS CAI-DXB.
- **AmadeusNDC** – ne7 `https://ndc-integration-stg-ne-7.azurewebsites.net/`, selector `EGY`, SM (Air Cairo) CAI-JED.

Runner: `reissue/harness/egy/hunt.mjs <CASE,...>` (env `HUNT_TAG`, `HUNT_O`, `HUNT_D`, `HUNT_CARRIERS`, plus the usual `NDC_*`).
Every case books its own PNR from `01_Search` and voids it the same day. Each `<Supplier>/<CASE>/` has the raw chain,
`_chain.md` (checks + correlation IDs) and `_result.json`.

| Case | What it checks (source bugs) | EgyptAir | AmadeusNDC |
|---|---|---|---|
| AUDIT | 19 response checks on a full 1-ADT reissue chain | FAIL: Reshop rules empty, Reshop baggage empty, Exchange voidCapability missing | FAIL: Reshop baggage refs dangling, Exchange priceDetails, originalPnr on non-split (+ rows already in Notion) |
| LOWER | lowercase airport codes (75239, 69131) | PASS | PASS |
| BADORIGIN | unknown origin ZZZ (68621, 68613) | FAIL (409) | FAIL (409) |
| SELECTOR | unknown credentialsSelector (69129) | PASS (400) | PASS (400) |
| SUPPLIER | supplier = "-1" (75288) | FAIL (409) | FAIL (409) |
| NOKEY | Retrieve without / with bad x-api-key (69136) | PASS (401) | PASS (401) |
| PAXID | special-character paxIds (74909, 80806, TC 80133) | FAIL (ids ignored, 200; not reflected) | PASS (409, not reflected) |
| SPLIT | split 1 of 2 adults (74413, 80981, TC 79699/79714) | PASS (rejected; isSplitSupported=false) | PASS (rejected; isSplitSupported=false) |

`AmadeusNDC/*_try_*` folders: blocked carrier attempts kept as evidence (AF DXB-LHR FareConfirm 409 65010; KL CAI-LHR Book
409 38658; SQ DXB-SIN Reshop 409 710 "NO CFF INFO").

## New Notion rows (Issue Tracking, status Open)

- Ahmed Aboraya (EgyptAir): Reshop rulesAndPenalties empty (Medium); Reshop baggageDetails empty (Medium); Reshop paxIds not
  validated (Medium); Exchange has no voidCapability (Low); supplier "-1" returns 409 (Low); unknown origin returns 409 (Low).
- Abdo Mohamed (AmadeusNDC): Reshop baggage refs dangling (Medium); Exchange priceDetails does not add up (Medium);
  supplier "-1" returns 409 (Low); unknown origin returns 409 (Low); originalPnr set on a non-split reissue (Low).

## PNRs still active (reissued; Void returns 409)

EgyptAir YENC2K (ticket 772453757345); AmadeusNDC 8AI637 / gdsPNR 8AIEMT (ticket 3812408222400).
