# Gulf Air price completeness and tax difference — credentialsSelector KSA (SAR), ne6, 2026-12-15

**Scope**

- 466 HTTP 200 responses, all with the KSA selector, from three sources:
  - `../gulfair_retest_ne6_ksa_2026-12-15`: the KSA retest, 11:25–11:42 UTC;
  - `live/`: 9 Search + FareConfirm samples (1–6 passengers, ADT/CHD/INF, one-way, round trip and connecting) and one 2 ADT + 1 CHD + 1 INF booking, 13:03–13:08 UTC;
  - `tax_live/`: one 2 ADT + 1 CHD + 1 INF Economy → Business upgrade reissue, 13:25–13:28 UTC.
- Scripts in `../../reissue/harness/gf/`:
  - `price_audit_ksa.mjs` → `PRICE_AUDIT.md`;
  - `tax_diff_ksa.mjs` → `tax_diff/TAX_DIFF.md` (10 retest chains) and `tax_diff_live/TAX_DIFF.md` (live upgrade);
  - `price_live_ksa.mjs` and `tax_live_ksa.mjs` (the live runs).

**PNRs**

| PNR | Role | State |
|---|---|---|
| RZFYGT | Audited price chain | Voided (cid 252218cd-a4a9-4d4a-bcb2-6e69190709a3) |
| RWWVZN | Duplicate run, see `live/_superseded_interrupted/README.md` | Voided (cid 7d22e2fb-90c4-4a04-b02f-635f0774c0bc) |
| ROVJSQ | Upgrade reissue | **Active.** Void of the reissued tickets returned 409 "Unknown: Error description not available" (cid ffbc6190-47e2-41fb-9186-85938e468687, GF-BUG-07). Tickets 722137054400, 722137054521, 722137054522, 722137054601; voidCapability VoidNotAllowed. Needs manual cancellation. |

The KSA guard blocked nothing: no UAE or EGY selector was sent.

## Complete and consistent

The following holds on every Search, FareConfirm, Book, Retrieve and Exchange response:

- `totalAmount = totalBaseAmount + totalTaxAmount`.
- The sum of `taxesAndFees` equals the tax total.
- `passengerFareBreakdown` adds up to `priceDetails`:
  - in Search and FareConfirm there is one entry per passenger type, with the amount for one passenger;
  - in Book, Retrieve and Exchange there is one entry per passenger.
- Every passenger type that was sent comes back.
- Amounts are in SAR, with no nulls or negative values and at most 2 decimals.

The same offer keeps its price from Search to FareConfirm (63/63), from FareConfirm to Book (48/48) and from FareConfirm to Retrieve (48/48).

After the reissue, the Exchange response and the following Retrieve show the right new fare, broken down by tax code. Upgrade ROVJSQ, all amounts in SAR:

| | Original (Retrieve f518f5cf) | New (Exchange 582a2994 = Retrieve 37dcb26e) | Difference |
|---|---|---|---|
| Total / base / tax | 2730 / 1576 / 1154 | 11130 / 8920 / 2210 | +8400 / +7344 / **+1056** |
| ADT (each) | 914 = 542 + 372 (YQ 231) | 3792 = 3068 + 724 (YQ 583) | +2878 (tax +352) |
| CHD | 812 = 440 + 372 (YQ 231) | 3210 = 2486 + 724 (YQ 583) | +2398 (tax +352) |
| INF | 90 = 52 + 38 (YQ 38) | 336 = 298 + 38 (YQ 38) | +246 (tax 0) |
| Change penalty | | | 169 per ADT/CHD, 0 per INF = 507 |
| **Amount due** | | | **8907** |

The only tax code that changes is YQ: 352 for each adult and for the child, 0 for the infant. The total tax difference is 1056.

Reprice and Exchange report this amount due correctly: `totalPayable` 8907 and `totalPayableWithoutPenalty` 8400. Across the 10 KSA retest chains, tax changes in only one: GF-POS-06, a 1-ADT upgrade with YQ +352.

## Defects (Notion cards created for Ahmed Aboraya; see `_notion_result.json`)

### GF-BUG-26 (High): Reshop splits each passenger's amount by the number of passengers of that type

When 2 or more passengers share a type, each one's amount in Reshop's `passengerFareBreakdown` and `modifyPrice` is divided by that count. As a result, `modifyPrice` under-reports what the Exchange charges.

| Booking | ADT per passenger | Amount due | Base difference | Tax difference | Penalty | `priceDetails` |
|---|---|---|---|---|---|---|
| ROVJSQ (Reshop 65dda102) | 1523.5, should be 3047 | 5860, but 8907 is charged | 4818, should be 7344 | 704, should be 1056 | 338, should be 507 | 8907, not equal to Σ pfb 5860 |
| RZFYGT (Reshop 2c2cf89f, offers[0]) | | 338, but Reprice 61cec142 says 507 | | | | |

The same happens on 2-ADT bookings: 79645_TC-RESHOP-NEG-05 (cid 52271608) shows ADT 72 + 72 with `modifyPrice` 144, while the real difference is 144 per adult. The price audit flags `priceDetails` ≠ Σ `passengerFareBreakdown` on 190 Reshop offers, all from bookings with 2 or more passengers of one type. On 1-passenger-per-type bookings, Reshop and Reprice agree.

### GF-BUG-27 (Medium): Reprice `priceDetails` splits base and tax differently from Exchange and Retrieve

For the same new fare, Reprice reports less base and more tax than Exchange and Retrieve. The total is the same. Seen in 11/11 chains.

| Fare | Reprice base / tax | Exchange and Retrieve base / tax |
|---|---|---|
| 966 | 580 / 386 | 594 / 372 |
| 1110 | 720 / 390 | 738 / 372 |
| 3793 | 3000 / 793 | 3069 / 724 |
| 11130 | 8720 / 2410 | 8920 / 2210 |

### GF-BUG-28 (Medium): Reprice `passengerFareBreakdown` does not add up to `priceDetails`

This holds in 19/19 Reprice responses: `priceDetails` holds the full new fare, while the breakdown holds the amount due per passenger, or zeros.

- ROVJSQ: `priceDetails` 11130; breakdown 3047 + 3047 + 2567 + 246 = 8907, with tax 0.
- GF-COM-01 (cid 06cd64bb): `priceDetails` 966; breakdown 0.

### GF-BUG-29 (Medium): `taxesAndFees` is empty in Reshop, Reprice and the reissue `modifyPrice`

`taxesAndFees` is `[]` even though the tax amount is above 0, so the YQ change is never itemised:

| Where | Count |
|---|---|
| Reshop `priceDetails` | 490 offers |
| Reshop `passengerFareBreakdown` | 618 entries |
| Reshop `modifyPrice` | 490 |
| Reprice `priceDetails` | 19/19 |
| `modifyPrice` of Reprice and Exchange | every case |

### GF-BUG-30 (Low): tax codes change between FareConfirm and Book/Retrieve/Exchange

Seen in 48/48 chains. The amounts are equal; only the codes differ:

| Search / FareConfirm | Book / Retrieve / Exchange |
|---|---|
| YQF | YQ |
| AE4 | AE |
| F62 | F6 |
| ZR + ZR2 (18 + 18) | ZR (36) |

## Existing cards that reproduce (comments added; status not changed)

- **GF-BUG-02** (taxDifference 0):
  - Reshop now returns a tax difference: 352 on GF-POS-06, and 704 on ROVJSQ (understated, see GF-BUG-26).
  - Reprice and Exchange still return `taxDifference` 0, and `baseDifference` holds the whole difference:
    - ROVJSQ: 8400 against base +7344 and tax +1056;
    - GF-POS-06: 2827 against base +2475 and tax +352.
  - Exchange has the same problem, although the card title does not list Exchange.
- **GF-BUG-05**: Reshop `priceDetails` is the amount due (8907), not the new fare (11130).
- **GF-BUG-07**: the Void of reissued ROVJSQ returned 409.

## Not verified / limits

- Tax decreases were not tested: no Reshop offer lowered the tax, and Business → Economy is not offered (GF-BUG-24).
- The cause of the Reprice base/tax shift (GF-BUG-27) is not known. Reprice returns no tax codes, and the supplier XML is not returned on a 200.
