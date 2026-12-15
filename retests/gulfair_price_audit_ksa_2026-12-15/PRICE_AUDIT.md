# Gulf Air price audit — credentialsSelector KSA (SAR), ne6, 2026-12-15

Files scanned: 466 (HTTP 200, selector KSA only). Price objects checked per endpoint: Search 1860, FareConfirm 66, Book 48, Retrieve 76, Reshop 1016 (+1016 modifyPrice), Reprice 19 (+19 modifyPrice), Exchange 14 (+14 modifyPrice).

## Rule violations

| Rule | Endpoint | Count | Example (file · correlation ID · detail) |
|---|---|---|---|
| F3 pax tax breakdown missing | Reshop | 618 | retests/gulfair_retest_ne6_ksa_2026-12-15/GF-BIZ-01/07_LIGHT_Reshop_req_res.json · 86ed12a4-2eb7-4ef7-9570-e2aa4358ef8b · offers[6].pfb[0] ADT: paxTotalTaxAmount 352 |
| M4 modifyPrice tax breakdown missing (taxDifference != 0) | Reshop | 490 | retests/gulfair_retest_ne6_ksa_2026-12-15/GF-BIZ-01/07_LIGHT_Reshop_req_res.json · 86ed12a4-2eb7-4ef7-9570-e2aa4358ef8b · offers[6].modifyPrice: taxDifference 352 |
| P3 tax breakdown missing (taxesAndFees [] but tax > 0) | Reshop | 490 | retests/gulfair_retest_ne6_ksa_2026-12-15/GF-BIZ-01/07_LIGHT_Reshop_req_res.json · 86ed12a4-2eb7-4ef7-9570-e2aa4358ef8b · offers[6].priceDetails: totalTaxAmount 352 |
| P3 tax breakdown missing (taxesAndFees [] but tax > 0) | Reprice | 19 | retests/gulfair_retest_ne6_ksa_2026-12-15/GF-COM-01/09_Reprice_1_offer0_req_res.json · 06cd64bb-687a-43b8-aae7-5073edad6c17 · selectedOffer.priceDetails: totalTaxAmount 386 |
| S1 sum(pax totals x count) != priceDetails.totalAmount | Reprice | 19 | retests/gulfair_retest_ne6_ksa_2026-12-15/GF-COM-01/09_Reprice_1_offer0_req_res.json · 06cd64bb-687a-43b8-aae7-5073edad6c17 · selectedOffer: sum 0 (as listed, no multiplier: 0) vs total 966; counts {"ADT":1} |
| S1 sum(pax totals x count) != priceDetails.totalAmount | Reshop | 190 | retests/gulfair_retest_ne6_ksa_2026-12-15/TC/79645_TC-RESHOP-NEG-05/06_Reshop_ADT1_req_res.json · 52271608-ac14-47fd-a40a-36101a5f0614 · offers[1]: sum 144 (as listed, no multiplier: 144) vs total 288; counts {"ADT":2} |
| S2 sum(pax base x count) != totalBaseAmount | Reprice | 19 | retests/gulfair_retest_ne6_ksa_2026-12-15/GF-COM-01/09_Reprice_1_offer0_req_res.json · 06cd64bb-687a-43b8-aae7-5073edad6c17 · selectedOffer: sum 0 vs 580 |
| S2 sum(pax base x count) != totalBaseAmount | Reshop | 190 | retests/gulfair_retest_ne6_ksa_2026-12-15/TC/79645_TC-RESHOP-NEG-05/06_Reshop_ADT1_req_res.json · 52271608-ac14-47fd-a40a-36101a5f0614 · offers[1]: sum 144 vs 288 |
| S3 sum(pax tax x count) != totalTaxAmount | Reprice | 19 | retests/gulfair_retest_ne6_ksa_2026-12-15/GF-COM-01/09_Reprice_1_offer0_req_res.json · 06cd64bb-687a-43b8-aae7-5073edad6c17 · selectedOffer: sum 0 vs 386 |

## Chain consistency (same offer)

| Step | Chains | Equal total | Total changed | Typical delta (total / base / tax) | Tax codes renamed |
|---|---|---|---|---|---|
| Search->FareConfirm | 63 | 63 | 0 | - | 0 |
| FareConfirm->Book | 48 | 48 | 0 | - | 48 |
| FareConfirm->Retrieve | 48 | 48 | 0 | - | 48 |
