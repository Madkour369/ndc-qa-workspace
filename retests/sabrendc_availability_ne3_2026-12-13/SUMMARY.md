# Retest of the #64107 (SabreNDC Availability) child bugs on ne3 (2026-12-13)

- Host: `https://ndc-integration-stg-ne-3.calmplant-96dd21b3.northeurope.azurecontainerapps.io/` (Container App),
  supplier SabreNDC, credentialsSelector EGY, API v2. Availability / SelectAvailability / FareConfirm only: no Book, no PNRs.
- **Read-only toward ADO:** no state, comment, attachment or board change (user request). All 12 bugs are Closed in ADO.
- Runner: `run_ne3_sabrendc.mjs [bugId ...]` (helpers from `../availability_ne3_2026-12-06/run_ne3_retest.mjs`).
  Results: `retest_results.json`; console: `run_console.log` (first pass), `run_console_pass2.log` (66121, 66132, 67510
  re-run with more routes, plus SELPROBE). Evidence: one folder per bug, raw payloads, credentials only redacted
  (x-api-key, Sabre Username/Password/Organization/CPAId/BinarySecurityToken in debug XML). Credential scan: 53 files, 0 findings.

| Bug | ADO state | Result on ne3 | Key evidence (Correlation ID) |
|---|---|---|---|
| #66121 Request Timeout (pagination) | Closed | PASS: CAI-JED pages 2 and 3 HTTP 200 (1.7 s / 0.4 s), clean end | c7a4c2b4-8cc5-4ba2-a7fa-46f7e4d85e81 |
| #66126 Cabin null | Closed | PASS: 125 classes, cabin never null | 09f0dca7-c8a9-4414-bde3-4c416f97f571 |
| #66132 OriginalSupplier* in errors (isDebug=false) | Closed | PASS: 3 error responses (400, 400, 409 supplier), none with raw payloads | 8e842041-914d-4097-894c-4fa7f134f4b6 |
| #67494 Lower-case codes | Closed | PASS: originDestinations "CAI-JED" | 4936dbb4-7322-40b1-9ab4-e5e0017c23ec |
| #67498 Date 9999-12-31 → 500 | Closed | PASS: HTTP 400 "outside the bookable window (max 331 days ahead)" | 10491982-c33b-4dfa-9d41-93db0a6994e4 |
| #67499 isDebug exposes Sabre username/PCC | Closed (Fixed and verified) | **FAIL**: wsse:Username 1/1 and Organization 1/1 in clear (SessionCreate), PCC in eb:CPAId 16/16 in clear; password and BinarySecurityToken masked | 45333338-ca0a-4cb3-8c60-10967352fa08, 64fce1c9-0f5f-4c6b-b9e6-d6f91de0b1ae |
| #67500 Empty / invalid-airport search shape | Closed (Fixed and verified) | **FAIL (partly fixed)**: no-service HBE-LHR now 200, pageNumber 1, one empty entry (correct); unknown airport XXX-JED still 200 instead of 400 | e07492e3-defa-40ff-93c7-b050934fd205, c65a94b6-8e31-43b5-b48b-5977ab0c06c3 |
| #67501 FareConfirm prices another class/cabin | Closed | **BLOCKED**: every SelectAvailability returns 409 "No NDC offer matches the selected flights and booking classes", so FareConfirm cannot be reached | a57e1b39-edef-4788-bfa8-553068760c8f |
| #67503 operatingFlightNumber null | Closed | PASS: 27/27 segments populated (0 codeshares returned, codeshare case not exercised) | 70f184eb-e293-43e6-ae48-b4ba07ba862c |
| #67504 Next page with mixed ids | Closed | PASS: HTTP 404 "Availability search was not found"; control 200 | 09acb092-ea43-4633-99ce-da45d446d692 |
| #67510 Classes with fewer seats than the party | Closed | PASS, no violation (419 classes), but every class shows 9 seats, so the filter was not exercised | d1a6f55c-2963-439f-90a2-2edf774e75d4 |
| #67512 SelectAvailability unknown ids | Closed | PASS: 3 negatives → 400. Minor: the wrong-class case says "Unknown journeyRefId 'P1-J0'" instead of naming the bookingClassId | 02d9f133-cc67-4d97-a7c9-cc8ccc420ab5, 5206a5eb-6e83-44a6-a8db-6dbed360ef95 |

**Totals:** 9 PASS, 2 FAIL (#67499, #67500), 1 BLOCKED (#67501).

**Observation (not one of the 12 bugs):** SabreNDC SelectAvailability on ne3 returns 409 NDC-INT-UNC-Z9999 "No NDC offer
matches the selected flights and booking classes" for 10 of 10 selections (economy and premium, direct and connecting,
CAI-DOH / CAI-DXB). Related: #67491 (Closed, parent #69731). Probe: `SELPROBE/` (c6400110-70e7-44bd-9914-05d32f647090).
