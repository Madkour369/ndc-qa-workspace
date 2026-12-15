# Gulf Air KSA — tax difference, original booking vs reissued booking

Chains with an HTTP 200 Exchange: 1. Original = Retrieve before reissue; new = Retrieve after Exchange (else Exchange, else Reprice).

| Chain | Pax | Original total/base/tax | New total/base/tax | Expected taxDiff | Reported taxDiff (Reshop / Reprice / Exchange) | Tax codes changed | Issues |
|---|---|---|---|---|---|---|---|
| T01_2ADT1CHD1INF_DXB-BAH_Upgrade_Exchange | 2ADT+1CHD+1INF | 2730/1576/1154 | 11130/8920/2210 | 1056 | 704 / 0 / 0 | {"YQ":1056} | 10 |

## Issues per chain

### retests/gulfair_price_audit_ksa_2026-12-15/tax_live/T01_2ADT1CHD1INF_DXB-BAH_Upgrade_Exchange
cids: before f518f5cf-7a42-4307-adae-af73f1639c87 · Reshop 65dda102-a6c0-4c1f-b323-c4cd5886f93c · Reprice c2e68498-43d0-4fa4-bdfe-ece733ca421e · Exchange 582a2994-5812-4bde-aa63-2f933130e2ee · after 37dcb26e-607f-4f6f-a784-7581355c4b43
- reshop: taxDifference 704 vs expected 1056
- reshop: modifyPrice.taxesAndFees [] while tax codes changed {"YQ":1056}
- reshop: totalPayableWithoutPenalty 5522 vs new total - original total 8400
- reshop: baseDifference 4818 vs expected 7344
- reprice: taxDifference 0 but new tax - original tax = 1056
- reprice: modifyPrice.taxesAndFees [] while tax codes changed {"YQ":1056}
- reprice: baseDifference 8400 vs expected 7344
- exchange: taxDifference 0 but new tax - original tax = 1056
- exchange: modifyPrice.taxesAndFees [] while tax codes changed {"YQ":1056}
- exchange: baseDifference 8400 vs expected 7344
