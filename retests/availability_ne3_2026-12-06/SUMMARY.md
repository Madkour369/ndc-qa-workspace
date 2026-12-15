# Retest of #64106 / #67726 child bugs on App Service 3 — 2026-12-06

- Host: `https://ndc-integration-stg-ne-3.azurewebsites.net/` · credentialsSelector EGY · API v2 · 205 live calls · no Book/Hold/ticketing (no PNRs).
- Scenarios rebuilt from `availability/reports/evidence_*_retest*` with fresh dates (D+4…D+383 from 2026-12-06) and fresh ids.
- Graded against the behaviour agreed in each bug's ADO comments. ADO states not changed.
- Evidence: one folder per bug, `NN_<Endpoint>_<label>_req_res.json` (raw request/response; only x-api-key and supplier SOAP
  credentials in isDebug XML redacted; credential scan of 208 files: 0 findings). Machine-readable: `retest_results.json`.
- `run_console_first_pass.log` holds the first pass; its SabreAtpco lines for #67879/#67884/#67889/#67891 are superseded:
  ne3 SelectAvailability now requires a string bookingClassId (the ne7 archive sent an array → 400 errorCode 1001). Those four
  were re-run with the string form (`run_console_sabre_rerun.log`); their old evidence was deleted.

**Result: 22 PASS, 2 FAIL (#67567, #68388 — both Closed).**

## FAIL on App Service 3 (both Closed in ADO)

| Bug | Expected | Actual on ne3 | Correlation ID | Evidence |
|---|---|---|---|---|
| #67567 | Each connecting segment has its own positive flightTime (verified 2026-11-19 on ne7: MS799 290, 6X9813 480 min) | CAI-JFK 2026-12-13 1 ADT, HTTP 200: all 8 connecting segments have `flightTime: 0` (intermediate 4/4 **and final 4/4**); direct MS985 = 720 ✓ | 06bcb499-d34d-40ab-a551-19ea5fc90531 | `67567/01_Availability_CAI-JFK_req_res.json` |
| #68388 | Agreed limitation (dev, 2026-11-22): intermediate connecting legs may be 0; direct correct | Same: intermediate 4/4 and final 4/4 are 0; direct 720 ✓. The final leg is also 0, which the developer's note does not explicitly cover | c66dbb17-1f67-41d2-a636-b9147a4dfa68 | `68388/01_Availability_CAI-JFK_req_res.json` |

## #67887 (parent #69732, ADO state Resolved/Fixed) — retested 2026-12-06: PASS

[SabreAtpco][V2][Availability] operatingFlightNumber null on every segment (codeshares included).
Expected: operatingCarrierCode + operatingFlightNumber on every Availability segment (= marketing values for own metal).
Actual on ne3: 22/22 segments complete. LHR-JFK 2026-12-16 (`1ec6df38-3f28-465c-a330-5d1bc93b8e7a`): 4 own metal + 6 codeshares
(AY5517 op BA117, AF6752 op VS3, AY5475 op BA175, BA1516/AS6901 op AA103, VS4007 op DL2). CAI-DXB 2026-12-20 isDebug
(`55bee419-a3b7-4e4e-aa57-32802c2f8330`): 7 own metal + 5 codeshares (MK9927 op EK926, SQ6043 op MS901, SQ6034 op MS912,
SQ6045 op MS905, MK9925 op EK922). Debug XML: OTA_AirAvailLLSRS still sends `<OperatingAirline Code="EK"/>` without a number;
the API now also calls AirSchedulesAndAvailabilityRQ (the Air Schedule service Sabre recommended on 2026-12-02).
Info: FareConfirm of MK9927 G / SQ6043 Y still 409 "NO FARE FOR CLASS USED" (supplier; same as the developer's 11-18 note).
Evidence: `67887/01_Availability_LHR-JFK_req_res.json`, `67887/02_Availability_CAI-DXB_isDebug_req_res.json` (+ 03-06 FareConfirm info).

## ADO updates (2026-12-06, approved by the QC owner)
- #67887: verification comment + 2 attachments (RETEST_NE3_01/02) → **Closed/Verified** (rev 27).
- #67567: regression comment (mentions #68388, c66dbb17-…) + RETEST_NE3_01_Availability_CAI-JFK_req_res.json → **Active/Regression** (rev 13).
- #68388 and every other bug unchanged.
