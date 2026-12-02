# Galileo Closed-bugs verification — US 64105

- **Environment:** https://ndc-integration-stg-ne.azurewebsites.net/ (Galileo / EGY)
- **Run:** 2026-11-29T12:00:55.361Z → 2026-11-29T12:05:37.452Z · 79 API calls · unique CorrelationId per request · x-api-key never stored (masked)
- **Scope:** closed_bugs_64105.json — 20 bugs Closed per the latest local ADO record (2026-11-22); live ADO state not re-checked
- **Result:** 13 Verified Closed · 7 Still Reproducing
- **ADO:** none — reopen actions are drafts awaiting approval
- An earlier pass on ndc-supplier-integration-staging (wrong host) was discarded; nothing from it is used here.

## Verification table

| ADO Bug | Title | Endpoint | Staging retest result | HTTP | CorrelationId | Actual response summary |
|---|---|---|---|---|---|---|
| [65872](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/65872) | [V2][Galileo][FlightSearch/Availability] – Request Timed Out When Retrieving Page 5 | `api/V2/FlightSearch/Availability` | **Verified Closed** | 200 | `75ecb9ea-3d3a-4bb3-8f51-e3863087174d` | CAI-JED 2026-12-19 (2 ADT + 1 INF): p1 200 more=true, p2 200 pageNumber=2 (4020 ms), p3 200 pageNumber=3 (4159 ms), p4 200 pageNumber=4 (4295 ms), p5 200 pageNumber=5 (4885 ms) — page 5 returned HTTP 200. |
| [65880](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/65880) | [V2][Galileo][Availability] – OriginalSupplierRequest and OriginalSupplierResponse Exposed in Error Response with isDebug=false | `api/V2/FlightSearch/Availability` | **Still Reproducing** | 409 | `91161c15-dfc6-4274-8230-92f06b6b5e84` | origin XXX → HTTP 409 NDC-INT-UNC-Z9999 'NDC-INT-UNC-Z9999' [{"Name":"21","Value":"No displayable flights. - No displayable flights."}] (408 ms); error body (isDebug=false) contains raw supplier payload (OriginalSupplierRequest/OriginalSupplierResponse). |
| [65974](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/65974) | [V2][Galileo][Availability] – seatsAvailable Is Null for Every Economy Class of 3 of the 16 Journeys on CAI-JED +30 | `api/V2/FlightSearch/Availability` | **Verified Closed** | 200 | `277f7c47-a4c9-46b2-b567-8c7cda2a7515` | CAI-JED 2026-12-19 (2 ADT + 1 INF): 16 journeys, 214 booking classes; 0 with seatsAvailable null. Values: 0,3,5,6,7,8,9. |
| [66459](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/66459) | [V2][Galileo][FareConfirm] – selectedOffer Missing from FareConfirm Response for Round-Trip SelectAvailability Offers (409 NO VALID FARE) | `api/v2/FlightSearch/FareConfirm` | **Verified Closed** | 200 | `b715d35b-fb8a-4160-9427-a3b1c6907f4a` | Round trip MS673 Y / MS644 Y → FareConfirm HTTP 200 (5191 ms); selectedOffer present, offerJourneys 2. |
| [66468](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/66468) | [V2][Galileo][Availability] – ErrorMessage Equals ErrorCode and Business Errors Returned as 409 NDC-INT-UNC-Z9999 | `api/V2/FlightSearch/Availability` | **Still Reproducing** | 409 | `82d777b1-5447-4c42-bba6-bb63c4736786` | origin XXX → HTTP 409 NDC-INT-UNC-Z9999 'NDC-INT-UNC-Z9999' [{"Name":"21","Value":"No displayable flights. - No displayable flights."}] (484 ms); business error returned as HTTP 409 NDC-INT-UNC-Z9999 (unclassified) and ErrorMessage equals ErrorCode (both 'NDC-INT-UNC-Z9999'); the readable text is only in Context. |
| [67445](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67445) | [Galileo][V2][Availability] – flightTime on each segment of a connecting journey equals the whole journey duration | `api/V2/FlightSearch/Availability` | **Verified Closed** | 200 | `7d32f66d-90a3-443e-9360-8dc38cb2df86` | CAI-JFK 2026-12-16: 7 connecting journeys; 0 carry the same flightTime on every segment. e.g. MS783 CAI-LHR 05:20→08:40 flightTime 320 / AA103 LHR-JFK 10:15→13:15 flightTime 480. |
| [67448](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67448) | [Galileo][V2][Hold] – Hold response returns pnr = null although the booking is created | `api/v2/FlightBooking/Hold` | **Verified Closed** | 200 | `9bd410dd-6755-47ea-840d-ef142ae894d1` | Hold → HTTP 200 (12818 ms): pnr "9QFLJB", gdsPNR "JJ7617", holdExpirationDate 2026-12-16T23:59:00+04:00. Cleanup: CancelAfterHold HTTP 200 (3297 ms) cancelled=true 'Cancelled finished Successfully'; Retrieve HTTP 409 NDC-INT-UNC-Z9999 'NDC-INT-UNC-Z9999' [{"Name":"200","Value":"This PNR has been cancelled"}] (47762 ms). Cleanup order (cancel before retrieve) means Retrieve confirmed the PNR 9QFLJB exists and is cancelled rather than echoing it; no held PNR is left. |
| [67451](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67451) | [Galileo][V2][FareConfirm] – Codeshare operating flight number overwritten with the marketing flight number at FareConfirm | `api/v2/FlightSearch/FareConfirm` | **Verified Closed** | 200 | `06ea449f-18b5-4d3c-8f07-092b698afb62` | AF6752: Availability operating VS3 → FareConfirm operating VS3 (FareConfirm HTTP 200 (3474 ms)). Scope as in round 1: FareConfirm compared; SeatMap not part of this chain. |
| [67452](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67452) | [Galileo][V2][Availability] – Offers returned by Availability cannot be priced at FareConfirm (NO VALID FARE / NO VALIDATING CARRIER) | `SelectAvailability → FareConfirm` | **Still Reproducing** | 409 | `c4ab871d-e981-4b86-bcbd-850d7edb71df` | LHR-JFK 2026-12-16 (1 ADT): Availability offered B62220 economy class Y with seatsAvailable 7; SelectAvailability HTTP 200; FareConfirm → HTTP 409 NDC-INT-UNC-Z9999 (ErrorMessage 'NDC-INT-UNC-Z9999') Context 'Booking Class/Preference not avail, check availability. - 000276 BOOKING CLASS/PREFERENCE NOT AVAIL CHECK AVAILABILITY' (446 ms). The other 8 economy offers priced (UA123 O, IB3545(op BA117) W, AF6752(op VS3) W, VS3 W, UA905 O, IB3561(op BA175) W, DL2 P, VS4007(op DL2) W). |
| [67453](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67453) | [Galileo][V2][Availability] – Error responses expose raw Galileo SOAP (OriginalSupplierRequest/Response incl. TargetBranch) | `api/V2/FlightSearch/Availability` | **Still Reproducing** | 409 | `eed6ced6-3830-4640-92e5-9fd1000f4525` | origin XXX → HTTP 409 NDC-INT-UNC-Z9999 'NDC-INT-UNC-Z9999' [{"Name":"21","Value":"No displayable flights. - No displayable flights."}] (834 ms); client-facing error contains raw Galileo SOAP (OriginalSupplierRequest/Response, TargetBranch). |
| [67454](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67454) | [Galileo][V2][SeatMap] – SeatMap labels Business and First cabins as ECONOMY in cabinLayoutsByDeck | `api/v2/SeatMap/Seat` | **Verified Closed** | 200 | `043e08ee-2e5b-4656-b7e5-5a061a0dcf1d` | MS673 C (Availability cabin BUSINESS) → SeatMap cabinLayoutsByDeck zones: BUSINESS[ACHK] (HTTP 200 (901 ms)). |
| [67457](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67457) | [Galileo][V2][Availability] – Departure dates beyond the GDS booking window return HTTP 409 'REQUESTED DATE OUTSIDE SYSTEM RANGE' | `api/V2/FlightSearch/Availability` | **Still Reproducing** | 409 | `79c93e76-5fe6-4243-9b70-05dca6188a63` | Departure 2027-11-29 (+365 days) → HTTP 409 NDC-INT-UNC-Z9999 'NDC-INT-UNC-Z9999' [{"Name":"-1","Value":"REQUESTED DATE OUTSIDE SYSTEM RANGE - REQUESTED DATE OUTSIDE SYSTEM RANGE"}] (494 ms); expected HTTP 400 with a clear booking-window message. |
| [67459](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67459) | [Galileo][V2][FareConfirm] – Cabin enumeration differs between Availability (FIRST/BUSINESS) and FareConfirm (FirstClass/Business) | `api/v2/FlightSearch/FareConfirm` | **Verified Closed** | 200 | `c3e15e7d-55ad-4b31-a7d8-a19ddca93f18` | EK11 F: Availability cabin FIRST → FareConfirm cabinCode=FIRST (HTTP 200 (2229 ms)). |
| [67460](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67460) | [Galileo][V2][Availability] – Lower-case airport codes are accepted but echoed un-normalised in originDestinations | `api/V2/FlightSearch/Availability` | **Verified Closed** | 200 | `e7394ec9-ec87-4eb7-874d-6feb1007456c` | origin 'cai' / destination 'jed' → HTTP 200 (2583 ms); originDestinations[0] = 'CAI-JED'; 0 lower-case code(s) in the response. Whole response scanned: every origin/destination field is upper case ("CAI", "JED"). |
| [67463](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67463) | [Galileo][V2][AddPassengerDetails] – AddPassengerDetails returns HTTP 500 for an invalid SelectedOfferId | `api/v2/Passenger/AddPassengerDetails` | **Verified Closed** | 400 | `365e802b-b760-4e3f-85fa-aa03df6e6d14` | AddPassengerDetails with SelectedOfferId 'abc' → HTTP 400 NDC-INT-TEC-A0001 'Invalid request. Please check the request parameters and try again.' [{"Name":"AsyncPredicateValidator","Value":"SelectedOfferId is invalid or expired."}] (327 ms). |
| [67467](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67467) | [Galileo][V2][Availability] – Re-using page-1 ids after page 2 was fetched returns 409 'A bad availability specification was found' | `api/V2/FlightSearch/Availability` | **Verified Closed** | 200 | `144e9ef1-7a5a-4d6b-9fb4-868aa92d83dd` | Page 1 → page 2 HTTP 200 (3112 ms); page-1 ids reused → HTTP 200 (1491 ms) pageNumber 2; reused again → HTTP 200 (1430 ms). |
| [67469](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67469) | [Galileo][V2][SelectAvailability] – SelectAvailability accepts unknown journeyRefId/segmentRefId and a bookingClassId from another journey | `api/V2/FlightSearch/SelectAvailability` | **Verified Closed** | 400 | `6a5eb851-2937-4d63-a0a3-8ad08286aaef` | unknown journeyRefId → HTTP 400 NDC-INT-TEC-A0001 'Invalid request. Please check the request parameters and try again.' [{"Value":"Booking class 'mUXRQHUqWDKAB/2ejAAAAA==~mUXRQHUqWDKAB/2ejAAAAA==~C&yAFdY9IAAAIO/zud2SQ0NTJiYzFlMC0wZmI1LTQxM2EtYWNjYi0xMDU0OWY4NzI0NTnAwAEAAJGRAIG4bV (281 ms); unknown segmentRefId → HTTP 400 NDC-INT-TEC-A0001 'Invalid request. Please check the request parameters and try again.' [{"Value":"Booking class 'mUXRQHUqWDKAB/2ejAAAAA==~mUXRQHUqWDKAB/2ejAAAAA==~C&yAFdY9IAAAIO/zud2SQ0NTJiYzFlMC0wZmI1LTQxM2EtYWNjYi0xMDU0OWY4NzI0NTnAwAEAAJGRAIG4bV (200 ms); bookingClassId from another journey → HTTP 400 NDC-INT-TEC-A0001 'Invalid request. Please check the request parameters and try again.' [{"Value":"Booking class 'mUXRQHUqWDKAD/2ejAAAAA==~mUXRQHUqWDKAD/2ejAAAAA==~J&yAFdY9IAAAIO/zud2SQ0NTJiYzFlMC0wZmI1LTQxM2EtYWNjYi0xMDU0OWY4NzI0NTnAwAEAAJGRAIG4bV (488 ms) |
| [67470](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67470) | [Galileo][V2][SelectAvailability] – SelectAvailability/FareConfirm accept ids that are more than 2 hours old | `api/V2/FlightSearch/SelectAvailability` | **Still Reproducing** | 200 | `684e8b77-c0fb-40ca-953e-48d3a22391ad` | Ids from local artifacts, created 2026-11-19T09:16:06.877Z on stg-ne-9 (~243 h old): SelectAvailability → HTTP 200 (208 ms); FareConfirm → HTTP 200 (3085 ms). Ids far older than 2 hours were accepted. |
| [68214](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/68214) | [Galileo][V2][Availability] – Next-page request accepts an availabilityId and a responseId from two different searches | `api/V2/FlightSearch/Availability (availabilityId + responseId)` | **Still Reproducing** | 200 | `84df58b0-4a94-4152-acf8-a8d1ada7aba9` | availabilityId A + responseId B → HTTP 200 (3401 ms); availabilityId B + responseId A → HTTP 200 (15421 ms). Mixed ids from two different searches accepted with HTTP 200 (expected 4xx). |
| [66458](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/66458) | [V2][Galileo][NextAvailability] – hasMoreResults Stays true on the Last Page: Page 7 of JED-CAI +30 Fails With "A bad availability specification was found" | `api/V2/FlightSearch/Availability` | **Verified Closed** | 200 | `2d8ab4ae-e400-496d-bab1-8874282d2c66` | JED-CAI 2026-12-22 (2 ADT + 1 INF): p1 200 16j more=true, p2 200 14j more=true, p3 200 8j more=true, p4 200 8j more=true, p5 200 8j more=true, p6 200 0j more=false — paging ends with hasMoreResults=false, every page HTTP 200. |

## Reopen review table (awaiting approval)

| Draft | ADO Bug | Title | Severity | Endpoint | How it was closed | Proposed action (alternative) |
|---|---|---|---|---|---|---|
| R-65880 | 65880 | [V2][Galileo][Availability] – OriginalSupplierRequest and OriginalSupplierResponse Exposed in Error Response with isDebug=false | unchanged (as recorded on the ADO work item) | `api/V2/FlightSearch/Availability` | Developer: "Not a Bug – OriginalSupplierRequest/Response on errors is expected"; moved Active → Closed (Fixed and verified) by the QC owner, 2026-11-19 10:46 UTC. | Comment + evidence, keep Closed (alt: Reopen) |
| R-66468 | 66468 | [V2][Galileo][Availability] – ErrorMessage Equals ErrorCode and Business Errors Returned as 409 NDC-INT-UNC-Z9999 | 3 - Medium (Priority 2) | `api/V2/FlightSearch/Availability` | Moved Active → Closed (Fixed and verified) by the QC owner during the round-1 retest (2026-11-19); retest comment + evidence only. | Comment + evidence, keep Closed (alt: Reopen) |
| R-67452 | 67452 | [Galileo][V2][Availability] – Offers returned by Availability cannot be priced at FareConfirm (NO VALID FARE / NO VALIDATING CARRIER) | 2 - High (Priority 1) | `SelectAvailability → FareConfirm` | Developer note: expected in staging – EGY credentials lack interline agreements; moved Active → Closed (Fixed and verified) by the QC owner, 2026-11-19 10:50 UTC. | Comment + evidence, keep Closed (alt: Reopen) |
| R-67453 | 67453 | [Galileo][V2][Availability] – Error responses expose raw Galileo SOAP (OriginalSupplierRequest/Response incl. TargetBranch) | 2 - High (Priority 1) | `api/V2/FlightSearch/Availability` | Resolved As Designed (kept Resolved in round 1, comment + evidence); Closed by 2026-11-22. | Comment + evidence, keep Closed (alt: Reopen) |
| R-67457 | 67457 | [Galileo][V2][Availability] – Departure dates beyond the GDS booking window return HTTP 409 'REQUESTED DATE OUTSIDE SYSTEM RANGE' | 3 - Medium (Priority 2) | `api/V2/FlightSearch/Availability` | Moved Active → Closed (Fixed and verified) by the QC owner during the round-1 retest (2026-11-19); retest comment + evidence only. | Comment + evidence, keep Closed (alt: Reopen) |
| R-67470 | 67470 | [Galileo][V2][SelectAvailability] – SelectAvailability/FareConfirm accept ids that are more than 2 hours old | 4 - Low (Priority 3) | `api/V2/FlightSearch/SelectAvailability` | Resolved As Designed (kept Resolved in round 1, comment + evidence); Closed by 2026-11-22. | Comment + evidence, keep Closed (alt: Reopen) |
| R-68214 | 68214 | [Galileo][V2][Availability] – Next-page request accepts an availabilityId and a responseId from two different searches | unchanged (as recorded on the ADO work item) | `api/V2/FlightSearch/Availability (availabilityId + responseId)` | Developer: "Not a bug – responseId is not required for the next-page request and is not used"; closed (Fixed and verified) by the QC owner, 2026-11-19 10:45 UTC. | Comment + evidence, keep Closed (alt: Reopen) |

## Reopen drafts

### R-65880 — reopen #65880
- **Title:** [V2][Galileo][Availability] – OriginalSupplierRequest and OriginalSupplierResponse Exposed in Error Response with isDebug=false
- **Severity:** unchanged (as recorded on the ADO work item)
- **Endpoint:** `api/V2/FlightSearch/Availability`
- **Flow (clean chain on https://ndc-integration-stg-ne.azurewebsites.net/):**
  1. Availability (origin XXX) → HTTP 409 · CorrelationId `91161c15-dfc6-4274-8230-92f06b6b5e84`
- **Expected:** With isDebug=false the error body carries no OriginalSupplierRequest / OriginalSupplierResponse.
- **Actual:** origin XXX → HTTP 409 NDC-INT-UNC-Z9999 'NDC-INT-UNC-Z9999' [{"Name":"21","Value":"No displayable flights. - No displayable flights."}] (408 ms); error body (isDebug=false) contains raw supplier payload (OriginalSupplierRequest/OriginalSupplierResponse).
- **How it was closed:** Developer: "Not a Bug – OriginalSupplierRequest/Response on errors is expected"; moved Active → Closed (Fixed and verified) by the QC owner, 2026-11-19 10:46 UTC.
- **Proposed attachments:** `01_Availability_Request.json`, `01_Availability_Response.json`, `RETEST_STILL_REPRODUCING_65880.png`
- **Proposed action:** Comment + evidence, keep Closed — it was closed after triage with the behaviour present (standing rule: As-Designed/accepted bugs that still reproduce are not reopened). **Alternative:** Reopen (Closed → Active) with the same comment + attachments. *Nothing sent — awaiting approval.*

### R-66468 — reopen #66468
- **Title:** [V2][Galileo][Availability] – ErrorMessage Equals ErrorCode and Business Errors Returned as 409 NDC-INT-UNC-Z9999
- **Severity:** 3 - Medium (Priority 2)
- **Endpoint:** `api/V2/FlightSearch/Availability`
- **Flow (clean chain on https://ndc-integration-stg-ne.azurewebsites.net/):**
  1. Availability (origin XXX) → HTTP 409 · CorrelationId `82d777b1-5447-4c42-bba6-bb63c4736786`
- **Expected:** Specific HTTP status per cause (400 invalid input, 404 not found / expired ids, 422 no fare, 504 supplier timeout) with a classified errorCode (NDC-INT-…) and a human-readable errorMessage.
- **Actual:** origin XXX → HTTP 409 NDC-INT-UNC-Z9999 'NDC-INT-UNC-Z9999' [{"Name":"21","Value":"No displayable flights. - No displayable flights."}] (484 ms); business error returned as HTTP 409 NDC-INT-UNC-Z9999 (unclassified) and ErrorMessage equals ErrorCode (both 'NDC-INT-UNC-Z9999'); the readable text is only in Context.
- **How it was closed:** Moved Active → Closed (Fixed and verified) by the QC owner during the round-1 retest (2026-11-19); retest comment + evidence only.
- **Proposed attachments:** `01_Availability_Request.json`, `01_Availability_Response.json`, `RETEST_STILL_REPRODUCING_66468.png`
- **Proposed action:** Comment + evidence, keep Closed — it was closed after triage with the behaviour present (standing rule: As-Designed/accepted bugs that still reproduce are not reopened). **Alternative:** Reopen (Closed → Active) with the same comment + attachments. *Nothing sent — awaiting approval.*

### R-67452 — reopen #67452
- **Title:** [Galileo][V2][Availability] – Offers returned by Availability cannot be priced at FareConfirm (NO VALID FARE / NO VALIDATING CARRIER)
- **Severity:** 2 - High (Priority 1)
- **Endpoint:** `SelectAvailability → FareConfirm`
- **Flow (clean chain on https://ndc-integration-stg-ne.azurewebsites.net/):**
  1. Availability → HTTP 200 · CorrelationId `9e535b9f-4749-4aa8-b506-50e4b43772e3`
  2. SelectAvailability (B62220 Y) → HTTP 200 · CorrelationId `64856784-0c63-4f77-8ade-591f7d11d264`
  3. FareConfirm (B62220 Y) → HTTP 409 · CorrelationId `c4ab871d-e981-4b86-bcbd-850d7edb71df`
- **Expected:** Availability returns only bookable/priceable inventory for the credentials used (or flags it), and FareConfirm errors are classified (e.g. 422 NDC-INT-FARE-NO_FARE).
- **Actual:** LHR-JFK 2026-12-16 (1 ADT): Availability offered B62220 economy class Y with seatsAvailable 7; SelectAvailability HTTP 200; FareConfirm → HTTP 409 NDC-INT-UNC-Z9999 (ErrorMessage 'NDC-INT-UNC-Z9999') Context 'Booking Class/Preference not avail, check availability. - 000276 BOOKING CLASS/PREFERENCE NOT AVAIL CHECK AVAILABILITY' (446 ms). The other 8 economy offers priced (UA123 O, IB3545(op BA117) W, AF6752(op VS3) W, VS3 W, UA905 O, IB3561(op BA175) W, DL2 P, VS4007(op DL2) W).
- **Note:** Chain taken from the pricing sweep: each offer was sent once; this is the single chain whose offer could not be priced.
- **How it was closed:** Developer note: expected in staging – EGY credentials lack interline agreements; moved Active → Closed (Fixed and verified) by the QC owner, 2026-11-19 10:50 UTC.
- **Proposed attachments:** `01_Availability_Request.json`, `01_Availability_Response.json`, `02_SelectAvailability_Request.json`, `02_SelectAvailability_Response.json`, `03_FareConfirm_Request.json`, `03_FareConfirm_Response.json`, `RETEST_STILL_REPRODUCING_67452.png`
- **Proposed action:** Comment + evidence, keep Closed — it was closed after triage with the behaviour present (standing rule: As-Designed/accepted bugs that still reproduce are not reopened). **Alternative:** Reopen (Closed → Active) with the same comment + attachments. *Nothing sent — awaiting approval.*

### R-67453 — reopen #67453
- **Title:** [Galileo][V2][Availability] – Error responses expose raw Galileo SOAP (OriginalSupplierRequest/Response incl. TargetBranch)
- **Severity:** 2 - High (Priority 1)
- **Endpoint:** `api/V2/FlightSearch/Availability`
- **Flow (clean chain on https://ndc-integration-stg-ne.azurewebsites.net/):**
  1. Availability (origin XXX) → HTTP 409 · CorrelationId `eed6ced6-3830-4640-92e5-9fd1000f4525`
- **Expected:** Client-facing errors contain only the classified errorCode, errorMessage and TransactionId; raw supplier payloads are logged server-side only (or returned exclusively when isDebug=true for authorised clients).
- **Actual:** origin XXX → HTTP 409 NDC-INT-UNC-Z9999 'NDC-INT-UNC-Z9999' [{"Name":"21","Value":"No displayable flights. - No displayable flights."}] (834 ms); client-facing error contains raw Galileo SOAP (OriginalSupplierRequest/Response, TargetBranch).
- **Note:** Also observed during the #67448 cleanup: Retrieve of the cancelled PNR returned HTTP 409 with OriginalSupplierRequest in the body (CorrelationId 83a5b319-7d7b-4100-80b3-5c734e6cddb8) — observation only, not attached.
- **How it was closed:** Resolved As Designed (kept Resolved in round 1, comment + evidence); Closed by 2026-11-22.
- **Proposed attachments:** `01_Availability_Request.json`, `01_Availability_Response.json`, `RETEST_STILL_REPRODUCING_67453.png`
- **Proposed action:** Comment + evidence, keep Closed — it was closed after triage with the behaviour present (standing rule: As-Designed/accepted bugs that still reproduce are not reopened). **Alternative:** Reopen (Closed → Active) with the same comment + attachments. *Nothing sent — awaiting approval.*

### R-67457 — reopen #67457
- **Title:** [Galileo][V2][Availability] – Departure dates beyond the GDS booking window return HTTP 409 'REQUESTED DATE OUTSIDE SYSTEM RANGE'
- **Severity:** 3 - Medium (Priority 2)
- **Endpoint:** `api/V2/FlightSearch/Availability`
- **Flow (clean chain on https://ndc-integration-stg-ne.azurewebsites.net/):**
  1. Availability (date +365 (2027-11-29)) → HTTP 409 · CorrelationId `79c93e76-5fe6-4243-9b70-05dca6188a63`
- **Expected:** HTTP 400 with a clear message such as 'Departure date must be within 331 days' (the Galileo window), validated before the supplier call.
- **Actual:** Departure 2027-11-29 (+365 days) → HTTP 409 NDC-INT-UNC-Z9999 'NDC-INT-UNC-Z9999' [{"Name":"-1","Value":"REQUESTED DATE OUTSIDE SYSTEM RANGE - REQUESTED DATE OUTSIDE SYSTEM RANGE"}] (494 ms); expected HTTP 400 with a clear booking-window message.
- **How it was closed:** Moved Active → Closed (Fixed and verified) by the QC owner during the round-1 retest (2026-11-19); retest comment + evidence only.
- **Proposed attachments:** `01_Availability_Request.json`, `01_Availability_Response.json`, `RETEST_STILL_REPRODUCING_67457.png`
- **Proposed action:** Comment + evidence, keep Closed — it was closed after triage with the behaviour present (standing rule: As-Designed/accepted bugs that still reproduce are not reopened). **Alternative:** Reopen (Closed → Active) with the same comment + attachments. *Nothing sent — awaiting approval.*

### R-67470 — reopen #67470
- **Title:** [Galileo][V2][SelectAvailability] – SelectAvailability/FareConfirm accept ids that are more than 2 hours old
- **Severity:** 4 - Low (Priority 3)
- **Endpoint:** `api/V2/FlightSearch/SelectAvailability`
- **Flow (clean chain on https://ndc-integration-stg-ne.azurewebsites.net/):**
  1. SelectAvailability (ids created 2026-11-19T09:16:06.877Z (stg-ne-9)) → HTTP 200 · CorrelationId `c1822b3c-33f6-4dd9-bb2e-5c7019c1d298`
  2. FareConfirm (offer selected 2026-11-19T09:16:06.877Z (stg-ne-9)) → HTTP 200 · CorrelationId `684e8b77-c0fb-40ca-953e-48d3a22391ad`
- **Expected:** Ids older than the documented TTL are rejected with a classified 4xx (e.g. 410 'Search expired – search again').
- **Actual:** Ids from local artifacts, created 2026-11-19T09:16:06.877Z on stg-ne-9 (~243 h old): SelectAvailability → HTTP 200 (208 ms); FareConfirm → HTTP 200 (3085 ms). Ids far older than 2 hours were accepted.
- **How it was closed:** Resolved As Designed (kept Resolved in round 1, comment + evidence); Closed by 2026-11-22.
- **Proposed attachments:** `01_SelectAvailability_Request.json`, `01_SelectAvailability_Response.json`, `02_FareConfirm_Request.json`, `02_FareConfirm_Response.json`, `RETEST_STILL_REPRODUCING_67470.png`
- **Proposed action:** Comment + evidence, keep Closed — it was closed after triage with the behaviour present (standing rule: As-Designed/accepted bugs that still reproduce are not reopened). **Alternative:** Reopen (Closed → Active) with the same comment + attachments. *Nothing sent — awaiting approval.*

### R-68214 — reopen #68214
- **Title:** [Galileo][V2][Availability] – Next-page request accepts an availabilityId and a responseId from two different searches
- **Severity:** unchanged (as recorded on the ADO work item)
- **Endpoint:** `api/V2/FlightSearch/Availability (availabilityId + responseId)`
- **Flow (clean chain on https://ndc-integration-stg-ne.azurewebsites.net/):**
  1. Availability (search A CAI-JED) → HTTP 200 · CorrelationId `3b51e069-5293-4ce2-a6fa-915e3a609208`
  2. Availability (search B CAI-DXB) → HTTP 200 · CorrelationId `51a205eb-a36b-497c-892e-0b452ab4d3b5`
  3. NextAvailability (availabilityId A + responseId B) → HTTP 200 · CorrelationId `84df58b0-4a94-4152-acf8-a8d1ada7aba9`
- **Expected:** HTTP 400 – availabilityId and responseId do not belong to the same search; no page is returned and no search is reported as finished.
- **Actual:** availabilityId A + responseId B → HTTP 200 (3401 ms); availabilityId B + responseId A → HTTP 200 (15421 ms). Mixed ids from two different searches accepted with HTTP 200 (expected 4xx).
- **Note:** Two Availability searches are required by the scenario (ids A and B).
- **How it was closed:** Developer: "Not a bug – responseId is not required for the next-page request and is not used"; closed (Fixed and verified) by the QC owner, 2026-11-19 10:45 UTC.
- **Proposed attachments:** `01_Availability_Request.json`, `01_Availability_Response.json`, `02_Availability_2_Request.json`, `02_Availability_2_Response.json`, `03_NextAvailability_Request.json`, `03_NextAvailability_Response.json`, `RETEST_STILL_REPRODUCING_68214.png`
- **Proposed action:** Comment + evidence, keep Closed — it was closed after triage with the behaviour present (standing rule: As-Designed/accepted bugs that still reproduce are not reopened). **Alternative:** Reopen (Closed → Active) with the same comment + attachments. *Nothing sent — awaiting approval.*

