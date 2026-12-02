# DRAFT — Availability Test Cases for parent 4674 (not created in ADO)

Generated 2026-12-02T10:53:47.839Z. **Nothing has been created or linked in Azure DevOps.**

## Conventions copied from the 683 existing Test Cases under 4674
- **existingTestCases:** 683
- **areaPath:** NDCIntegrations\Integration - 1 (435/683; all recent ones)
- **iterationPath:** NDCIntegrations\Sprint 33 (374/683; all recent ones)
- **priority:** 2 (531/683), 1 for core flows (135/683)
- **state:** Design
- **automationStatus:** Not Automated (683/683)
- **tags:** none (577/683)
- **titleStyle:** [Endpoint] Verify <behaviour>  |  [Endpoint] Negative - <condition> returns 400   (e.g. #75810 "[SeatMap] Verify row cells match the deck layout columns", #75813 "[SeatMap] Negative - GetSeatMap without responseId returns 400")
- **steps:** Microsoft.VSTS.TCM.Steps — ValidateStep rows: Action + Expected Result
- **links:** Parent = 4674 (683/683); supplier User Stories linked as Related (none of 64105/64106/64107/67726 has Test Case children today)

## Story scope
- **64105** — Galileo NDC Availability Flow Implementation
- **64106** — Amadeus Availability Flow Implementation
- **64107** — Sabre NDC Availability Flow Implementation
- **67726** — SabreAtpco Availability Flow Implementation

## Candidate Test Cases (61)

| Draft | Master scenario IDs | Proposed ADO Title | P | Assigned To | Parent | Related stories | Duplicate check |
|---|---|---|---|---|---|---|---|
| D-001 | MC-012, MC-013, MC-014, MC-015, MC-016, MC-017, MC-018, MC-019, AV-008 | [Availability] Verify One-Way search returns available journeys with flights and booking classes | 1 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-002 | MC-002, MC-020, MC-021, AV-010 | [Availability] Verify Round-Trip search returns outbound and return journeys | 1 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-003 | MC-024, MC-003 | [Availability] Verify Multi-City search returns journeys for each leg | 1 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-004 | MC-022, MC-023, MC-009 | [Availability] Verify Open-Jaw search returns journeys for both legs | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-005 | AV-002 | [Availability] Verify a busy route returns offers from multiple carriers | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-006 | PM-004, PM-002, PM-003, AV-004 | [Availability] Verify search with Adult, Child and Infant passengers | 1 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-007 | AV-058, PM-005, AV-077 | [Availability] Verify search with the maximum of 9 seated passengers | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-008 | AV-058, PM-010, AV-059 | [Availability] Negative - More than 9 seated passengers returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-009 | AV-060, PM-007 | [Availability] Negative - More infants than adults returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-010 | AV-061, PM-008, PM-009 | [Availability] Negative - Child-only or infant-only search returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-011 | PM-011, AV-033 | [Availability] Negative - Search with 0 adults returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-012 | AV-029, PM-012, AV-024 | [Availability] Negative - Missing or empty passengers returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-013 | AV-032 | [Availability] Negative - Unknown passenger type code returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-014 | AV-031 | [Availability] Negative - Negative passenger count returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | similar: #28456 [ADD PAX] Passenger Count Mismatch With Search (0.5) |
| D-015 | AV-025, AV-026 | [Availability] Negative - Missing origin or destination returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-016 | AV-027, AV-038 | [Availability] Negative - Missing or invalid departure date returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-017 | AV-037 | [Availability] Negative - Past departure date returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | similar: #24347 [FlightSearch] Verify departure date < arrival date (0.5) |
| D-018 | AV-036 | [Availability] Negative - Same origin and destination returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-019 | AV-034 | [Availability] Negative - Unknown airport code returns a clear error | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-020 | AV-049, AV-050 | [Availability] Negative - Airport code that is not 3 letters returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-021 | AV-035 | [Availability] Verify lower-case airport codes are accepted and shown in upper case | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-022 | MC-005 | [Availability] Negative - Return date before outbound date returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-023 | AV-048, MC-029, AV-052 | [Availability] Negative - Departure date beyond the booking window returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-024 | MC-025, MC-026 | [Availability] Negative - More than 2 search legs returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-025 | MC-004 | [Availability] Verify Round-Trip with return on the same day as departure | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-026 | AV-047 | [Availability] Verify search for today's date | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-027 | AV-054 | [Availability] Negative - Impossible calendar date returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-028 | AV-042 | [Availability] Verify a route the supplier does not serve returns no journeys or a clear error | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-029 | AV-021, AV-039 | [Availability] Negative - Missing or invalid supplier returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-030 | AV-022, AV-040 | [Availability] Negative - Missing or invalid credentialsSelector returns an error | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | similar: #26407 [Void] Verify error when bookingToken is missing or invalid (0.5) |
| D-031 | AV-023, AV-028 | [Availability] Negative - Missing or empty searchCriteria returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-032 | AV-010 | [Availability] Verify origin and destination in the response match the request | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-033 | AV-012, PT-012 | [Availability] Verify each flight lists booking classes grouped by cabin | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-034 | CN-004 | [Availability] Verify number of stops matches the flight segments of each journey | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-035 | CN-003 | [Availability] Verify connecting flights are in order with matching connection airports | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-036 | CN-002, PT-014 | [Availability] Verify flight time of each segment equals that flight's own duration | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-037 | CN-001 | [Availability] Verify overnight flights show arrival on the next day | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-038 | PT-015 | [Availability] Verify departure dates match the requested date | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-039 | CS-001 | [Availability] Verify codeshare flights show both marketing and operating carrier | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-040 | SR-015, SR-001 | [Availability] Verify booking classes offered have enough seats for all passengers | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-041 | PG-001, PG-002 | [Availability] Verify next page of results can be requested | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-042 | PG-005 | [Availability] Verify next page does not repeat journeys from earlier pages | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-043 | PG-026, PG-020 | [Availability] Verify paging ends on the last page | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-044 | PG-010, PG-011 | [Availability] Negative - Next page without availabilityId or responseId returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-045 | PG-006 | [Availability] Verify next page of a Round-Trip keeps both legs | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-046 | SF-001 | [SelectAvailability] Verify selecting a One-Way flight returns an offer | 1 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-047 | SF-002 | [SelectAvailability] Verify selecting a Round-Trip returns an offer | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-048 | SF-003, MC-024 | [SelectAvailability] Verify selecting a Multi-City (2 legs) returns an offer | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-049 | SF-005 | [SelectAvailability] Verify selecting a connecting flight returns an offer | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-050 | SF-011, SF-014 | [SelectAvailability] Negative - Missing or empty bookingClassIds returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-051 | SF-019, SF-017, SF-018 | [SelectAvailability] Negative - Unknown journey, segment or booking class returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-052 | SF-022 | [SelectAvailability] Negative - Round-Trip selection with only the outbound flight returns 400 | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-053 | SF-030, SF-041 | [FareConfirm] Verify FareConfirm prices the One-Way flight selected from Availability | 1 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-054 | SF-031, SF-042 | [FareConfirm] Verify FareConfirm prices a Round-Trip selected from Availability | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-055 | SF-032, PT-008 | [FareConfirm] Verify passenger fare breakdown matches the passengers searched | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-056 | PT-007 | [FareConfirm] Verify base fare plus taxes equals the total price | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-057 | PT-010 | [FareConfirm] Verify all prices in an offer use one currency | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | similar: #60182 [Quote] All amounts use one currency (0.57) |
| D-058 | PT-011, SF-046, PT-012 | [FareConfirm] Verify booking class and cabin match the selection from Availability | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-059 | PT-013, CS-002 | [FareConfirm] Verify flight details are unchanged from Availability | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-060 | SR-013, PS-016 | [SeatMap] Verify seat map cabin matches the booked cabin | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |
| D-061 | PS-019, PM-013 | [SeatMap] Verify infant passenger gets no seat | 2 | Mostafa Madkour | 4674 | 64105, 64106, 64107, 67726 | none |

## Steps per draft

### D-001 — [Availability] Verify One-Way search returns available journeys with flights and booking classes

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with supplier, credentialsSelector, one searchCriteria leg (valid origin, destination and a future date) and 1 ADT. | HTTP 200 with availabilityId, responseId and one originDestinations entry that matches the requested origin and destination. |
| 2 | Review the returned journeys and flight segments. | Each journey shows its flight segments with carrier, flight number, departure and arrival date/time and number of stops. |
| 3 | Review the booking classes of each segment. | Each segment lists booking classes with a booking code and seatsAvailable (0-9). |

Master IDs: Galileo: GAL-MST-MC-012, GAL-MST-MC-013, GAL-MST-MC-014, GAL-MST-MC-015, GAL-MST-MC-016, GAL-MST-MC-017, GAL-MST-MC-018, GAL-MST-MC-019, GAL-MST-AV-008 · Amadeus: AMA-MST-MC-012, AMA-MST-MC-013, AMA-MST-MC-014, AMA-MST-MC-015, AMA-MST-MC-016, AMA-MST-MC-017, AMA-MST-MC-018, AMA-MST-MC-019, AMA-MST-AV-008 · SabreNDC: SAB-MST-MC-012, SAB-MST-MC-013, SAB-MST-MC-014, SAB-MST-MC-015, SAB-MST-MC-016, SAB-MST-MC-017, SAB-MST-MC-018, SAB-MST-MC-019, SAB-MST-AV-008 · SabreAtpco: ATP-MST-MC-012, ATP-MST-MC-013, ATP-MST-MC-014, ATP-MST-MC-015, ATP-MST-MC-016, ATP-MST-MC-017, ATP-MST-MC-018, ATP-MST-MC-019, ATP-MST-AV-008

### D-002 — [Availability] Verify Round-Trip search returns outbound and return journeys

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with two searchCriteria legs (A→B on date 1, B→A on a later date 2) and 1 ADT. | HTTP 200. |
| 2 | Review originDestinations. | Two entries in request order: outbound A→B and return B→A, each with its own list of journeys. |

Master IDs: Galileo: GAL-MST-MC-002, GAL-MST-MC-020, GAL-MST-MC-021, GAL-MST-AV-010 · Amadeus: AMA-MST-MC-002, AMA-MST-MC-020, AMA-MST-MC-021, AMA-MST-AV-010 · SabreNDC: SAB-MST-MC-002, SAB-MST-MC-020, SAB-MST-MC-021, SAB-MST-AV-010 · SabreAtpco: ATP-MST-MC-002, ATP-MST-MC-020, ATP-MST-MC-021, ATP-MST-AV-010

### D-003 — [Availability] Verify Multi-City search returns journeys for each leg

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with two searchCriteria legs on different routes (e.g. CAI→DXB, then DXB→JED on a later date) and 1 ADT. | HTTP 200. |
| 2 | Review originDestinations. | One entry per leg, in the requested order, each with its own journeys. |

Master IDs: Galileo: GAL-MST-MC-003, GAL-MST-MC-024 · Amadeus: AMA-MST-MC-003, AMA-MST-MC-024 · SabreNDC: SAB-MST-MC-003, SAB-MST-MC-024 · SabreAtpco: ATP-MST-MC-003, ATP-MST-MC-024

### D-004 — [Availability] Verify Open-Jaw search returns journeys for both legs

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with an open-jaw pair (e.g. CAI→DXB, then AUH→CAI on a later date) and 1 ADT. | HTTP 200. |
| 2 | Review originDestinations. | Two entries matching the two requested legs, each with its own journeys. |

Master IDs: Galileo: GAL-MST-MC-009, GAL-MST-MC-022, GAL-MST-MC-023 · Amadeus: AMA-MST-MC-009, AMA-MST-MC-022, AMA-MST-MC-023 · SabreNDC: SAB-MST-MC-009, SAB-MST-MC-022, SAB-MST-MC-023 · SabreAtpco: ATP-MST-MC-009, ATP-MST-MC-022, ATP-MST-MC-023

### D-005 — [Availability] Verify a busy route returns offers from multiple carriers

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability for a multi-carrier route (e.g. DXB→LHR) with 1 ADT. | HTTP 200. |
| 2 | Review the marketing carriers of the returned flights. | Flights from more than one carrier are listed; no offer is missing or duplicated. |

Master IDs: Galileo: GAL-MST-AV-002 · Amadeus: AMA-MST-AV-002 · SabreNDC: SAB-MST-AV-002 · SabreAtpco: ATP-MST-AV-002

### D-006 — [Availability] Verify search with Adult, Child and Infant passengers

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with one leg and passengers 2 ADT, 2 CHD and 1 INF. | HTTP 200 with journeys returned. |
| 2 | Review the booking classes offered. | Only booking classes with enough seats for the seated passengers (ADT + CHD) are offered; the infant does not need a seat. |

Master IDs: Galileo: GAL-MST-AV-004 · Amadeus: AMA-MST-PM-002, AMA-MST-PM-003, AMA-MST-PM-004, AMA-MST-AV-004 · SabreNDC: SAB-MST-PM-002, SAB-MST-PM-003, SAB-MST-PM-004, SAB-MST-AV-004 · SabreAtpco: ATP-MST-PM-002, ATP-MST-PM-003, ATP-MST-PM-004, ATP-MST-AV-004

### D-007 — [Availability] Verify search with the maximum of 9 seated passengers

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with 9 ADT. | HTTP 200 with journeys returned. |
| 2 | Send POST api/V2/FlightSearch/Availability with 4 ADT, 3 CHD and 2 INF (7 seated + 2 infants). | HTTP 200 with journeys returned. |

Master IDs: Galileo: GAL-MST-AV-058, GAL-MST-AV-077 · Amadeus: AMA-MST-PM-005, AMA-MST-AV-058, AMA-MST-AV-077 · SabreNDC: SAB-MST-PM-005, SAB-MST-AV-058 · SabreAtpco: ATP-MST-PM-005, ATP-MST-AV-058, ATP-MST-AV-077

### D-008 — [Availability] Negative - More than 9 seated passengers returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with 10 ADT. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. The message states the limit (observed: "Passenger count must be between 1 and 9"). |
| 2 | Send POST api/V2/FlightSearch/Availability with 6 ADT and 4 CHD. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |

Master IDs: Galileo: GAL-MST-AV-058, GAL-MST-AV-059 · Amadeus: AMA-MST-PM-010, AMA-MST-AV-058, AMA-MST-AV-059 · SabreNDC: SAB-MST-PM-010, SAB-MST-AV-058, SAB-MST-AV-059 · SabreAtpco: ATP-MST-PM-010, ATP-MST-AV-058, ATP-MST-AV-059

### D-009 — [Availability] Negative - More infants than adults returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with 1 ADT and 2 INF. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. The message names the passenger rule (each infant needs an adult). |

Master IDs: Galileo: GAL-MST-AV-060 · Amadeus: AMA-MST-PM-007, AMA-MST-AV-060 · SabreNDC: SAB-MST-PM-007, SAB-MST-AV-060 · SabreAtpco: ATP-MST-PM-007, ATP-MST-AV-060

### D-010 — [Availability] Negative - Child-only or infant-only search returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with 1 CHD and no adult. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |
| 2 | Send POST api/V2/FlightSearch/Availability with 1 INF and no adult. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |

Master IDs: Galileo: GAL-MST-AV-061 · Amadeus: AMA-MST-PM-008, AMA-MST-PM-009, AMA-MST-AV-061 · SabreNDC: SAB-MST-PM-008, SAB-MST-PM-009, SAB-MST-AV-061 · SabreAtpco: ATP-MST-PM-008, ATP-MST-PM-009, ATP-MST-AV-061

### D-011 — [Availability] Negative - Search with 0 adults returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with passengers ADT count 0. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |

Master IDs: Galileo: GAL-MST-AV-033 · Amadeus: AMA-MST-PM-011, AMA-MST-AV-033 · SabreNDC: SAB-MST-PM-011, SAB-MST-AV-033 · SabreAtpco: ATP-MST-PM-011, ATP-MST-AV-033

### D-012 — [Availability] Negative - Missing or empty passengers returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability without the passengers field. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |
| 2 | Send POST api/V2/FlightSearch/Availability with passengers as an empty list []. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |

Master IDs: Galileo: GAL-MST-AV-024, GAL-MST-AV-029 · Amadeus: AMA-MST-PM-012, AMA-MST-AV-024, AMA-MST-AV-029 · SabreNDC: SAB-MST-PM-012, SAB-MST-AV-024, SAB-MST-AV-029 · SabreAtpco: ATP-MST-PM-012, ATP-MST-AV-024, ATP-MST-AV-029

### D-013 — [Availability] Negative - Unknown passenger type code returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with passengerTypeCode "XYZ". | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |

Master IDs: Galileo: GAL-MST-AV-032 · Amadeus: AMA-MST-AV-032 · SabreNDC: SAB-MST-AV-032 · SabreAtpco: ATP-MST-AV-032

### D-014 — [Availability] Negative - Negative passenger count returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with passengers ADT count -1. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |

Master IDs: Galileo: GAL-MST-AV-031 · Amadeus: AMA-MST-AV-031 · SabreNDC: SAB-MST-AV-031 · SabreAtpco: ATP-MST-AV-031

### D-015 — [Availability] Negative - Missing origin or destination returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with searchCriteria[0].origin removed. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |
| 2 | Send POST api/V2/FlightSearch/Availability with searchCriteria[0].destination removed. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |

Master IDs: Galileo: GAL-MST-AV-025, GAL-MST-AV-026 · Amadeus: AMA-MST-AV-025, AMA-MST-AV-026 · SabreNDC: SAB-MST-AV-025, SAB-MST-AV-026 · SabreAtpco: ATP-MST-AV-025, ATP-MST-AV-026

### D-016 — [Availability] Negative - Missing or invalid departure date returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with searchCriteria[0].date removed. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |
| 2 | Send POST api/V2/FlightSearch/Availability with date "tomorrow" (not a date). | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |

Master IDs: Galileo: GAL-MST-AV-027, GAL-MST-AV-038 · Amadeus: AMA-MST-AV-027, AMA-MST-AV-038 · SabreNDC: SAB-MST-AV-027, SAB-MST-AV-038 · SabreAtpco: ATP-MST-AV-027, ATP-MST-AV-038

### D-017 — [Availability] Negative - Past departure date returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with yesterday's date. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |

Master IDs: Galileo: GAL-MST-AV-037 · Amadeus: AMA-MST-AV-037 · SabreNDC: SAB-MST-AV-037 · SabreAtpco: ATP-MST-AV-037

### D-018 — [Availability] Negative - Same origin and destination returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with origin and destination both "CAI". | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |

Master IDs: Galileo: GAL-MST-AV-036 · Amadeus: AMA-MST-AV-036 · SabreNDC: SAB-MST-AV-036 · SabreAtpco: ATP-MST-AV-036

### D-019 — [Availability] Negative - Unknown airport code returns a clear error

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with origin "XXX". | A clear 4xx error (or HTTP 200 with no journeys). No HTTP 5xx and no raw supplier request/response in the body. |

Master IDs: Galileo: GAL-MST-AV-034 · Amadeus: AMA-MST-AV-034 · SabreNDC: SAB-MST-AV-034 · SabreAtpco: ATP-MST-AV-034

### D-020 — [Availability] Negative - Airport code that is not 3 letters returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with origin "CA" (2 letters). | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |
| 2 | Send POST api/V2/FlightSearch/Availability with origin "CAIR" (4 letters). | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |

Master IDs: Galileo: GAL-MST-AV-049, GAL-MST-AV-050 · Amadeus: AMA-MST-AV-049, AMA-MST-AV-050 · SabreNDC: SAB-MST-AV-049, SAB-MST-AV-050 · SabreAtpco: ATP-MST-AV-049, ATP-MST-AV-050

### D-021 — [Availability] Verify lower-case airport codes are accepted and shown in upper case

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with origin "cai" and destination "jed". | HTTP 200 with the same journeys as for "CAI"/"JED" (or a clear HTTP 400). |
| 2 | Review the origin/destination values in the response. | All airport codes are shown in upper case (CAI, JED). |

Master IDs: Galileo: GAL-MST-AV-035 · Amadeus: AMA-MST-AV-035 · SabreNDC: SAB-MST-AV-035 · SabreAtpco: ATP-MST-AV-035

### D-022 — [Availability] Negative - Return date before outbound date returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with a round trip whose return date is earlier than the outbound date. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |

Master IDs: Galileo: GAL-MST-MC-005 · Amadeus: AMA-MST-MC-005 · SabreNDC: SAB-MST-MC-005 · SabreAtpco: ATP-MST-MC-005

### D-023 — [Availability] Negative - Departure date beyond the booking window returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with a departure date 365 days ahead. | HTTP 400 with a clear message stating the bookable date window. Not HTTP 409 with an unclassified supplier error. |

Master IDs: Galileo: GAL-MST-MC-029, GAL-MST-AV-048, GAL-MST-AV-052 · Amadeus: AMA-MST-MC-029, AMA-MST-AV-048, AMA-MST-AV-052 · SabreNDC: SAB-MST-MC-029, SAB-MST-AV-048, SAB-MST-AV-052 · SabreAtpco: ATP-MST-MC-029, ATP-MST-AV-048, ATP-MST-AV-052

### D-024 — [Availability] Negative - More than 2 search legs returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with 4 searchCriteria legs (e.g. CAI→LHR, LHR→JFK, JFK→CDG, CDG→CAI). | HTTP 400 with a clear message stating the leg limit (observed: "SearchCriteria must contain 1 or 2 entries."). No HTTP 200 or 5xx. |

Master IDs: Galileo: GAL-MST-MC-025, GAL-MST-MC-026 · Amadeus: AMA-MST-MC-025, AMA-MST-MC-026 · SabreNDC: SAB-MST-MC-025, SAB-MST-MC-026 · SabreAtpco: ATP-MST-MC-025, ATP-MST-MC-026

### D-025 — [Availability] Verify Round-Trip with return on the same day as departure

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with a round trip whose outbound and return legs are on the same date (e.g. CAI→JED and JED→CAI) and 1 ADT. | HTTP 200 with two originDestinations entries, each with journeys (or a clear HTTP 400). No HTTP 5xx. |

Master IDs: Galileo: GAL-MST-MC-004 · Amadeus: AMA-MST-MC-004 · SabreNDC: SAB-MST-MC-004 · SabreAtpco: ATP-MST-MC-004

### D-026 — [Availability] Verify search for today's date

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with today's date and 1 ADT. | HTTP 200 with the remaining departures of today (or no journeys) — no HTTP 5xx. |

Master IDs: Galileo: GAL-MST-AV-047 · Amadeus: AMA-MST-AV-047 · SabreNDC: SAB-MST-AV-047 · SabreAtpco: ATP-MST-AV-047

### D-027 — [Availability] Negative - Impossible calendar date returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with date 2026-02-30. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |
| 2 | Send POST api/V2/FlightSearch/Availability with date 2026-13-01. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |

Master IDs: Galileo: GAL-MST-AV-054 · Amadeus: AMA-MST-AV-054 · SabreNDC: SAB-MST-AV-054 · SabreAtpco: ATP-MST-AV-054

### D-028 — [Availability] Verify a route the supplier does not serve returns no journeys or a clear error

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with valid airport codes for a route the supplier does not serve (e.g. LXR→ABS) and 1 ADT. | HTTP 200 with no journeys, or a clear 4xx message. Not HTTP 5xx and not an unclassified supplier error. |

Master IDs: Galileo: GAL-MST-AV-042 · Amadeus: AMA-MST-AV-042 · SabreNDC: SAB-MST-AV-042 · SabreAtpco: ATP-MST-AV-042

### D-029 — [Availability] Negative - Missing or invalid supplier returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability without the supplier field. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |
| 2 | Send POST api/V2/FlightSearch/Availability with supplier "Galilio" (misspelt). | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |

Master IDs: Galileo: GAL-MST-AV-021, GAL-MST-AV-039 · Amadeus: AMA-MST-AV-021, AMA-MST-AV-039 · SabreNDC: SAB-MST-AV-021, SAB-MST-AV-039 · SabreAtpco: ATP-MST-AV-021, ATP-MST-AV-039

### D-030 — [Availability] Negative - Missing or invalid credentialsSelector returns an error

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability without credentialsSelector. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |
| 2 | Send POST api/V2/FlightSearch/Availability with credentialsSelector "ZZZ". | A clear 4xx error (e.g. "credentials for the selected supplier do not exist or are not active"). No HTTP 200 or 5xx. |

Master IDs: Galileo: GAL-MST-AV-022, GAL-MST-AV-040 · Amadeus: AMA-MST-AV-022, AMA-MST-AV-040 · SabreNDC: SAB-MST-AV-022, SAB-MST-AV-040 · SabreAtpco: ATP-MST-AV-022, ATP-MST-AV-040

### D-031 — [Availability] Negative - Missing or empty searchCriteria returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability without searchCriteria. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |
| 2 | Send POST api/V2/FlightSearch/Availability with searchCriteria as an empty list []. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |

Master IDs: Galileo: GAL-MST-AV-023, GAL-MST-AV-028 · Amadeus: AMA-MST-AV-023, AMA-MST-AV-028 · SabreNDC: SAB-MST-AV-023, SAB-MST-AV-028 · SabreAtpco: ATP-MST-AV-023, ATP-MST-AV-028

### D-032 — [Availability] Verify origin and destination in the response match the request

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with a one-way and then a round-trip request. | HTTP 200 for both. |
| 2 | Compare each originDestinations origin/destination with the requested legs. | Identical values in the same order. |

Master IDs: Galileo: GAL-MST-AV-010 · Amadeus: AMA-MST-AV-010 · SabreNDC: SAB-MST-AV-010 · SabreAtpco: ATP-MST-AV-010

### D-033 — [Availability] Verify each flight lists booking classes grouped by cabin

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with supplier, credentialsSelector, one searchCriteria leg (valid origin, destination and a future date) and 1 ADT. | HTTP 200. |
| 2 | Review the cabins of each flight segment. | Each segment shows cabins (e.g. ECONOMY, BUSINESS, FIRST), and each cabin lists booking classes with a booking code and seatsAvailable. |

Master IDs: Galileo: GAL-MST-PT-012, GAL-MST-AV-012 · Amadeus: AMA-MST-PT-012, AMA-MST-AV-012 · SabreNDC: SAB-MST-PT-012, SAB-MST-AV-012 · SabreAtpco: ATP-MST-PT-012, ATP-MST-AV-012

### D-034 — [Availability] Verify number of stops matches the flight segments of each journey

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability for a route with connecting flights (e.g. CAI→JFK) and 1 ADT. | HTTP 200. |
| 2 | For each journey compare numberOfStops with its number of segments. | numberOfStops = number of segments - 1; the journey starts at the first segment origin and ends at the last segment destination. |

Master IDs: Galileo: GAL-MST-CN-004 · Amadeus: AMA-MST-CN-004 · SabreNDC: SAB-MST-CN-004 · SabreAtpco: ATP-MST-CN-004

### D-035 — [Availability] Verify connecting flights are in order with matching connection airports

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability for a route with connecting flights and 1 ADT. | HTTP 200. |
| 2 | For each connecting journey review its segments in order. | Each segment arrives at the airport the next one departs from, and each connection time is greater than zero. |

Master IDs: Galileo: GAL-MST-CN-003 · Amadeus: AMA-MST-CN-003 · SabreNDC: SAB-MST-CN-003 · SabreAtpco: ATP-MST-CN-003

### D-036 — [Availability] Verify flight time of each segment equals that flight's own duration

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability for a route with connecting flights (e.g. CAI→JFK) and 1 ADT. | HTTP 200. |
| 2 | For each segment compare flightTime with its departure and arrival times (adjusted for time zones). | flightTime is the duration of that flight only, not the whole journey; no negative durations. |

Master IDs: Galileo: GAL-MST-CN-002, GAL-MST-PT-014 · Amadeus: AMA-MST-CN-002, AMA-MST-PT-014 · SabreNDC: SAB-MST-CN-002, SAB-MST-PT-014 · SabreAtpco: ATP-MST-CN-002, ATP-MST-PT-014

### D-037 — [Availability] Verify overnight flights show arrival on the next day

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability for a route with overnight flights (e.g. CAI→DXB evening departures) and 1 ADT. | HTTP 200. |
| 2 | Review departure and arrival date/time of flights that land after midnight. | The arrival shows the next calendar day with the correct local time (e.g. EK924 CAI 2026-12-12 19:25 → DXB 2026-12-13 00:40). |

Master IDs: Galileo: GAL-MST-CN-001 · Amadeus: AMA-MST-CN-001 · SabreNDC: SAB-MST-CN-001 · SabreAtpco: ATP-MST-CN-001

### D-038 — [Availability] Verify departure dates match the requested date

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with supplier, credentialsSelector, one searchCriteria leg (valid origin, destination and a future date) and 1 ADT. | HTTP 200. |
| 2 | Compare the first departure date of each journey with the requested date. | All journeys depart on the requested calendar day; none are in the past. |

Master IDs: Galileo: GAL-MST-PT-015 · Amadeus: AMA-MST-PT-015 · SabreNDC: SAB-MST-PT-015 · SabreAtpco: ATP-MST-PT-015

### D-039 — [Availability] Verify codeshare flights show both marketing and operating carrier

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability for a route with codeshare flights (e.g. LHR→JFK) and 1 ADT. | HTTP 200. |
| 2 | Review segments where the marketing carrier differs from the operating carrier. | Both marketing and operating carrier codes and flight numbers are shown. |

Master IDs: Galileo: GAL-MST-CS-001 · Amadeus: AMA-MST-CS-001 · SabreNDC: SAB-MST-CS-001 · SabreAtpco: ATP-MST-CS-001

### D-040 — [Availability] Verify booking classes offered have enough seats for all passengers

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability for the same route with 1 ADT, then 5 ADT, then 9 ADT. | HTTP 200 for each search. |
| 2 | Compare seatsAvailable of the booking classes across the three searches. | Classes with fewer seats than the party size are not offered; the same class shows the same seat count in each search. |

Master IDs: Galileo: GAL-MST-SR-001, GAL-MST-SR-015 · Amadeus: AMA-MST-SR-001, AMA-MST-SR-015 · SabreNDC: SAB-MST-SR-001, SAB-MST-SR-015 · SabreAtpco: ATP-MST-SR-001, ATP-MST-SR-015

### D-041 — [Availability] Verify next page of results can be requested

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability with supplier, credentialsSelector, one searchCriteria leg (valid origin, destination and a future date) and 1 ADT on a busy route. | HTTP 200 with hasMoreResults = true. |
| 2 | Send POST api/V2/FlightSearch/Availability with supplier, credentialsSelector and the availabilityId and responseId of page 1. | HTTP 200 with page 2 of results (pageNumber 2) and new ids for the next call. |

Master IDs: Galileo: GAL-MST-PG-001, GAL-MST-PG-002 · Amadeus: AMA-MST-PG-001, AMA-MST-PG-002 · SabreNDC: SAB-MST-PG-001, SAB-MST-PG-002 · SabreAtpco: ATP-MST-PG-001, ATP-MST-PG-002

### D-042 — [Availability] Verify next page does not repeat journeys from earlier pages

| # | Action | Expected Result |
|---|---|---|
| 1 | Request page 1 and page 2 of a search. | HTTP 200 for both. |
| 2 | Compare the journeys of both pages. | No journey appears on both pages. |

Master IDs: Galileo: GAL-MST-PG-005 · Amadeus: AMA-MST-PG-005 · SabreNDC: SAB-MST-PG-005 · SabreAtpco: ATP-MST-PG-005

### D-043 — [Availability] Verify paging ends on the last page

| # | Action | Expected Result |
|---|---|---|
| 1 | Request page 1, then keep requesting the next page with the latest ids while hasMoreResults is true. | Every page returns HTTP 200 and pageNumber increases by one. |
| 2 | Review the last page. | The last page has hasMoreResults = false. A further request does not fail with an HTTP 5xx or a supplier error. |

Master IDs: Galileo: GAL-MST-PG-020, GAL-MST-PG-026 · Amadeus: AMA-MST-PG-020, AMA-MST-PG-026 · SabreNDC: SAB-MST-PG-020, SAB-MST-PG-026 · SabreAtpco: ATP-MST-PG-020, ATP-MST-PG-026

### D-044 — [Availability] Negative - Next page without availabilityId or responseId returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send POST api/V2/FlightSearch/Availability (next page) with responseId but without availabilityId. | HTTP 400 with a clear message (observed: "Send searchCriteria for a new search or availabilityId for the next page."). |
| 2 | Send POST api/V2/FlightSearch/Availability (next page) with availabilityId but without responseId. | HTTP 400 with a clear message (observed: "ResponseId is required with availabilityId."). |

Master IDs: Galileo: GAL-MST-PG-010, GAL-MST-PG-011 · Amadeus: AMA-MST-PG-010, AMA-MST-PG-011 · SabreNDC: SAB-MST-PG-010, SAB-MST-PG-011 · SabreAtpco: ATP-MST-PG-010, ATP-MST-PG-011

### D-045 — [Availability] Verify next page of a Round-Trip keeps both legs

| # | Action | Expected Result |
|---|---|---|
| 1 | Request page 1 of a round-trip search, then page 2. | HTTP 200 for both. |
| 2 | Compare originDestinations on page 2 with page 1. | Same two legs in the same order (e.g. CAI→JED then JED→CAI). |

Master IDs: Galileo: GAL-MST-PG-006 · Amadeus: AMA-MST-PG-006 · SabreNDC: SAB-MST-PG-006 · SabreAtpco: ATP-MST-PG-006

### D-046 — [SelectAvailability] Verify selecting a One-Way flight returns an offer

| # | Action | Expected Result |
|---|---|---|
| 1 | Run a One-Way Availability search and choose a journey and a booking class with seats. | Journey and booking class are available. |
| 2 | Send POST api/V2/FlightSearch/SelectAvailability with availabilityId, responseId and bookingClassIds of the chosen journey. | HTTP 200 with a responseId and an offerId. |

Master IDs: Galileo: GAL-MST-SF-001 · Amadeus: AMA-MST-SF-001 · SabreNDC: SAB-MST-SF-001 · SabreAtpco: ATP-MST-SF-001

### D-047 — [SelectAvailability] Verify selecting a Round-Trip returns an offer

| # | Action | Expected Result |
|---|---|---|
| 1 | Run a Round-Trip Availability search and choose one journey per leg. | Journeys available for both legs. |
| 2 | Send SelectAvailability with both journeys in bookingClassIds. | HTTP 200 with a responseId and an offerId. |

Master IDs: Galileo: GAL-MST-SF-002 · Amadeus: AMA-MST-SF-002 · SabreNDC: SAB-MST-SF-002 · SabreAtpco: ATP-MST-SF-002

### D-048 — [SelectAvailability] Verify selecting a Multi-City (2 legs) returns an offer

| # | Action | Expected Result |
|---|---|---|
| 1 | Run a 2-leg Multi-City Availability search (e.g. CAI→DXB, then DXB→JED) and choose one journey per leg. | Journeys available for both legs. |
| 2 | Send SelectAvailability with both journeys in bookingClassIds. | HTTP 200 with a responseId and an offerId. |

Master IDs: Galileo: GAL-MST-MC-024, GAL-MST-SF-003 · Amadeus: AMA-MST-MC-024, AMA-MST-SF-003 · SabreNDC: SAB-MST-MC-024, SAB-MST-SF-003 · SabreAtpco: ATP-MST-MC-024, ATP-MST-SF-003

### D-049 — [SelectAvailability] Verify selecting a connecting flight returns an offer

| # | Action | Expected Result |
|---|---|---|
| 1 | Run an Availability search and choose a journey with 2 or more segments. | Connecting journey available. |
| 2 | Send SelectAvailability with a booking class for every segment of that journey. | HTTP 200 with a responseId and an offerId. |

Master IDs: Galileo: GAL-MST-SF-005 · Amadeus: AMA-MST-SF-005 · SabreNDC: SAB-MST-SF-005 · SabreAtpco: ATP-MST-SF-005

### D-050 — [SelectAvailability] Negative - Missing or empty bookingClassIds returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send SelectAvailability without bookingClassIds. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |
| 2 | Send SelectAvailability with bookingClassIds as an empty object {}. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |

Master IDs: Galileo: GAL-MST-SF-011, GAL-MST-SF-014 · Amadeus: AMA-MST-SF-011, AMA-MST-SF-014 · SabreNDC: SAB-MST-SF-011, SAB-MST-SF-014 · SabreAtpco: ATP-MST-SF-011, ATP-MST-SF-014

### D-051 — [SelectAvailability] Negative - Unknown journey, segment or booking class returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Send SelectAvailability with an unknown journeyRefId. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |
| 2 | Send SelectAvailability with an unknown segmentRefId. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |
| 3 | Send SelectAvailability with an unknown bookingClassId. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |

Master IDs: Galileo: GAL-MST-SF-017, GAL-MST-SF-018, GAL-MST-SF-019 · Amadeus: AMA-MST-SF-017, AMA-MST-SF-018, AMA-MST-SF-019 · SabreNDC: SAB-MST-SF-017, SAB-MST-SF-018, SAB-MST-SF-019 · SabreAtpco: ATP-MST-SF-017, ATP-MST-SF-018, ATP-MST-SF-019

### D-052 — [SelectAvailability] Negative - Round-Trip selection with only the outbound flight returns 400

| # | Action | Expected Result |
|---|---|---|
| 1 | Run a Round-Trip Availability search. | Journeys returned for both legs. |
| 2 | Send SelectAvailability with only the outbound journey. | The request is rejected with HTTP 400 and a clear validation message (standard error body: Status, TransactionId, ErrorCode, ErrorMessage). No HTTP 200, no HTTP 5xx, no raw supplier data in the response. |

Master IDs: Galileo: GAL-MST-SF-022 · Amadeus: AMA-MST-SF-022 · SabreNDC: SAB-MST-SF-022 · SabreAtpco: ATP-MST-SF-022

### D-053 — [FareConfirm] Verify FareConfirm prices the One-Way flight selected from Availability

| # | Action | Expected Result |
|---|---|---|
| 1 | Run Availability, then SelectAvailability for a One-Way flight. | SelectAvailability returns responseId and offerId. |
| 2 | Send POST api/v2/FlightSearch/FareConfirm with ResponseId and selectedOfferId from SelectAvailability. | HTTP 200 with selectedOffer (offerId and price details) for the selected flight. |

Master IDs: Galileo: GAL-MST-SF-030, GAL-MST-SF-041 · Amadeus: AMA-MST-SF-030, AMA-MST-SF-041 · SabreNDC: SAB-MST-SF-030, SAB-MST-SF-041 · SabreAtpco: ATP-MST-SF-030, ATP-MST-SF-041

### D-054 — [FareConfirm] Verify FareConfirm prices a Round-Trip selected from Availability

| # | Action | Expected Result |
|---|---|---|
| 1 | Run a Round-Trip Availability search and SelectAvailability with both journeys. | Offer returned. |
| 2 | Send FareConfirm with the SelectAvailability ids. | HTTP 200 with selectedOffer containing both journeys. |

Master IDs: Galileo: GAL-MST-SF-031, GAL-MST-SF-042 · Amadeus: AMA-MST-SF-031, AMA-MST-SF-042 · SabreNDC: SAB-MST-SF-031, SAB-MST-SF-042 · SabreAtpco: ATP-MST-SF-031, ATP-MST-SF-042

### D-055 — [FareConfirm] Verify passenger fare breakdown matches the passengers searched

| # | Action | Expected Result |
|---|---|---|
| 1 | Run Availability with 2 ADT, 1 CHD and 1 INF, then SelectAvailability and FareConfirm. | HTTP 200. |
| 2 | Review passengerFareBreakdown of selectedOffer. | One entry per passenger type (ADT, CHD, INF) with the searched counts; per-type totals × counts add up to the offer total. |

Master IDs: Galileo: GAL-MST-PT-008, GAL-MST-SF-032 · Amadeus: AMA-MST-PT-008, AMA-MST-SF-032 · SabreNDC: SAB-MST-PT-008, SAB-MST-SF-032 · SabreAtpco: ATP-MST-PT-008, ATP-MST-SF-032

### D-056 — [FareConfirm] Verify base fare plus taxes equals the total price

| # | Action | Expected Result |
|---|---|---|
| 1 | Run Availability, SelectAvailability and FareConfirm for a flight. | HTTP 200. |
| 2 | Review the price details of the offer and of each passenger type. | Base amount + tax amount = total amount (to 0.01), for the offer and for each passenger type. |

Master IDs: Galileo: GAL-MST-PT-007 · Amadeus: AMA-MST-PT-007 · SabreNDC: SAB-MST-PT-007 · SabreAtpco: ATP-MST-PT-007

### D-057 — [FareConfirm] Verify all prices in an offer use one currency

| # | Action | Expected Result |
|---|---|---|
| 1 | Run Availability, SelectAvailability and FareConfirm for a flight. | HTTP 200. |
| 2 | Review the currency of every amount in selectedOffer. | A single currency is used for all amounts. |

Master IDs: Galileo: GAL-MST-PT-010 · Amadeus: AMA-MST-PT-010 · SabreNDC: SAB-MST-PT-010 · SabreAtpco: ATP-MST-PT-010

### D-058 — [FareConfirm] Verify booking class and cabin match the selection from Availability

| # | Action | Expected Result |
|---|---|---|
| 1 | Run Availability and select a Business (or First) class booking code. | Offer returned. |
| 2 | Send FareConfirm and review the booking class (RBD) and cabin of each segment. | Same booking code and same cabin value as selected in Availability. |

Master IDs: Galileo: GAL-MST-PT-011, GAL-MST-PT-012, GAL-MST-SF-046 · Amadeus: AMA-MST-PT-011, AMA-MST-PT-012, AMA-MST-SF-046 · SabreNDC: SAB-MST-PT-011, SAB-MST-PT-012, SAB-MST-SF-046 · SabreAtpco: ATP-MST-PT-011, ATP-MST-PT-012, ATP-MST-SF-046

### D-059 — [FareConfirm] Verify flight details are unchanged from Availability

| # | Action | Expected Result |
|---|---|---|
| 1 | Run Availability, SelectAvailability and FareConfirm for a flight (include a codeshare flight where available). | HTTP 200. |
| 2 | Compare departure/arrival times, marketing and operating carrier and flight numbers with Availability. | All values are identical, including the operating flight number of codeshare flights. |

Master IDs: Galileo: GAL-MST-CS-002, GAL-MST-PT-013 · Amadeus: AMA-MST-CS-002, AMA-MST-PT-013 · SabreNDC: SAB-MST-CS-002, SAB-MST-PT-013 · SabreAtpco: ATP-MST-CS-002, ATP-MST-PT-013

### D-060 — [SeatMap] Verify seat map cabin matches the booked cabin

| # | Action | Expected Result |
|---|---|---|
| 1 | Run Availability, SelectAvailability, FareConfirm and AddPassengerDetails for a Business class flight. | HTTP 200. |
| 2 | Send POST api/v2/SeatMap/Seat with the FareConfirm responseId and the AddPassengerDetails offerId. | HTTP 200 with the seat map. |
| 3 | Review cabinLayoutsByDeck zones (cabinClass). | The cabin is labelled BUSINESS (the booked cabin), not ECONOMY. |

Master IDs: Galileo: GAL-MST-SR-013, GAL-MST-PS-016 · Amadeus: AMA-MST-SR-013 · SabreNDC: SAB-MST-SR-013, SAB-MST-PS-016 · SabreAtpco: ATP-MST-SR-013

### D-061 — [SeatMap] Verify infant passenger gets no seat

| # | Action | Expected Result |
|---|---|---|
| 1 | Run the flow with 2 ADT and 1 INF up to SeatMap. | HTTP 200. |
| 2 | Review the selectable seats per passenger. | Adults have selectable seats; the infant has none (lap infant). |

Master IDs: Galileo: GAL-MST-PS-019 · Amadeus: AMA-MST-PM-013 · SabreNDC: SAB-MST-PM-013, SAB-MST-PS-019 · SabreAtpco: ATP-MST-PM-013

## Excluded master rows (945 of 1389)

- **Low-level or complex (id formats/reuse/TTL, field casing, JSON shape fuzzing, extreme values, internal references)** — 458 rows (e.g. MC-001 Verify which routes return inventory for Galileo/EGY so multi-city and; MC-006 Validate a multi-city request with legs in non-chronological order is ; MC-007 Validate a six-leg request is handled (many-leg upper bound).; MC-008 Verify the Availability -> SelectAvailability -> FareConfirm chain com; MC-010 Validate a duplicated leg (CAI-JED twice, same date) is handled.; MC-011 Validate a long-stay round trip (return +360 days) is handled.)
- **Data variant of an included scenario (same check on another flight/route) or supplier-data-specific** — 104 rows (e.g. SR-002 MS661 ECONOMY class T: seatsAvailable=1 vs 229 selectable seats in Sea; SR-003 MS985 BUSINESS class J: seatsAvailable=1 vs 11 selectable seats in Sea; SR-004 MS901 BUSINESS class Z: seatsAvailable=5 vs 10 selectable seats in Sea; SR-005 MS673 BUSINESS class J: seatsAvailable=6 vs 10 selectable seats in Sea; SR-006 EK926 ECONOMY class Y: seatsAvailable=9 vs 344 selectable seats in Sea; SR-007 VS3 ECONOMY class V: seatsAvailable=2 vs 0 selectable seats in SeatMap)
- **Cabin filter in the request — not part of the V2 Availability contract (field is ignored)** — 8 rows (e.g. AV-001 Search with Economy cabin; AV-003 Unsupported or invalid cabin value)
- **Performance / reliability / schema-baseline checks (not visible behaviour)** — 28 rows (e.g. AV-051 Verify the first-page response keeps the baseline schema captured on t; AV-072 Verify first-page latency stays within 20 s for three different routes; AV-073 Verify three parallel identical first-page requests each get their own; PG-025 Verify the next-page response keeps the baseline schema captured on th; PG-027 Validate two simultaneous next-page calls with the same ids both succe; PG-031 Verify a next-page call that timed out can be repeated and then succee)
- **Security (injection, fuzzing, keys/headers, isDebug leakage, cross-tenant)** — 104 rows (e.g. AV-071 Validate Unicode, RTL and emoji values in origin, supplier and credent; PG-022 Validate a next-page request with an invalid x-api-key is rejected.; PG-023 Validate a next-page request with ids created under one credentialsSel; PG-024 Verify isDebug=true on a next-page request does not expose Galileo cre; SEC-001 Validate a request without the x-api-key header is rejected.; SEC-002 Validate a request with an invalid x-api-key is rejected.)
- **Booking stage (Hold / Retrieve / Cancel) — outside the Availability scope** — 50 rows (e.g. HR-001 Verify Availability -> Select -> FareConfirm -> AddPassenger -> Hold -; HR-002 Validate Hold rejects an unknown seat cellId, a seat chosen for an inf; HR-003 Validate Hold rejects an ancillary quantity above availableCount, an u; HR-004 Verify a Hold that carries the selected baggage and seats (FareCheck s; HR-005 Verify seats chosen from a SeatMap that was requested after GetAncilla; HR-006 Verify a held Galileo booking created from Availability can be release)
- **Postman collection / tooling checks (not product behaviour)** — 18 rows (e.g. COL-001 Validate the prepared Postman collection runs Availability -> SelectAv; COL-002 Validate the collection's host variables point at the intended environ; COL-003 Validate the pre-request script builds the first-page body as document; COL-004 Verify the saved example responses on the Availability and SelectAvail; COL-005 bookingClassIds value sent as an array (as the collection's test scrip; COL-006 Collection CancelHold body is hard-coded for AirArabia)
- **Not executable (Book-dependent, mock-dependent or out of scope)** — 175 rows (e.g. NE-001 Galileo returns an error payload; NE-002 Galileo returns HTTP 500; NE-003 Galileo rate limiting (HTTP 429); NE-004 Galileo request timeout; NE-005 Malformed supplier response; NE-006 Partial results where some offers are invalid)
