# Gulf Air KSA — tax difference, original booking vs reissued booking

Chains with an HTTP 200 Exchange: 10. Original = Retrieve before reissue; new = Retrieve after Exchange (else Exchange, else Reprice).

| Chain | Pax | Original total/base/tax | New total/base/tax | Expected taxDiff | Reported taxDiff (Reshop / Reprice / Exchange) | Tax codes changed | Issues |
|---|---|---|---|---|---|---|---|
| GF-COM-01 | 1ADT | 966/594/372 | 1110/738/372 | 0 | 0 / 0 / 0 | {} | 0 |
| GF-NEG-01 | 1ADT | 966/594/372 | 966/594/372 | 0 | 0 / 0 / 0 | {} | 0 |
| GF-POS-01 | 1ADT | 966/594/372 | 966/594/372 | 0 | 0 / 0 / 0 | {} | 0 |
| GF-POS-06 | 1ADT | 966/594/372 | 3793/3069/724 | 352 | 352 / 0 / 0 | {"YQ":352} | 7 |
| 79446_TC-EXCHANGE-NEG-02 | 1ADT | 966/594/372 | 966/594/372 | 0 | 0 / 0 / 0 | {} | 0 |
| 79538_TC-EXCHANGE-INT-02 | 1ADT | 966/594/372 | 966/594/372 | 0 | 0 / 0 / 0 | {} | 0 |
| 79589_TC-RETRIEVE-BIZ-07 | 1ADT | 966/594/372 | 1110/738/372 | 0 | 0 / 0 / 0 | {} | 0 |
| 79629_TC-EXCHANGE-SEC-08 | 1ADT | 966/594/372 | 966/594/372 | 0 | 0 / 0 / 0 | {} | 0 |
| 79644_TC-EXCHANGE-BIZ-01 | 1ADT+1INF | 1066/656/410 | 1066/656/410 | 0 | 0 / 0 / 0 | {} | 0 |
| 79686_TC-SPLIT-POS-04 | 2ADT | 1932/1188/744 | 1932/1188/744 | 0 | 0 / 0 / 0 | {} | 0 |

## Issues per chain

### retests/gulfair_retest_ne6_ksa_2026-12-15/GF-COM-01
cids: before 21ef710e-85de-4ec8-bb10-0c589f58aff0 · Reshop bf894a4a-c094-48cd-a227-f31460de9fac · Reprice ce05144a-e995-4f54-afb0-6d549e204054 · Exchange 40553106-4831-4c30-9153-2c2ab0251330 · after a4acecf5-a4d4-493e-a829-7663c8352f50
- none

### retests/gulfair_retest_ne6_ksa_2026-12-15/GF-NEG-01
cids: before 2b2431ba-7b72-425b-9125-835ad494890c · Reshop 1d59b749-2876-4c07-8a7a-af94d62cefc9 · Reprice 0454b10a-1191-49df-90b3-a09ef0845a0f · Exchange 56edb563-0868-4c1a-a861-1fe8b465e1ff · after -
- none

### retests/gulfair_retest_ne6_ksa_2026-12-15/GF-POS-01
cids: before 26fc5596-5aea-45df-a8a7-805ac316f2a4 · Reshop ac8611df-b086-45ee-802e-c8fafb4bddc4 · Reprice 947b9ef7-b22e-4cc0-92ed-07c5d93af96f · Exchange ed80a35c-73d3-45f3-9d97-a02bba68eb4e · after c43803d0-55d3-49ce-a9e7-138035edba90
- none

### retests/gulfair_retest_ne6_ksa_2026-12-15/GF-POS-06
cids: before ec0d10fe-8122-4e04-92e0-2aa5483ca759 · Reshop ba4b4cad-8bb0-4b7f-8178-9add9dfc7314 · Reprice 14c29dd1-738d-4e73-9e70-1d44e29acb1f · Exchange 2d3aab76-6716-4962-9f3f-76426c2a08f4 · after a33a9ce5-39d7-4298-90b8-bddc0fb4a162
- reshop: modifyPrice.taxesAndFees [] while tax codes changed {"YQ":352}
- reprice: taxDifference 0 but new tax - original tax = 352
- reprice: modifyPrice.taxesAndFees [] while tax codes changed {"YQ":352}
- reprice: baseDifference 2827 vs expected 2475
- exchange: taxDifference 0 but new tax - original tax = 352
- exchange: modifyPrice.taxesAndFees [] while tax codes changed {"YQ":352}
- exchange: baseDifference 2827 vs expected 2475

### retests/gulfair_retest_ne6_ksa_2026-12-15/TC/79446_TC-EXCHANGE-NEG-02
cids: before 8fab01c3-b741-47c4-b28c-3d80f28095b0 · Reshop c242982a-f2d9-4326-923d-004598070c4f · Reprice 0574464f-27b3-4ead-a9b3-c183f2ee732a · Exchange fb615c09-d353-48cf-8cb0-23f47003982b · after 3c376b77-9b3f-465c-bfb4-db858e461469
- none

### retests/gulfair_retest_ne6_ksa_2026-12-15/TC/79538_TC-EXCHANGE-INT-02
cids: before fcd32cfe-671e-4149-90cc-b4ceb2b40f36 · Reshop da432b45-2c46-4a69-a697-cba6aee8a055 · Reprice c0d0d0b2-b768-4b4b-9a12-dcbec8918aa3 · Exchange 729dc6c0-3360-479d-83f5-44a77170bca7 · after 3fc1e2a3-6cb3-4c19-a909-895dbfc942e8
- none

### retests/gulfair_retest_ne6_ksa_2026-12-15/TC/79589_TC-RETRIEVE-BIZ-07
cids: before ddb4522f-ecae-4ba6-8667-a58d9dfd0d28 · Reshop 9082689b-22ca-4b5a-82e5-283efc89218c · Reprice d6c783d3-64b7-42ec-ac97-4b8e8539b7be · Exchange c5b0bb08-4d78-448a-ac26-3a405a811f98 · after 53324db5-45b3-4ec9-baaf-d5723c9dcaeb
- none

### retests/gulfair_retest_ne6_ksa_2026-12-15/TC/79629_TC-EXCHANGE-SEC-08
cids: before b634689a-a1a8-45b4-93a3-1ca927a251ea · Reshop efc002d8-ef6d-4ce9-b96f-0291da2ff988 · Reprice b12a6742-e9a3-4aab-804f-b5aa456c6ce1 · Exchange 132ffeae-762e-46f1-80e6-90e84e701190 · after 2ead11d1-05a2-437a-a84c-7049c1f998c3
- none

### retests/gulfair_retest_ne6_ksa_2026-12-15/TC/79644_TC-EXCHANGE-BIZ-01
cids: before 467f44c6-5bf8-420b-8c2a-0b8b40f4f857 · Reshop 6e54d4d2-ce32-49fa-a6b1-29a5328ebd5c · Reprice 2ebd32a5-8801-44b4-a427-a3b6b72b4c81 · Exchange 9ab91bd5-1b82-4187-b75c-e7f7a6aac7ab · after d8a2adcf-8d74-40f2-9f82-ab8d022b7bdf
- none

### retests/gulfair_retest_ne6_ksa_2026-12-15/TC/79686_TC-SPLIT-POS-04
cids: before c0321a90-77d2-4649-9437-8aa36a81f26e · Reshop 838fde99-3932-4d53-a3cf-8755fb92f5a2 · Reprice d2e70203-b459-47b6-898d-b223901d90c2 · Exchange 6f6dfe55-1a29-417e-abff-4fc2b72c011c · after 300903de-b36d-498d-8b03-114a98752aa1
- none
