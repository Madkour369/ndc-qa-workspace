# Galileo V2 – Consolidated Bug Reports for Azure DevOps (parent User Story 64105)

Generated 2026-11-16T14:39:01.320Z from the live run on Common Interface staging (https://ndc-integration-stg-ne-4.azurewebsites.net/). 27 bugs; each groups every FAIL / DEFECT / BLOCKED master test case with the same root cause. API key redacted; raw Galileo SOAP trimmed and TargetBranch masked.

---

<!-- BUG-01 · Severity 1 - Critical · Priority 1 · Azure DevOps Bug #67444 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67444 · evidence: evidence/BUG-01/ (49 files) · cases: GAL-MST-HR-007, GAL-MST-HR-009, GAL-MST-HR-021 -->

Bug Report
Title: [Galileo][V2][CancelAfterHold] – CancelAfterHold cancels a held booking even when the bookingToken is wrong

Description
CancelAfterHold was called for an active Galileo hold with the correct gdsPNR but a random bookingToken (GUID + '&wrong'). The API returned HTTP 200 {"cancelled":true} and the hold was really cancelled (Retrieve afterwards: 'This PNR has been cancelled'; the later call with the correct token got 409). The bookingToken – the only proof of ownership – is not validated against the PNR. Impact (security): anyone who knows or guesses a 6-character GDS locator can cancel another customer's held booking. 3 test case(s).

Linked master test cases (3): GAL-MST-HR-007 (TC-FLOW-V2-GALBOOK-15), GAL-MST-HR-009 (TC-E2E-001), GAL-MST-HR-021 (TC-CAN-001).
Severity: 1 - Critical · Priority: 1 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ac11409c-7e26-47f4-bb49-4fe9f453afb6) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: f0e8bffc-2b6e-4375-9177-48d456ed2445) with body: availabilityId + responseId cf9cd889-fb1d-48ed-8867-c511b35d9ad0 from the Availability response, bookingClassIds for 1 journey(s) with RBD C → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 1bc33f04-5ea5-4dee-bab6-4b70cf4cde83) with body: ResponseId cf9cd889-fb1d-48ed-8867-c511b35d9ad0, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: eece69b0-d0d6-40d3-b9bc-d9d9ad0ebd6c) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ea4ecc44-adc2-4979-ad52-940a792e00d0) with body: ResponseId 3e5821ea-0300-4bf3-9c45-e81200dfe06f (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 200.
6. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightBooking/Hold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 31745da3-d1f0-4943-a282-8fca2426ca45) with body: fareConfirmResponseId + SeatMap offerId, passengersSelectedSeats {"b1ae1ad7…":"9-A","39dc3b40…":"9-C"} → HTTP 200.
7. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightBooking/CancelAfterHold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: a4d3226d-35da-4de4-b20e-c566f79ec3b2) with body: supplier Galileo, CredentialsSelector EGY, pnr null, gdsPNR JJ47HD, bookingToken 9ad5873a-e2f7-4053-bb49-… → HTTP 200.
8. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightBooking/CancelAfterHold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 7937ad43-ef7f-4813-b46c-d43ebe814a24) with body: supplier Galileo, CredentialsSelector EGY, pnr null, gdsPNR JJ47HD, bookingToken (omitted)… → HTTP 400.
9. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightBooking/Retrieve (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 09062ccd-5444-4c85-a201-15dfe312a320) with body: supplier Galileo, CredentialsSelector EGY, pnr null, gdsPNR JJ47HD, bookingToken 60ea3771-20a4-4e7a-9bf4-…, SurName Khal → HTTP 409.
10. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightBooking/CancelAfterHold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 9b5b40ad-4e6e-46d6-8086-27384a8f85a2) with body: supplier Galileo, CredentialsSelector EGY, pnr null, gdsPNR JJ47HD, bookingToken 60ea3771-20a4-4e7a-9bf4-… → HTTP 409.
11. Observe: CancelAfterHold with a random bookingToken ('9ad5873a-e2f7-4053-b…', gdsPNR JJ47HD) returned HTTP 200 {"cancelled":true} and actually cancelled the hold (Retrieve afterwards: 'This PNR has been cancelled'). Cancel with a wrong bookingToken → HTTP 200 (2656 ms); Cancel without bookingToken → HTTP 400 NDC-INT-TEC-A0001 'BookingToken is required' (239 ms); repeat Cancel after a successful cancel → HTTP 409 NDC-INT-UNC-Z9999 'This PNR has been cancelled' (48803 ms)

Actual Result
CancelAfterHold with a random bookingToken ('9ad5873a-e2f7-4053-b…', gdsPNR JJ47HD) returned HTTP 200 {"cancelled":true} and actually cancelled the hold (Retrieve afterwards: 'This PNR has been cancelled'). Cancel with a wrong bookingToken → HTTP 200 (2656 ms); Cancel without bookingToken → HTTP 400 NDC-INT-TEC-A0001 'BookingToken is required' (239 ms); repeat Cancel after a successful cancel → HTTP 409 NDC-INT-UNC-Z9999 'This PNR has been cancelled' (48803 ms)

Expected Result
HTTP 401/403/400 'Invalid booking token' when the token does not belong to the PNR; the hold stays OnHold.

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- CancelAfterHold (api/v2/FlightBooking/CancelAfterHold)

Correlation ID / Trace ID
- H2_GB15_WRONG_TOKEN: CorrelationId a4d3226d-35da-4de4-b20e-c566f79ec3b2 (echoed in correlationid header) · HTTP 200 · 2026-11-16T14:24:27.333Z
- H2_GB15_MISSING_TOKEN: CorrelationId 7937ad43-ef7f-4813-b46c-d43ebe814a24 (echoed in correlationid header) · TransactionId 7937ad43-ef7f-4813-b46c-d43ebe814a24 · HTTP 400 · 2026-11-16T14:24:27.584Z
- H2_GB15_RET_AFTER_WRONG: CorrelationId 09062ccd-5444-4c85-a201-15dfe312a320 (echoed in correlationid header) · TransactionId 09062ccd-5444-4c85-a201-15dfe312a320 · HTTP 409 · 2026-11-16T14:25:15.374Z
- H2_HF_CANCEL: CorrelationId 622aa243-3e11-41e8-a7ad-323f1f4adb80 (echoed in correlationid header) · TransactionId 622aa243-3e11-41e8-a7ad-323f1f4adb80 · HTTP 409 · 2026-11-16T14:26:04.402Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "CredentialsSelector": "EGY",
  "pnr": null,
  "gdsPNR": "JJ47HD",
  "bookingToken": "9ad5873a-e2f7-4053-bb49-966314f7ccba&wrong"
}
```

Response Payload (Evidence)
```json
{
  "cancelled": true,
  "message": "Cancelled finished Successfully",
  "passengersCancelledAncillaries": null
}
```

---

<!-- BUG-02 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67445 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67445 · evidence: evidence/BUG-02/ (7 files) · cases: GAL-MST-CN-002 -->

Bug Report
Title: [Galileo][V2][Availability] – flightTime on each segment of a connecting journey equals the whole journey duration

Description
For every connecting journey in Availability, each flightSegment carries the same flightTime – the elapsed time of the whole journey – instead of that segment's own block time. FareConfirm for the same flights returns the correct per-segment values, proving the mapping is wrong in Availability only (likely the journey-level TravelTime from the AirAvailability response is copied onto every segment). Impact: wrong durations displayed per leg, wrong layover/arrival computations, inconsistent data between Availability and FareConfirm. 1 test case(s).

Linked master test cases (1): GAL-MST-CN-002 (GAL-AV-CN-01).
Severity: 2 - High · Priority: 1 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 260aa07a-3f69-46be-b082-e36dfe122ff5) with body: CAI-JFK 2026-12-13, passengers 1 ADT, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 3854b9c7-2fba-4da3-8205-8589e14daaea) with body: availabilityId + responseId cbec74d2-c0d7-4652-9d1a-6bfcc6fc145e from the Availability response, bookingClassIds for 1 journey(s) with RBD C/C → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ac9f811e-48ad-450b-8fe7-46fd95bf6289) with body: ResponseId cbec74d2-c0d7-4652-9d1a-6bfcc6fc145e, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Observe: 60 of 60 connecting journeys report the same flightTime on every segment (journey total copied to each segment), e.g. EDGE_city_code_LON: OS72+OS339 flightTime 425/425 (local span 305 min); EDGE_city_code_LON: MS9203+OS339 flightTime 425/425 (local span 305 min); EDGE_city_code_LON: LH583+LH4236 flightTime 440/440 (local span 320 min). FareConfirm for TK691+TK1 gives per-segment TK691=155, TK1=660.

Actual Result
60 of 60 connecting journeys report the same flightTime on every segment (journey total copied to each segment), e.g. EDGE_city_code_LON: OS72+OS339 flightTime 425/425 (local span 305 min); EDGE_city_code_LON: MS9203+OS339 flightTime 425/425 (local span 305 min); EDGE_city_code_LON: LH583+LH4236 flightTime 440/440 (local span 320 min). FareConfirm for TK691+TK1 gives per-segment TK691=155, TK1=660.

Expected Result
Each segment's flightTime equals that segment's own duration (consistent with FareConfirm); an optional journey-level total duration is provided separately.

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_OW_CAI-JFK: CorrelationId 260aa07a-3f69-46be-b082-e36dfe122ff5 (echoed in correlationid header) · responseId cbec74d2-c0d7-4652-9d1a-6bfcc6fc145e · availabilityId e9552292-011b-4c3f-b3e6-70eb6140e98e&x0pj0gA… · HTTP 200 · 2026-11-16T14:08:02.469Z
- CN2_FC: CorrelationId ac9f811e-48ad-450b-8fe7-46fd95bf6289 (echoed in correlationid header) · responseId a63fb1dd-ec00-4458-a512-78ec092f74e0 · HTTP 200 · 2026-11-16T14:09:37.023Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "searchCriteria": [
    {
      "origin": "CAI",
      "destination": "JFK",
      "date": "2026-12-13T00:00:00Z"
    }
  ],
  "passengers": [
    {
      "passengerTypeCode": "ADT",
      "count": 1
    }
  ],
  "isDebug": false
}
```

Response Payload (Evidence)
```json
{
  "availabilityId": "e9552292-011b-4c3f-b3e6-70eb6140e98e&x0pj0gAAAEPwNJjZJGU5NTUyMjkyLTAxMWItNGMzZi1iM2U2LTcwZWI2MTQwZTk4ZcABwsCRk6NDQUmjSkZL1v9rHeAAkZKjQURUAZA=",
  "responseId": "cbec74d2-c0d7-4652-9d1a-6bfcc6fc145e",
  "supplier": "Galileo",
  "pageNumber": 1,
  "journeys": {
    "33TSQHVqWDKASDbHHAAAAA==": {
      "origin": "CAI",
      "destination": "JFK",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKASDbHHAAAAA=="
      ]
    },
    "33TSQHVqWDKAUDbHHAAAAA==|33TSQHVqWDKAWDbHHAAAAA==": {
      "origin": "CAI",
      "destination": "EWR",
      "numberOfStops": 1,
      "segmentRefIds": [
        "33TSQHVqWDKAUDbHHAAAAA==",
        "33TSQHVqWDKAWDbHHAAAAA=="
      ]
    },
    "33TSQHVqWDKAYDbHHAAAAA==|33TSQHVqWDKAaDbHHAAAAA==": {
      "origin": "CAI",
      "destination": "EWR",
      "numberOfStops": 1,
      "segmentRefIds": [
        "33TSQHVqWDKAYDbHHAAAAA==",
        "33TSQHVqWDKAaDbHHAAAAA=="
      ]
    },
    "33TSQHVqWDKAcDbHHAAAAA==|33TSQHVqWDKAeDbHHAAAAA==": {
      "origin": "CAI",
      "destination": "JFK",
      "numberOfStops": 1,
      "segmentRefIds": [
        "33TSQHVqWDKAcDbHHAAAAA==",
        "33TSQHVqWDKAeDbHHAAAAA=="
      ]
    },
    "33TSQHVqWDKAgDbHHAAAAA==|33TSQHVqWDKAiDbHHAAAAA==": {
      "origin": "CAI",
      "destination": "JFK",
      "numberOfStops": 1,
      "segmentRefIds": [
        "33TSQHVqWDKAgDbHHAAAAA==",
        "33TSQHVqWDKAiDbHHAAAAA=="
      ]
    },
    "33TSQHVqWDKAkDbHHAAAAA==|33TSQHVqWDKAmDbHHAAAAA==": {
      "origin": "CAI",
      "destination": "JFK",
      "numberOfStops": 1,
      "segmentRefIds": [
        "33TSQHVqWDKAkDbHHAAAAA==",
        "33TSQHVqWDKAmDbHHAAAAA=="
      ]
    },
    "33TSQHVqWDKAoDbHHAAAAA==|33TSQHVqWDKAqDbHHAAAAA==": {
      "origin": "CAI",
      "destination": "JFK",
      "numberOfStops": 1,
      "segmentRefIds": [
        "33TSQHVqWDKAoDbHHAAAAA==",
        "33TSQHVqWDKAqDbHHAAAAA=="
      ]
    },
    "33TSQHVqWDKAsDbHHAAAAA==|33TSQHVqWDKAuDbHHAAAAA==": {
      "origin": "CAI",
      "destination": "JFK",
      "numberOfStops": 1,
      "segmentRefIds": [
        "33TSQHVqWDKAsDbHHAAAAA==",
        "33TSQHVqWDKAuDbHHAAAAA=="
      ]
    }
  },
  "flightSegments": {
    "33TSQHVqWDKASDbHHAAAAA==": {
      "origin": "CAI",
      "destination": "JFK",
      "departureDateTime": "2026-12-13T05:15:00",
      "arrivalDateTime": "2026-12-13T10:15:00",
      "departureTerminal": "3",
      "arrivalTerminal": "1",
      "flightTime": 720,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "985",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "985",
      "equipment": "359"
    },
    "33TSQHVqWDKAUDbHHAAAAA==": {
      "origin": "CAI",
      "destination": "ZRH",
      "departureDateTime": "2026-12-13T13:10:00",
      "arrivalDateTime": "2026-12-13T16:30:00",
      "departureTerminal": "3",
      "arrivalTerminal": null,
      "flightTime": 860,
      "operatingCarrierCode": "LX",
      "operatingFlightNumber": "239",
      "marketingCarrierCode": "LX",
      "marketingFlightNumber": "239",
      "equipment": "32N"
    },
    "33TSQHVqWDKAWDbHHAAAAA==": {
      "origin": "ZRH",
      "destination": "EWR",
      "departureDateTime": "2026-12-13T17:15:00",
      "arrivalDateTime": "2026-12-13T20:30:00",
      "departureTerminal": null,
      "arrivalTerminal": "B",
      "flightTime": 860,
      "operatingCarrierCode": "LX",
      "operatingFlightNumber": "18",
      "marketingCarrierCode": "LX",
      "marketingFlightNumber": "18",
      "equipment": "333"
    },
    "33TSQHVqWDKAYDbHHAAAAA==": {
      "origin": "CAI",
      "destination": "ZRH",
      "departureDateTime": "2026-12-13T13:10:00",
      "arrivalDateTime": "2026-12-13T16:30:00",
      "departureTerminal": "3",
      "arrivalTerminal": null,
      "flightTime": 860,
      "operatingCarrierCode": "LX",
      "operatingFlightNumber": "239",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "9274",
      "equipment": "32N"
    },
    "33TSQHVqWDKAaDbHHAAAAA==": {
      "origin": "ZRH",
      "destination": "EWR",
      "departureDateTime": "2026-12-13T17:15:00",
      "arrivalDateTime": "2026-12-13T20:30:00",
      "departureTerminal": null,
      "arrivalTerminal": "B",
      "flightTime": 860,
      "operatingCarrierCode": "LX",
      "operatingFlightNumber": "18",
      "marketingCarrierCode": "LX",
      "marketingFlightNumber": "18",
      "equipment": "333"
    },
    "33TSQHVqWDKAcDbHHAAAAA==": {
      "origin": "CAI",
      "destination": "LHR",
      "departureDateTime": "2026-12-13T09:25:00",
      "arrivalDateTime": "2026-12-13T12:35:00",
      "departureTerminal": "3",
      "arrivalTerminal": "2",
      "flightTime": 895,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "777",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "777",
      "equipment": "359"
    },
    "33TSQHVqWDKAeDbHHAAAAA==": {
      "origin": "LHR",
      "destination": "JFK",
      "departureDateTime": "2026-12-13T14:15:00",
      "arrivalDateTime": "2026-12-13T17:20:00",
      "departureTerminal": "5",
      "arrivalTerminal": "8",
      "flightTime": 895,
      "operatingCarrierCode": "AS",
      "operatingFlightNumber": "5253",
      "marketingCarrierCode": "AS",
      "marketingFlightNumber": "5253",
      "equipment": "77W"
    },
    "33TSQHVqWDKAgDbHHAAAAA==": {
      "origin": "CAI",
      "destination": "LHR",
      "departureDateTime": "2026-12-13T05:20:00",
      "arrivalDateTime": "2026-12-13T08:40:00",
      "departureTerminal": "3",
      "arrivalTerminal": "2",
      "flightTime": 895,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "783",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "783",
      "equipment": "32N"
    },
    "33TSQHVqWDKAiDbHHAAAAA==": {
      "origin": "LHR",
      "destination": "JFK",
      "departureDateTime": "2026-12-13T10:15:00",
      "arrivalDateTime": "2026-12-13T13:15:00",
      "departureTerminal": "3",
      "arrivalTerminal": "8",
      "flightTime": 895,
      "operatingCarrierCode": "AA",
      "operatingFlightNumber": "103",
      "marketingCarrierCode": "AA",
      "marketingFlightNumber": "103",
      "equipment": "789"
    },
    "33TSQHVqWDKAkDbHHAAAAA==": {
      "origin": "CAI",
      "destination": "LHR",
      "departureDateTime": "2026-12-13T09:25:00",
      "arrivalDateTime": "2026-12-13T12:35:00",
      "departureTerminal": "3",
      "arrivalTerminal": "2",
      "flightTime": 895,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "777",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "777",
      "equipment": "359"
    },
    "33TSQHVqWDKAmDbHHAAAAA==": {
      "origin": "LHR",
      "destination": "JFK",
      "departureDateTime": "2026-12-13T14:15:00",
      "arrivalDateTime": "2026-12-13T17:20:00",
      "departureTerminal": "5",
      "arrivalTerminal": "8",
      "flightTime": 895,
      "operatingCarrierCode": "BA",
      "operatingFlightNumber": "115",
      "marketingCarrierCode": "AY",
      "marketingFlightNumber": "5515",
      "equipment": "77W"
    },
    "33TSQHVqWDKAoDbHHAAAAA==": {
      "origin": "CAI",
      "destination": "IST",
      "departureDateTime": "2026-12-13T14:20:00",
      "arrivalDateTime": "2026-12-13T17:50:00",
      "departureTerminal": "3",
      "arrivalTerminal": null,
      "flightTime": 905,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "735",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "735",
      "equipment": "738"
    },
    "33TSQHVqWDKAqDbHHAAAAA==": {
      "origin": "IST",
      "destination": "JFK",
      "departureDateTime": "2026-12-13T19:30:00",
      "arrivalDateTime": "2026-12-13T22:25:00",
      "departureTerminal": null,
      "arrivalTerminal": "1",
      "flightTime": 905,
      "operatingCarrierCode": "TK",
      "operatingFlightNumber": "11",
      "marketingCarrierCode": "TK",
      "marketingFlightNumber": "11",
      "equipment": "789"
    },
    "33TSQHVqWDKAsDbHHAAAAA==": {
      "origin": "CAI",
      "destination": "IST",
      "departureDateTime": "2026-12-13T10:15:00",
      "arrivalDateTime": "2026-12-13T13:50:00",
      "departureTerminal": "3",
      "arrivalTerminal": null,
      "flightTime": 905,
      "operatingCarrierCode": "TK",
      "operatingFlightNumber": "691",
      "marketingCarrierCode": "TK",
      "marketingFlightNumber": "691",
      "equipment": "32Q"
    },
    "…": "1 more keys"
  },
  "originDestinations": [
    {
      "origin": "CAI",
      "destination": "JFK",
      "departureDate": "2026-12-13T00:00:00Z",
      "journeys": [
        {
          "journeyRefId": "33TSQHVqWDKASDbHHAAAAA==",
          "segments": [
            "{…}"
          ]
        },
        {
          "journeyRefId": "33TSQHVqWDKAUDbHHAAAAA==|33TSQHVqWDKAWDbHHAAAAA==",
          "segments": [
            "{…}",
            "{…}"
          ]
        },
        "…6 more"
      ]
    }
  ],
  "hasMoreResults": false
}
```

---

<!-- BUG-03 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67446 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67446 · evidence: evidence/BUG-03/ (13 files) · cases: GAL-MST-HR-014 -->

Bug Report
Title: [Galileo][V2][Hold] – Departure time differs between Availability/FareConfirm (00:50) and the held booking (01:05) for MS673

Description
MS673 CAI-JED on 2026-12-16 is shown departing 00:50 in Availability and FareConfirm, but the Hold response and Retrieve of the created booking show 01:05. One source is stale (likely a cached schedule in Availability/FareConfirm vs the live GDS segment). Impact: the traveller is sold one departure time and booked on another. 1 test case(s).

Linked master test cases (1): GAL-MST-HR-014 (TC-HOLD-007).
Severity: 2 - High · Priority: 1 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ac11409c-7e26-47f4-bb49-4fe9f453afb6) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: f0e8bffc-2b6e-4375-9177-48d456ed2445) with body: availabilityId + responseId cf9cd889-fb1d-48ed-8867-c511b35d9ad0 from the Availability response, bookingClassIds for 1 journey(s) with RBD C → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 1bc33f04-5ea5-4dee-bab6-4b70cf4cde83) with body: ResponseId cf9cd889-fb1d-48ed-8867-c511b35d9ad0, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: eece69b0-d0d6-40d3-b9bc-d9d9ad0ebd6c) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ea4ecc44-adc2-4979-ad52-940a792e00d0) with body: ResponseId 3e5821ea-0300-4bf3-9c45-e81200dfe06f (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 200.
6. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightBooking/Hold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 31745da3-d1f0-4943-a282-8fca2426ca45) with body: fareConfirmResponseId + SeatMap offerId, passengersSelectedSeats {"b1ae1ad7…":"9-A","39dc3b40…":"9-C"} → HTTP 200.
7. Observe: Hold MS673 2026-12-16T01:05:00 vs FC MS673 2026-12-16T00:50:00

Actual Result
Hold MS673 2026-12-16T01:05:00 vs FC MS673 2026-12-16T00:50:00

Expected Result
departureDateTime/arrivalDateTime identical across Availability, FareConfirm, Hold and Retrieve for the same segment.

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- Hold (api/v2/FlightBooking/Hold)

Correlation ID / Trace ID
- H2_HF_FC: CorrelationId 1bc33f04-5ea5-4dee-bab6-4b70cf4cde83 (echoed in correlationid header) · responseId 3e5821ea-0300-4bf3-9c45-e81200dfe06f · HTTP 200 · 2026-11-16T14:23:02.942Z
- H2_HF_HOLD_SEATONLY: CorrelationId 31745da3-d1f0-4943-a282-8fca2426ca45 (echoed in correlationid header) · HTTP 200 · 2026-11-16T14:23:16.400Z

Request Payload (Evidence)
```json
{
  "fareConfirmResponseId": "3e5821ea-0300-4bf3-9c45-e81200dfe06f",
  "SelectedOfferId": "45be1fc0-5437-4643-a607-b8b746a93ce8&yBz1Y9IAAB4Q8AaUg7gzM1RTUUhWcVdES0FBRThNSEEBAPlUPT2ak6dtb2hhbWVkpEtoYWyg1…(9929 chars)",
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "passengersSelectedSeats": {
    "b1ae1ad7-6b53-404b-b4c3-170ab3cbcfaa": {
      "setSegmentsSeats": {
        "33TSQHVqWDKAMP8MHAAAAA==": {
          "cellCode": "9-A",
          "cellId": "9-A~"
        }
      }
    },
    "39dc3b40-37b2-4a2b-acea-8759fac31394": {
      "setSegmentsSeats": {
        "33TSQHVqWDKAMP8MHAAAAA==": {
          "cellCode": "9-C",
          "cellId": "9-C~"
        }
      }
    }
  }
}
```

Response Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "pnr": null,
  "gdsPNR": "JJ47HD",
  "bookingToken": "60ea3771-20a4-4e7a-9bf4-c3c5515019cf&ldkkNjBlYTM3NzEtMjBhNC00ZTdhLTliZjQtYzNjNTUxNTAxOWNmg7hzYTRhMTJ0VFFFdTB3e…(1041 chars)",
  "voidCapability": "None",
  "holdExpirationDate": "2026-12-16T23:59:00+02:00",
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {
    "sa4a12tTQEu0wxcKs8vPqg==": {
      "33TSQHVqWDKAMP8MHAAAAA==": {
        "cellCode": "9-A",
        "price": {
          "amount": 0,
          "currency": null
        }
      }
    },
    "Odw7QDeySius6odZ+sMTlA==": {
      "33TSQHVqWDKAMP8MHAAAAA==": {
        "cellCode": "9-C",
        "price": {
          "amount": 0,
          "currency": null
        }
      }
    }
  },
  "journeys": {
    "33TSQHVqWDKAMP8MHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKAMP8MHAAAAA=="
      ]
    }
  },
  "flightSegments": {
    "33TSQHVqWDKAMP8MHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T01:05:00",
      "arrivalDateTime": "2026-12-16T04:15:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "673",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "673",
      "equipment": "738"
    }
  },
  "priceClasses": {
    "Xik2OHSqWDKAVJ3CIAAAAA==?1730056": {
      "priceClassName": "BUSINESS PLATINUM",
      "fareDescription": "NegoFare",
      "rulesAndPenalties": [
        "Business Platinum",
        "Business Platinum",
        "…16 more"
      ]
    },
    "Xik2OHSqWDKAhJ3CIAAAAA==?1730056": {
      "priceClassName": "BUSINESS PLATINUM",
      "fareDescription": "NegoFare",
      "rulesAndPenalties": [
        "Business Platinum",
        "Business Platinum",
        "…16 more"
      ]
    }
  },
  "baggageDetails": {
    "Xik2OHSqWDKAVJ3CIAAAAA==": {
      "carryOnBaggage": "Check Fare Rule!",
      "checkInBaggage": "2 Pieces"
    },
    "Xik2OHSqWDKAhJ3CIAAAAA==": {
      "carryOnBaggage": "Check Fare Rule!",
      "checkInBaggage": "1 Pieces"
    }
  },
  "passengersList": {
    "sa4a12tTQEu0wxcKs8vPqg==": {
      "title": "MR",
      "name": {
        "first": "mohamed",
        "middle": "",
        "last": "Khal"
      },
      "birthDate": "1988-02-15T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "sa4a12tTQEu0wxcKs8vPqg==",
      "travelDocument": {
        "name": {
          "first": "mohamed",
          "middle": "",
          "last": "Khal"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00",
        "issuanceDate": "2023-10-01T00:00:00Z",
        "documentNumber": "000005611",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": "EG",
        "birthDate": "1988-02-15T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": "EG",
      "residentCountry": "EG",
      "age": 38
    },
    "eQCjXrsoTgCZtjbjhRPuzw==": {
      "title": "MSTR",
      "name": {
        "first": "Youssef",
        "middle": "",
        "last": "Nabil"
      },
      "birthDate": "2026-01-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "INF",
      "contactRefId": "eQCjXrsoTgCZtjbjhRPuzw==",
      "travelDocument": {
        "name": {
          "first": "Youssef",
          "middle": "",
          "last": "Nabil"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00",
        "issuanceDate": "2023-10-01T00:00:00Z",
        "documentNumber": "000005613",
        "documentType": "Passport",
        "gender": "None",
        "birthCountry": "EG",
        "birthDate": "2026-01-10T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": "sa4a12tTQEu0wxcKs8vPqg==",
      "nationality": "EG",
      "residentCountry": "EG",
      "age": 0
    },
    "Odw7QDeySius6odZ+sMTlA==": {
      "title": "MRS",
      "name": {
        "first": "Ahmed",
        "middle": "",
        "last": "Hassan"
      },
      "birthDate": "1988-03-15T00:00:00",
      "gender": "Female",
      "passengerTypeCode": "ADT",
      "contactRefId": "Odw7QDeySius6odZ+sMTlA==",
      "travelDocument": {
        "name": {
          "first": "Ahmed",
          "middle": "",
          "last": "Hassan"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00",
        "issuanceDate": "2023-10-01T00:00:00Z",
        "documentNumber": "000005612",
        "documentType": "Passport",
        "gender": "Female",
        "birthCountry": "EG",
        "birthDate": "1988-03-15T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": "EG",
      "residentCountry": "EG",
      "age": 38
    }
  },
  "contacts": {
    "sa4a12tTQEu0wxcKs8vPqg==": {
      "email": "qa.galileo@example.com",
      "phone": {
        "type": "Mobile",
        "countryDialingCode": "+20",
        "phoneNumber": "0121574236"
      },
      "address": {
        "line1": "New Cairo",
        "line2": "Floor 8",
        "city": "CAIRO",
        "countryCode": "EG"
      }
    },
    "eQCjXrsoTgCZtjbjhRPuzw==": {
      "email": "qa.galileo@example.com",
      "phone": {
        "type": "Mobile",
        "countryDialingCode": "+20",
        "phoneNumber": "0121574236"
      },
      "address": {
        "line1": "New Cairo",
        "line2": "Floor 8",
        "city": "CAIRO",
        "countryCode": "EG"
      }
    },
    "Odw7QDeySius6odZ+sMTlA==": {
      "email": "qa.galileo@example.com",
      "phone": {
        "type": "Mobile",
        "countryDialingCode": "+20",
        "phoneNumber": "0121574236"
      },
      "address": {
        "line1": "New Cairo",
        "line2": "Floor 8",
        "city": "CAIRO",
        "countryCode": "EG"
      }
    }
  },
  "…": "4 more keys"
}
```

---

<!-- BUG-04 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67447 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67447 · evidence: evidence/BUG-04/ (15 files) · cases: GAL-MST-HR-020 -->

Bug Report
Title: [Galileo][V2][Retrieve] – Retrieve returns the full booking even when SurName does not match

Description
Retrieve with the correct pnr/gdsPNR/bookingToken but SurName 'Wrongname' returns HTTP 200 with the full booking (passengers, passport data, seats). The surname check is not enforced. 1 test case(s).

Linked master test cases (1): GAL-MST-HR-020 (TC-RET-005).
Severity: 2 - High · Priority: 1 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ac11409c-7e26-47f4-bb49-4fe9f453afb6) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: f0e8bffc-2b6e-4375-9177-48d456ed2445) with body: availabilityId + responseId cf9cd889-fb1d-48ed-8867-c511b35d9ad0 from the Availability response, bookingClassIds for 1 journey(s) with RBD C → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 1bc33f04-5ea5-4dee-bab6-4b70cf4cde83) with body: ResponseId cf9cd889-fb1d-48ed-8867-c511b35d9ad0, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: eece69b0-d0d6-40d3-b9bc-d9d9ad0ebd6c) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ea4ecc44-adc2-4979-ad52-940a792e00d0) with body: ResponseId 3e5821ea-0300-4bf3-9c45-e81200dfe06f (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 200.
6. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightBooking/Hold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 31745da3-d1f0-4943-a282-8fca2426ca45) with body: fareConfirmResponseId + SeatMap offerId, passengersSelectedSeats {"b1ae1ad7…":"9-A","39dc3b40…":"9-C"} → HTTP 200.
7. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightBooking/Retrieve (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 0ae3fb81-d72d-4ae7-9d54-229ac2d5451b) with body: supplier Galileo, CredentialsSelector EGY, pnr null, gdsPNR JJ47HD, bookingToken 60ea3771-20a4-4e7a-9bf4-…, SurName Wrongname → HTTP 200.
8. Observe: Retrieve with surname 'Wrongname' → HTTP 200 (2281 ms). ISSUES: Retrieve with surname 'Wrongname': accepted with HTTP 200 although the input is invalid

Actual Result
Retrieve with surname 'Wrongname' → HTTP 200 (2281 ms). ISSUES: Retrieve with surname 'Wrongname': accepted with HTTP 200 although the input is invalid

Expected Result
HTTP 404/403 when SurName does not match a passenger on the booking.

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- Retrieve (api/v2/FlightBooking/Retrieve)

Correlation ID / Trace ID
- H2_RET_005: CorrelationId 0ae3fb81-d72d-4ae7-9d54-229ac2d5451b (echoed in correlationid header) · HTTP 200 · 2026-11-16T14:23:26.456Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "CredentialsSelector": "EGY",
  "pnr": null,
  "gdsPNR": "JJ47HD",
  "bookingToken": "60ea3771-20a4-4e7a-9bf4-c3c5515019cf&ldkkNjBlYTM3NzEtMjBhNC00ZTdhLTliZjQtYzNjNTUxNTAxOWNmg7hzYTRhMTJ0VFFFdTB3e…(1041 chars)",
  "SurName": "Wrongname"
}
```

Response Payload (Evidence)
```json
{
  "fareType": "Private",
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": "2026-12-16T23:59:00+02:00",
  "bookingStatus": "OnHold",
  "pcc": "***masked***",
  "supplier": "Galileo",
  "pnr": "7L3CI4",
  "gdsPNR": "JJ47HD",
  "bookingToken": "60ea3771-20a4-4e7a-9bf4-c3c5515019cf&ldkkNjBlYTM3NzEtMjBhNC00ZTdhLTliZjQtYzNjNTUxNTAxOWNmg7hzYTRhMTJ0VFFFdTB3e…(1041 chars)",
  "voidCapability": "None",
  "creationDate": "2026-11-16T16:23:07",
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {
    "sa4a12tTQEu0wxcKs8vPqg==": {
      "33TSQHVqWDKAMP8MHAAAAA==": {
        "cellCode": "9-A",
        "price": {
          "amount": 0,
          "currency": null
        }
      }
    },
    "Odw7QDeySius6odZ+sMTlA==": {
      "33TSQHVqWDKAMP8MHAAAAA==": {
        "cellCode": "9-C",
        "price": {
          "amount": 0,
          "currency": null
        }
      }
    }
  },
  "journeys": {
    "33TSQHVqWDKAMP8MHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKAMP8MHAAAAA=="
      ]
    }
  },
  "…": "9 more keys"
}
```

---

<!-- BUG-05 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67448 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67448 · evidence: evidence/BUG-05/ (29 files) · cases: GAL-MST-HR-009, GAL-MST-HR-010 -->

Bug Report
Title: [Galileo][V2][Hold] – Hold response returns pnr = null although the booking is created

Description
A successful Hold (HTTP 200, seats selected) returns "pnr": null with only gdsPNR populated. Retrieve for the same booking returns a pnr (e.g. 7L3CI4 / 7L2LYO). Clients relying on the Hold response cannot store the booking reference, and automated cleanup keyed on pnr misses the hold (this happened during the run; the holds were cancelled via gdsPNR). 2 test case(s).

Linked master test cases (2): GAL-MST-HR-009 (TC-E2E-001), GAL-MST-HR-010 (TC-HOLD-001).
Severity: 2 - High · Priority: 1 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ac11409c-7e26-47f4-bb49-4fe9f453afb6) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: f0e8bffc-2b6e-4375-9177-48d456ed2445) with body: availabilityId + responseId cf9cd889-fb1d-48ed-8867-c511b35d9ad0 from the Availability response, bookingClassIds for 1 journey(s) with RBD C → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 1bc33f04-5ea5-4dee-bab6-4b70cf4cde83) with body: ResponseId cf9cd889-fb1d-48ed-8867-c511b35d9ad0, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: eece69b0-d0d6-40d3-b9bc-d9d9ad0ebd6c) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ea4ecc44-adc2-4979-ad52-940a792e00d0) with body: ResponseId 3e5821ea-0300-4bf3-9c45-e81200dfe06f (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 200.
6. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightBooking/Hold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 31745da3-d1f0-4943-a282-8fca2426ca45) with body: fareConfirmResponseId + SeatMap offerId, passengersSelectedSeats {"b1ae1ad7…":"9-A","39dc3b40…":"9-C"} → HTTP 200.
7. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightBooking/Retrieve (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 79b4d918-f47c-4f40-a32d-2789f6d84049) with body: supplier Galileo, CredentialsSelector EGY, pnr null, gdsPNR JJ47HD, bookingToken 60ea3771-20a4-4e7a-9bf4-…, SurName Khal → HTTP 200.
8. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightBooking/CancelAfterHold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 622aa243-3e11-41e8-a7ad-323f1f4adb80) with body: supplier Galileo, CredentialsSelector EGY, pnr null, gdsPNR JJ47HD, bookingToken 60ea3771-20a4-4e7a-9bf4-… → HTTP 409.
9. Observe: One-way CAI-JED 2 ADT + 1 INF (MS673, seats 9-A/9-C): Hold 200 but "pnr": null (gdsPNR JJ47HD); Retrieve 200 (pnr 7L3CI4, OnHold); PnrReprice 200; CancelAfterHold succeeded (even with a wrong token). No active hold remains.

Actual Result
One-way CAI-JED 2 ADT + 1 INF (MS673, seats 9-A/9-C): Hold 200 but "pnr": null (gdsPNR JJ47HD); Retrieve 200 (pnr 7L3CI4, OnHold); PnrReprice 200; CancelAfterHold succeeded (even with a wrong token). No active hold remains.

Expected Result
Hold response contains the same non-null pnr that Retrieve returns.

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- Hold (api/v2/FlightBooking/Hold)

Correlation ID / Trace ID
- H2_HF_HOLD_SEATONLY: CorrelationId 31745da3-d1f0-4943-a282-8fca2426ca45 (echoed in correlationid header) · HTTP 200 · 2026-11-16T14:23:16.400Z
- H2_HF_RET: CorrelationId 79b4d918-f47c-4f40-a32d-2789f6d84049 (echoed in correlationid header) · HTTP 200 · 2026-11-16T14:23:18.629Z
- H2_HF_CANCEL: CorrelationId 622aa243-3e11-41e8-a7ad-323f1f4adb80 (echoed in correlationid header) · TransactionId 622aa243-3e11-41e8-a7ad-323f1f4adb80 · HTTP 409 · 2026-11-16T14:26:04.402Z

Request Payload (Evidence)
```json
{
  "fareConfirmResponseId": "3e5821ea-0300-4bf3-9c45-e81200dfe06f",
  "SelectedOfferId": "45be1fc0-5437-4643-a607-b8b746a93ce8&yBz1Y9IAAB4Q8AaUg7gzM1RTUUhWcVdES0FBRThNSEEBAPlUPT2ak6dtb2hhbWVkpEtoYWyg1…(9929 chars)",
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "passengersSelectedSeats": {
    "b1ae1ad7-6b53-404b-b4c3-170ab3cbcfaa": {
      "setSegmentsSeats": {
        "33TSQHVqWDKAMP8MHAAAAA==": {
          "cellCode": "9-A",
          "cellId": "9-A~"
        }
      }
    },
    "39dc3b40-37b2-4a2b-acea-8759fac31394": {
      "setSegmentsSeats": {
        "33TSQHVqWDKAMP8MHAAAAA==": {
          "cellCode": "9-C",
          "cellId": "9-C~"
        }
      }
    }
  }
}
```

Response Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "pnr": null,
  "gdsPNR": "JJ47HD",
  "bookingToken": "60ea3771-20a4-4e7a-9bf4-c3c5515019cf&ldkkNjBlYTM3NzEtMjBhNC00ZTdhLTliZjQtYzNjNTUxNTAxOWNmg7hzYTRhMTJ0VFFFdTB3e…(1041 chars)",
  "voidCapability": "None",
  "holdExpirationDate": "2026-12-16T23:59:00+02:00",
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {
    "sa4a12tTQEu0wxcKs8vPqg==": {
      "33TSQHVqWDKAMP8MHAAAAA==": {
        "cellCode": "9-A",
        "price": {
          "amount": 0,
          "currency": null
        }
      }
    },
    "Odw7QDeySius6odZ+sMTlA==": {
      "33TSQHVqWDKAMP8MHAAAAA==": {
        "cellCode": "9-C",
        "price": {
          "amount": 0,
          "currency": null
        }
      }
    }
  },
  "journeys": {
    "33TSQHVqWDKAMP8MHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKAMP8MHAAAAA=="
      ]
    }
  },
  "flightSegments": {
    "33TSQHVqWDKAMP8MHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T01:05:00",
      "arrivalDateTime": "2026-12-16T04:15:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "673",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "673",
      "equipment": "738"
    }
  },
  "priceClasses": {
    "Xik2OHSqWDKAVJ3CIAAAAA==?1730056": {
      "priceClassName": "BUSINESS PLATINUM",
      "fareDescription": "NegoFare",
      "rulesAndPenalties": [
        "Business Platinum",
        "Business Platinum",
        "…16 more"
      ]
    },
    "Xik2OHSqWDKAhJ3CIAAAAA==?1730056": {
      "priceClassName": "BUSINESS PLATINUM",
      "fareDescription": "NegoFare",
      "rulesAndPenalties": [
        "Business Platinum",
        "Business Platinum",
        "…16 more"
      ]
    }
  },
  "baggageDetails": {
    "Xik2OHSqWDKAVJ3CIAAAAA==": {
      "carryOnBaggage": "Check Fare Rule!",
      "checkInBaggage": "2 Pieces"
    },
    "Xik2OHSqWDKAhJ3CIAAAAA==": {
      "carryOnBaggage": "Check Fare Rule!",
      "checkInBaggage": "1 Pieces"
    }
  },
  "passengersList": {
    "sa4a12tTQEu0wxcKs8vPqg==": {
      "title": "MR",
      "name": {
        "first": "mohamed",
        "middle": "",
        "last": "Khal"
      },
      "birthDate": "1988-02-15T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "sa4a12tTQEu0wxcKs8vPqg==",
      "travelDocument": {
        "name": {
          "first": "mohamed",
          "middle": "",
          "last": "Khal"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00",
        "issuanceDate": "2023-10-01T00:00:00Z",
        "documentNumber": "000005611",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": "EG",
        "birthDate": "1988-02-15T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": "EG",
      "residentCountry": "EG",
      "age": 38
    },
    "eQCjXrsoTgCZtjbjhRPuzw==": {
      "title": "MSTR",
      "name": {
        "first": "Youssef",
        "middle": "",
        "last": "Nabil"
      },
      "birthDate": "2026-01-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "INF",
      "contactRefId": "eQCjXrsoTgCZtjbjhRPuzw==",
      "travelDocument": {
        "name": {
          "first": "Youssef",
          "middle": "",
          "last": "Nabil"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00",
        "issuanceDate": "2023-10-01T00:00:00Z",
        "documentNumber": "000005613",
        "documentType": "Passport",
        "gender": "None",
        "birthCountry": "EG",
        "birthDate": "2026-01-10T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": "sa4a12tTQEu0wxcKs8vPqg==",
      "nationality": "EG",
      "residentCountry": "EG",
      "age": 0
    },
    "Odw7QDeySius6odZ+sMTlA==": {
      "title": "MRS",
      "name": {
        "first": "Ahmed",
        "middle": "",
        "last": "Hassan"
      },
      "birthDate": "1988-03-15T00:00:00",
      "gender": "Female",
      "passengerTypeCode": "ADT",
      "contactRefId": "Odw7QDeySius6odZ+sMTlA==",
      "travelDocument": {
        "name": {
          "first": "Ahmed",
          "middle": "",
          "last": "Hassan"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00",
        "issuanceDate": "2023-10-01T00:00:00Z",
        "documentNumber": "000005612",
        "documentType": "Passport",
        "gender": "Female",
        "birthCountry": "EG",
        "birthDate": "1988-03-15T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": "EG",
      "residentCountry": "EG",
      "age": 38
    }
  },
  "contacts": {
    "sa4a12tTQEu0wxcKs8vPqg==": {
      "email": "qa.galileo@example.com",
      "phone": {
        "type": "Mobile",
        "countryDialingCode": "+20",
        "phoneNumber": "0121574236"
      },
      "address": {
        "line1": "New Cairo",
        "line2": "Floor 8",
        "city": "CAIRO",
        "countryCode": "EG"
      }
    },
    "eQCjXrsoTgCZtjbjhRPuzw==": {
      "email": "qa.galileo@example.com",
      "phone": {
        "type": "Mobile",
        "countryDialingCode": "+20",
        "phoneNumber": "0121574236"
      },
      "address": {
        "line1": "New Cairo",
        "line2": "Floor 8",
        "city": "CAIRO",
        "countryCode": "EG"
      }
    },
    "Odw7QDeySius6odZ+sMTlA==": {
      "email": "qa.galileo@example.com",
      "phone": {
        "type": "Mobile",
        "countryDialingCode": "+20",
        "phoneNumber": "0121574236"
      },
      "address": {
        "line1": "New Cairo",
        "line2": "Floor 8",
        "city": "CAIRO",
        "countryCode": "EG"
      }
    }
  },
  "…": "4 more keys"
}
```

---

<!-- BUG-06 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67449 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67449 · evidence: evidence/BUG-06/ (13 files) · cases: GAL-MST-HR-016 -->

Bug Report
Title: [Galileo][V2][Hold] – Replaying Hold with an already-used SeatMap offer creates a second held booking

Description
After a successful Hold, sending the identical Hold request again (same fareConfirmResponseId, SelectedOfferId and seats) returns HTTP 200 and creates another GDS booking (JJ47HM). Offers are not single-use; duplicate submissions create duplicate holds and block inventory. (The extra hold was cancelled immediately during the run.) 1 test case(s).

Linked master test cases (1): GAL-MST-HR-016 (TC-HOLD-009).
Severity: 2 - High · Priority: 1 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ac11409c-7e26-47f4-bb49-4fe9f453afb6) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: f0e8bffc-2b6e-4375-9177-48d456ed2445) with body: availabilityId + responseId cf9cd889-fb1d-48ed-8867-c511b35d9ad0 from the Availability response, bookingClassIds for 1 journey(s) with RBD C → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 1bc33f04-5ea5-4dee-bab6-4b70cf4cde83) with body: ResponseId cf9cd889-fb1d-48ed-8867-c511b35d9ad0, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: eece69b0-d0d6-40d3-b9bc-d9d9ad0ebd6c) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ea4ecc44-adc2-4979-ad52-940a792e00d0) with body: ResponseId 3e5821ea-0300-4bf3-9c45-e81200dfe06f (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 200.
6. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightBooking/Hold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 231ffc81-04d4-470c-bd3c-a8860e3b887c) with body: fareConfirmResponseId + SeatMap offerId, passengersSelectedSeats {"b1ae1ad7…":"9-A","39dc3b40…":"9-C"} → HTTP 200.
7. Observe: replay Hold with the used offer → HTTP 200 (6920 ms). ISSUES: replay Hold with the used offer: accepted with HTTP 200 although the input is invalid

Actual Result
replay Hold with the used offer → HTTP 200 (6920 ms). ISSUES: replay Hold with the used offer: accepted with HTTP 200 although the input is invalid

Expected Result
A second Hold with a consumed offer is rejected (409/422 'Offer already used') or returns the existing booking (idempotent).

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- Hold (api/v2/FlightBooking/Hold)

Correlation ID / Trace ID
- H2_HOLD_009: CorrelationId 231ffc81-04d4-470c-bd3c-a8860e3b887c (echoed in correlationid header) · HTTP 200 · 2026-11-16T14:24:20.026Z

Request Payload (Evidence)
```json
{
  "fareConfirmResponseId": "3e5821ea-0300-4bf3-9c45-e81200dfe06f",
  "SelectedOfferId": "45be1fc0-5437-4643-a607-b8b746a93ce8&yBz1Y9IAAB4Q8AaUg7gzM1RTUUhWcVdES0FBRThNSEEBAPlUPT2ak6dtb2hhbWVkpEtoYWyg1…(9929 chars)",
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "passengersSelectedSeats": {
    "b1ae1ad7-6b53-404b-b4c3-170ab3cbcfaa": {
      "setSegmentsSeats": {
        "33TSQHVqWDKAMP8MHAAAAA==": {
          "cellCode": "9-A",
          "cellId": "9-A~"
        }
      }
    },
    "39dc3b40-37b2-4a2b-acea-8759fac31394": {
      "setSegmentsSeats": {
        "33TSQHVqWDKAMP8MHAAAAA==": {
          "cellCode": "9-C",
          "cellId": "9-C~"
        }
      }
    }
  }
}
```

Response Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "pnr": null,
  "gdsPNR": "JJ47HM",
  "bookingToken": "60ea3771-20a4-4e7a-9bf4-c3c5515019cf&ldkkNjBlYTM3NzEtMjBhNC00ZTdhLTliZjQtYzNjNTUxNTAxOWNmg7hzYTRhMTJ0VFFFdTB3e…(1041 chars)",
  "voidCapability": "None",
  "holdExpirationDate": "2026-12-16T23:59:00+02:00",
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "33TSQHVqWDKAMP8MHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKAMP8MHAAAAA=="
      ]
    }
  },
  "flightSegments": {
    "33TSQHVqWDKAMP8MHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T01:05:00",
      "arrivalDateTime": "2026-12-16T04:15:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "673",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "673",
      "equipment": "738"
    }
  },
  "priceClasses": {
    "33TSQHVqWDKATBZNHAAAAA==?1730056": {
      "priceClassName": "BUSINESS PLATINUM",
      "fareDescription": "NegoFare",
      "rulesAndPenalties": [
        "Business Platinum",
        "Business Platinum",
        "…16 more"
      ]
    },
    "33TSQHVqWDKAfBZNHAAAAA==?1730056": {
      "priceClassName": "BUSINESS PLATINUM",
      "fareDescription": "NegoFare",
      "rulesAndPenalties": [
        "Business Platinum",
        "Business Platinum",
        "…16 more"
      ]
    }
  },
  "baggageDetails": {
    "33TSQHVqWDKATBZNHAAAAA==": {
      "carryOnBaggage": "Check Fare Rule!",
      "checkInBaggage": "2 Pieces"
    },
    "33TSQHVqWDKAfBZNHAAAAA==": {
      "carryOnBaggage": "Check Fare Rule!",
      "checkInBaggage": "1 Pieces"
    }
  },
  "passengersList": {
    "sa4a12tTQEu0wxcKs8vPqg==": {
      "title": "MR",
      "name": {
        "first": "mohamed",
        "middle": "",
        "last": "Khal"
      },
      "birthDate": "1988-02-15T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "sa4a12tTQEu0wxcKs8vPqg==",
      "travelDocument": {
        "name": {
          "first": "mohamed",
          "middle": "",
          "last": "Khal"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00",
        "issuanceDate": "2023-10-01T00:00:00Z",
        "documentNumber": "000005611",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": "EG",
        "birthDate": "1988-02-15T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": "EG",
      "residentCountry": "EG",
      "age": 38
    },
    "eQCjXrsoTgCZtjbjhRPuzw==": {
      "title": "MSTR",
      "name": {
        "first": "Youssef",
        "middle": "",
        "last": "Nabil"
      },
      "birthDate": "2026-01-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "INF",
      "contactRefId": "eQCjXrsoTgCZtjbjhRPuzw==",
      "travelDocument": {
        "name": {
          "first": "Youssef",
          "middle": "",
          "last": "Nabil"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00",
        "issuanceDate": "2023-10-01T00:00:00Z",
        "documentNumber": "000005613",
        "documentType": "Passport",
        "gender": "None",
        "birthCountry": "EG",
        "birthDate": "2026-01-10T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": "sa4a12tTQEu0wxcKs8vPqg==",
      "nationality": "EG",
      "residentCountry": "EG",
      "age": 0
    },
    "Odw7QDeySius6odZ+sMTlA==": {
      "title": "MRS",
      "name": {
        "first": "Ahmed",
        "middle": "",
        "last": "Hassan"
      },
      "birthDate": "1988-03-15T00:00:00",
      "gender": "Female",
      "passengerTypeCode": "ADT",
      "contactRefId": "Odw7QDeySius6odZ+sMTlA==",
      "travelDocument": {
        "name": {
          "first": "Ahmed",
          "middle": "",
          "last": "Hassan"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00",
        "issuanceDate": "2023-10-01T00:00:00Z",
        "documentNumber": "000005612",
        "documentType": "Passport",
        "gender": "Female",
        "birthCountry": "EG",
        "birthDate": "1988-03-15T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": "EG",
      "residentCountry": "EG",
      "age": 38
    }
  },
  "contacts": {
    "sa4a12tTQEu0wxcKs8vPqg==": {
      "email": "qa.galileo@example.com",
      "phone": {
        "type": "Mobile",
        "countryDialingCode": "+20",
        "phoneNumber": "0121574236"
      },
      "address": {
        "line1": "New Cairo",
        "line2": "Floor 8",
        "city": "CAIRO",
        "countryCode": "EG"
      }
    },
    "eQCjXrsoTgCZtjbjhRPuzw==": {
      "email": "qa.galileo@example.com",
      "phone": {
        "type": "Mobile",
        "countryDialingCode": "+20",
        "phoneNumber": "0121574236"
      },
      "address": {
        "line1": "New Cairo",
        "line2": "Floor 8",
        "city": "CAIRO",
        "countryCode": "EG"
      }
    },
    "Odw7QDeySius6odZ+sMTlA==": {
      "email": "qa.galileo@example.com",
      "phone": {
        "type": "Mobile",
        "countryDialingCode": "+20",
        "phoneNumber": "0121574236"
      },
      "address": {
        "line1": "New Cairo",
        "line2": "Floor 8",
        "city": "CAIRO",
        "countryCode": "EG"
      }
    }
  },
  "…": "4 more keys"
}
```

---

<!-- BUG-07 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67450 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67450 · evidence: evidence/BUG-07/ (13 files) · cases: GAL-MST-SR-007, GAL-MST-SR-009 -->

Bug Report
Title: [Galileo][V2][Availability] – seatsAvailable in Availability exceeds the seats that can be selected in SeatMap

Description
Offers were advanced Availability → SelectAvailability → FareConfirm → AddPassengerDetails → SeatMap and the selectable seats (cells with AvailableFree/AvailablePaid in the passenger's list) were counted. seatsAvailable is RBD inventory (capped at 9), so a seat map larger than the count is expected and passes; these cases are flagged because the seat map offers FEWER selectable seats than Availability advertises (worst case: 0 selectable seats). Impact: travellers can buy a fare but cannot select a seat; seat-inclusive Holds fail. 2 test case(s).

Linked master test cases (2): GAL-MST-SR-007 (GAL-AV-SR-06), GAL-MST-SR-009 (GAL-AV-SR-08).
Severity: 2 - High · Priority: 1 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 56c34016-6631-47a1-b6b6-43be8eee36ad) with body: LHR-JFK 2026-12-14, passengers 1 ADT, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 76d50ecd-a28a-418a-be56-130ae6f2274c) with body: availabilityId + responseId f8fa2149-ddc0-4b51-b92b-1754387da14b from the Availability response, bookingClassIds for 1 journey(s) with RBD V → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 7ae77fb8-508f-4de4-84a1-267dfacb5839) with body: ResponseId f8fa2149-ddc0-4b51-b92b-1754387da14b, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 56f05c3c-59d0-437a-868b-840169b9c4e3) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 1 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 0440b4f4-b152-43aa-a7a9-a0131e1e9b0b) with body: ResponseId aa581da7-2ffb-4e07-8310-1add47604e29 (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 200.
6. Observe: Availability seatsAvailable=2; SeatMap 192 seats {"Blocked":113,"Occupied":79} → 0 selectable (free 0, paid 0); passenger seat list 0; zones ECONOMY[ACDEFGHK]. Availability advertises 2 seat(s) but only 0 can be selected.

Actual Result
Availability seatsAvailable=2; SeatMap 192 seats {"Blocked":113,"Occupied":79} → 0 selectable (free 0, paid 0); passenger seat list 0; zones ECONOMY[ACDEFGHK]. Availability advertises 2 seat(s) but only 0 can be selected.

Expected Result
For every offered class: selectable seats in the cabin ≥ min(seatsAvailable, party size); if no seat can be assigned the flight/class should not be offered, or the seat map should explain the restriction.

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_OW_LHR-JFK: CorrelationId 56c34016-6631-47a1-b6b6-43be8eee36ad (echoed in correlationid header) · responseId f8fa2149-ddc0-4b51-b92b-1754387da14b · availabilityId 03a0dfec-7515-4e72-a999-df75f6be4056&x0pj0gA… · HTTP 200 · 2026-11-16T14:07:46.236Z
- SR6_SEL: CorrelationId 76d50ecd-a28a-418a-be56-130ae6f2274c (echoed in correlationid header) · responseId f8fa2149-ddc0-4b51-b92b-1754387da14b · HTTP 200 · 2026-11-16T14:09:16.492Z
- SR6_FC: CorrelationId 7ae77fb8-508f-4de4-84a1-267dfacb5839 (echoed in correlationid header) · responseId aa581da7-2ffb-4e07-8310-1add47604e29 · HTTP 200 · 2026-11-16T14:09:20.708Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "ResponseId": "aa581da7-2ffb-4e07-8310-1add47604e29",
  "SelectedOfferId": "44587f0b-f17b-44d2-be76-20d397fb2a29&yAe0Y9IAAAfJ/1KUgdkkMjU0ZDRmOTQtMGM2ZC00MWQ4LThjNGUtMWE4YTQwNjBhMGRkmpOkT…(2673 chars)"
}
```

Response Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "offerId": "44587f0b-f17b-44d2-be76-20d397fb2a29&yAe0Y9IAAAfJ/1KUgdkkMjU0ZDRmOTQtMGM2ZC00MWQ4LThjNGUtMWE4YTQwNjBhMGRkmpOkT…(2673 chars)",
  "responseId": "aa581da7-2ffb-4e07-8310-1add47604e29",
  "isFareCheckRequired": false,
  "flightSegments": {
    "Xik2OHSqWDKAgm09HAAAAA==": {
      "origin": "LHR",
      "destination": "JFK",
      "departureDateTime": "2026-12-14T09:05:00",
      "arrivalDateTime": "2026-12-14T12:25:00",
      "departureTerminal": "3",
      "arrivalTerminal": "4",
      "flightTime": 500,
      "operatingCarrierCode": "VS",
      "operatingFlightNumber": "3",
      "marketingCarrierCode": "VS",
      "marketingFlightNumber": "3",
      "equipment": "339"
    }
  },
  "passengersDetails": {
    "254d4f94-0c6d-41d8-8c4e-1a8a4060a0dd": {
      "passengerTypeCode": "ADT",
      "name": {
        "first": "Omar",
        "middle": "",
        "last": "Hassan"
      },
      "birthDate": "1985-03-02T00:00:00Z",
      "documentNumber": "A2345601",
      "passengersSeatMapAvailability": {
        "Xik2OHSqWDKAgm09HAAAAA==": {
          "Main": []
        }
      }
    }
  },
  "seatMapDetails": {
    "Xik2OHSqWDKAgm09HAAAAA==": {
      "cabinLayoutsByDeck": {
        "Main": {
          "zones": [
            "{…}"
          ]
        }
      },
      "rows": [
        {
          "rowNumber": 45,
          "deck": "Main",
          "zoneId": "1",
          "cells": [
            "{…}",
            "{…}",
            "…8 more"
          ]
        },
        {
          "rowNumber": 46,
          "deck": "Main",
          "zoneId": "1",
          "cells": [
            "{…}",
            "{…}",
            "…8 more"
          ]
        },
        "…24 more"
      ]
    }
  }
}
```

---

<!-- BUG-08 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67451 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67451 · evidence: evidence/BUG-08/ (17 files) · cases: GAL-MST-CS-002, GAL-MST-CS-003 -->

Bug Report
Title: [Galileo][V2][FareConfirm] – Codeshare operating flight number overwritten with the marketing flight number at FareConfirm

Description
Availability maps codeshares correctly (e.g. marketing AA6930 operated by BA117). After SelectAvailability, FareConfirm (and the downstream SeatMap) report operatingCarrierCode/operatingFlightNumber as the operating carrier combined with the MARKETING number (BA6930), i.e. a flight that does not exist. Impact: wrong operating flight shown to the traveller, check-in/disruption handling and seat-map lookups use the wrong flight. 2 test case(s).

Linked master test cases (2): GAL-MST-CS-002 (GAL-AV-CS-02), GAL-MST-CS-003 (GAL-AV-CS-03).
Severity: 2 - High · Priority: 1 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 56c34016-6631-47a1-b6b6-43be8eee36ad) with body: LHR-JFK 2026-12-14, passengers 1 ADT, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 8578b1f4-57dd-4827-8e7a-76cf41822ffb) with body: availabilityId + responseId f8fa2149-ddc0-4b51-b92b-1754387da14b from the Availability response, bookingClassIds for 1 journey(s) with RBD F → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: b1f9c4a6-08ea-46c2-a9b8-68ad74bb53cb) with body: ResponseId f8fa2149-ddc0-4b51-b92b-1754387da14b, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: fc49d810-1851-4564-b26e-2239523cabd4) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 1 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: dc246867-c4db-44d9-a4eb-377e4e3ecb4a) with body: ResponseId 68056a10-5cb1-4811-821a-76b43543c268 (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 200.
6. Observe: Availability: AA6930 operated by BA117. FareConfirm: operatingCarrierCode/operatingFlightNumber = BA6930; SeatMap shows AA6930/op BA6930. The marketing flight number replaces the real operating number.

Actual Result
Availability: AA6930 operated by BA117. FareConfirm: operatingCarrierCode/operatingFlightNumber = BA6930; SeatMap shows AA6930/op BA6930. The marketing flight number replaces the real operating number.

Expected Result
operatingCarrierCode + operatingFlightNumber in FareConfirm/SeatMap equal the Availability values (BA117).

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- FareConfirm (api/v2/FlightSearch/FareConfirm)

Correlation ID / Trace ID
- CS2_FC: CorrelationId b1f9c4a6-08ea-46c2-a9b8-68ad74bb53cb (echoed in correlationid header) · responseId 68056a10-5cb1-4811-821a-76b43543c268 · HTTP 200 · 2026-11-16T14:09:29.825Z
- AV_OW_LHR-JFK: CorrelationId 56c34016-6631-47a1-b6b6-43be8eee36ad (echoed in correlationid header) · responseId f8fa2149-ddc0-4b51-b92b-1754387da14b · availabilityId 03a0dfec-7515-4e72-a999-df75f6be4056&x0pj0gA… · HTTP 200 · 2026-11-16T14:07:46.236Z
- CS2_SEL: CorrelationId 8578b1f4-57dd-4827-8e7a-76cf41822ffb (echoed in correlationid header) · responseId f8fa2149-ddc0-4b51-b92b-1754387da14b · HTTP 200 · 2026-11-16T14:09:26.340Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "ResponseId": "f8fa2149-ddc0-4b51-b92b-1754387da14b",
  "selectedOfferId": "da0aa33687c14becb7c288c025cb022c&mdkkM2FhMzIxMTctZjA4Zi00ZDg2LWI5NWUtODc0NWI3NWUzYWY5kdwAHbhWbDdRUUhUcVdES0Fhd…(381 chars)"
}
```

Response Payload (Evidence)
```json
{
  "responseId": "68056a10-5cb1-4811-821a-76b43543c268",
  "supplier": "Galileo",
  "journeys": {
    "33TSQHVqWDKAP26HHAAAAA==": {
      "origin": "LHR",
      "destination": "JFK",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKAP26HHAAAAA=="
      ]
    }
  },
  "flightSegments": {
    "33TSQHVqWDKAP26HHAAAAA==": {
      "origin": "LHR",
      "destination": "JFK",
      "departureDateTime": "2026-12-14T08:20:00",
      "arrivalDateTime": "2026-12-14T11:20:00",
      "departureTerminal": "5",
      "arrivalTerminal": "8",
      "flightTime": 480,
      "operatingCarrierCode": "BA",
      "operatingFlightNumber": "6930",
      "marketingCarrierCode": "AA",
      "marketingFlightNumber": "6930",
      "equipment": "777"
    }
  },
  "priceClasses": {
    "33TSQHVqWDKAc26HHAAAAA==?2156500": {
      "priceClassName": "FLAGSHIP FIRST FLEXIBLE",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "Flagship First Flexible",
        "Flight operated by BA",
        "…21 more"
      ]
    }
  },
  "baggageDetails": {
    "33TSQHVqWDKAT26HHAAAAA==?33TSQHVqWDKAP26HHAAAAA==?ADT": {
      "carryOnBaggage": "2P, 56 X 45 X 25 CM, 40 X 30 X 15 CM",
      "checkInBaggage": "3P, BAGGAGE DISCOUNTS MAY APPLY BASED ON FREQUENT FLYER STATUS/ ONLINE CHECKIN/FORM OF PAYMENT/MILITARY/ETC., UPTO70LB/32KG AND UPTO62LI/158LCM"
    }
  },
  "selectedOffer": {
    "offerId": "33TSQHVqWDKAR26HHAAAAA==&yAURY9IAAAeR8C2U2SQzYWEzMjExNy1mMDhmLTRkODYtYjk1ZS04NzQ1Yjc1ZTNhZjmYmbgzM1RTUUhWcVdES…(1761 chars)",
    "offerJourneys": [
      "33TSQHVqWDKAP26HHAAAAA=="
    ],
    "passengerFareBreakdown": [
      {
        "paxTotalAmount": {
          "amount": 54420,
          "currency": "AED"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 6270,
          "currency": "AED"
        },
        "paxBaseAmount": {
          "amount": 48150,
          "currency": "AED"
        },
        "taxesAndFees": [
          {
            "code": "GB",
            "amount": "{…}"
          },
          {
            "code": "UB",
            "amount": "{…}"
          },
          "…8 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "33TSQHVqWDKAP26HHAAAAA==",
            "priceClassRefId": "33TSQHVqWDKAc26HHAAAAA==?2156500",
            "baggageDetailsRefId": "33TSQHVqWDKAT26HHAAAAA==?33TSQHVqWDKAP26HHAAAAA==?ADT",
            "cabinCode": "FirstClass",
            "rbd": "F"
          }
        ],
        "discount": null
      }
    ],
    "priceDetails": {
      "totalAmount": {
        "amount": 54420,
        "currency": "AED"
      },
      "totalTaxAmount": {
        "amount": 6270,
        "currency": "AED"
      },
      "totalBaseAmount": {
        "amount": 48150,
        "currency": "AED"
      },
      "taxesAndFees": [
        {
          "code": "GB",
          "amount": {
            "amount": 1200,
            "currency": "AED"
          }
        },
        {
          "code": "UB",
          "amount": {
            "amount": 250,
            "currency": "AED"
          }
        },
        "…6 more"
      ],
      "discount": null
    },
    "refundability": "FullyRefundable",
    "haveBundles": false,
    "canBeHeld": true,
    "isDealCodeApplied": false,
    "appliedDealCode": "",
    "isPromoted": false,
    "appliedPromotionCode": "",
    "isAncillaryRequired": false,
    "offerHasAncillary": true,
    "offerHasSeat": false,
    "…": "5 more keys"
  }
}
```

---

<!-- BUG-09 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67452 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67452 · evidence: evidence/BUG-09/ (31 files) · cases: GAL-MST-SR-016, GAL-MST-SR-017, GAL-MST-CS-005, GAL-MST-CS-006, GAL-MST-CS-007 -->

Bug Report
Title: [Galileo][V2][Availability] – Offers returned by Availability cannot be priced at FareConfirm (NO VALID FARE / NO VALIDATING CARRIER)

Description
Several journeys/classes returned by Availability (mostly codeshares such as MH4770 op SV, SQ6043 op MS, QF8011 op EK, and some classes such as B6 C / VS N) select successfully but FareConfirm fails with HTTP 409 NDC-INT-UNC-Z9999 ('NO VALID FARE FOR INPUT CRITERIA', 'NO VALIDATING CARRIER FOUND', 'NO PLATING CARRIER FOUND'). The flow is blocked before AddPassengerDetails/SeatMap. Availability does not pre-filter inventory that the EGY credentials cannot ticket. 5 test case(s) blocked.

Linked master test cases (5): GAL-MST-SR-016 (GAL-AV-SR-15a), GAL-MST-SR-017 (GAL-AV-SR-15b), GAL-MST-CS-005 (GAL-AV-CS-05), GAL-MST-CS-006 (GAL-AV-CS-06), GAL-MST-CS-007 (GAL-AV-CS-07).
Severity: 2 - High · Priority: 1 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 56c34016-6631-47a1-b6b6-43be8eee36ad) with body: LHR-JFK 2026-12-14, passengers 1 ADT, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ef4b7602-7bc5-4b54-a5c7-99ab76703b96) with body: availabilityId + responseId f8fa2149-ddc0-4b51-b92b-1754387da14b from the Availability response, bookingClassIds for 1 journey(s) with RBD C → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 7a091aea-f413-453f-a913-f6e10f7dabcc) with body: ResponseId f8fa2149-ddc0-4b51-b92b-1754387da14b, selectedOfferId = SelectAvailability offerId → HTTP 409.
4. Observe: Chain stopped: SelectAvailability 200 → FareConfirm 409 NDC-INT-UNC-Z9999 [{"Name":"3037","Value":"No availability on chosen flights. - NO PLATING CARRIER FOUND-ET

Actual Result
Chain stopped: SelectAvailability 200 → FareConfirm 409 NDC-INT-UNC-Z9999 [{"Name":"3037","Value":"No availability on chosen flights. - NO PLATING CARRIER FOUND-ET

Expected Result
Availability returns only bookable/priceable inventory for the credentials used (or flags it), and FareConfirm errors are classified (e.g. 422 NDC-INT-FARE-NO_FARE).

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_OW_LHR-JFK: CorrelationId 56c34016-6631-47a1-b6b6-43be8eee36ad (echoed in correlationid header) · responseId f8fa2149-ddc0-4b51-b92b-1754387da14b · availabilityId 03a0dfec-7515-4e72-a999-df75f6be4056&x0pj0gA… · HTTP 200 · 2026-11-16T14:07:46.236Z
- SR8_SEL: CorrelationId ef4b7602-7bc5-4b54-a5c7-99ab76703b96 (echoed in correlationid header) · responseId f8fa2149-ddc0-4b51-b92b-1754387da14b · HTTP 200 · 2026-11-16T14:09:23.932Z
- SR8_FC: CorrelationId 7a091aea-f413-453f-a913-f6e10f7dabcc (echoed in correlationid header) · TransactionId 7a091aea-f413-453f-a913-f6e10f7dabcc · HTTP 409 · 2026-11-16T14:09:25.337Z
- SR9_FC: CorrelationId e4120838-f2c4-4185-b7eb-2373bc21a7c8 (echoed in correlationid header) · TransactionId e4120838-f2c4-4185-b7eb-2373bc21a7c8 · HTTP 409 · 2026-11-16T14:09:25.839Z
- CS1_FC: CorrelationId 7fcc39e1-6f65-4785-9ce0-45bf9c521ebc (echoed in correlationid header) · TransactionId 7fcc39e1-6f65-4785-9ce0-45bf9c521ebc · HTTP 409 · 2026-11-16T14:09:27.838Z
- CS3_FC: CorrelationId 672c589c-da84-4a34-895e-135d1b4474c0 (echoed in correlationid header) · TransactionId 672c589c-da84-4a34-895e-135d1b4474c0 · HTTP 409 · 2026-11-16T14:09:31.959Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "ResponseId": "f8fa2149-ddc0-4b51-b92b-1754387da14b",
  "selectedOfferId": "88b23bea35734af5a9a16e810b7a0629&mdkkM2FhMzIxMTctZjA4Zi00ZDg2LWI5NWUtODc0NWI3NWUzYWY5kdwAHbhWbDdRUUhUcVdES0FXd…(357 chars)"
}
```

Response Payload (Evidence)
```json
{
  "Status": 409,
  "TransactionId": "7a091aea-f413-453f-a913-f6e10f7dabcc",
  "ErrorCode": "NDC-INT-UNC-Z9999",
  "ErrorMessage": "NDC-INT-UNC-Z9999",
  "Context": [
    {
      "Name": "3037",
      "Value": "No availability on chosen flights. - NO PLATING CARRIER FOUND-ET INTERLINE AGREEMENT"
    }
  ],
  "OriginalSupplierRequest": "<raw Galileo SOAP, 1735 chars, contains TargetBranch=\"***masked******\"> <SOAP-ENV:Envelope xmlns:com=\"http://www.travelport.com/schema/common_v52_0\" xmlns:air=\"http://www.travelport.com/schema/air_v52_0\" xmlns:SOAP-ENV=\"http://schemas.xmlsoap.org/soap/envelope/\"> <SOAP-ENV:Header /> <SOAP-ENV:Body> <air:AirPriceReq TraceId=\"…\" Aut…",
  "OriginalSupplierResponse": "<raw Galileo SOAP, 777 chars> <SOAP:Envelope xmlns:SOAP=\"http://schemas.xmlsoap.org/soap/envelope/\"><SOAP:Body><SOAP:Fault><faultcode>Server.Business</faultcode><faultstring>NO PLATING CARRIER FOUND-ET INTERLINE AGREEMENT</faultstring><detail><common_v52_0:ErrorInfo xmlns:common_v52_0=\"htt…"
}
```

---

<!-- BUG-10 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67453 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67453 · evidence: evidence/BUG-10/ (15 files) · cases: GAL-MST-MC-011, GAL-MST-MC-029, GAL-MST-PT-004, GAL-MST-AV-034, GAL-MST-AV-042, GAL-MST-AV-048, GAL-MST-AV-052, GAL-MST-AV-057, GAL-MST-PG-009, GAL-MST-PG-019, GAL-MST-PG-024, GAL-MST-PG-027, GAL-MST-PG-030, GAL-MST-PG-031, GAL-MST-HR-006, GAL-MST-HR-019, GAL-MST-HR-022, GAL-MST-SEC-005, GAL-MST-SEC-007 -->

Bug Report
Title: [Galileo][V2][Availability] – Error responses expose raw Galileo SOAP (OriginalSupplierRequest/Response incl. TargetBranch)

Description
Error bodies include OriginalSupplierRequest and OriginalSupplierResponse with the complete Travelport uAPI SOAP envelopes, including configuration values (TargetBranch, ProviderCode, AuthorizedBy placeholder, TraceId/booking tokens). This is returned to any API consumer, not only in debug mode. Impact: information disclosure of supplier configuration and internal tokens; large payloads. Found in 19 test cases.

Linked master test cases (19): GAL-MST-MC-011 (TC-AVAIL-EDGE-23), GAL-MST-MC-029 (GAL-AV-MC-29), GAL-MST-PT-004 (TC-FC-003), GAL-MST-AV-034 (TC-AVAIL-NEG-14), GAL-MST-AV-042 (TC-AVAIL-NEG-22), GAL-MST-AV-048 (TC-AVAIL-BND-02), GAL-MST-AV-052 (TC-AVAIL-EDGE-01), GAL-MST-AV-057 (TC-AVAIL-EDGE-06), GAL-MST-PG-009 (TC-NEXTAVAIL-VAL-06), GAL-MST-PG-019 (TC-NEXTAVAIL-NEG-10), GAL-MST-PG-024 (TC-NEXTAVAIL-SEC-03), GAL-MST-PG-027 (TC-NEXTAVAIL-EDGE-02), GAL-MST-PG-030 (TC-NEXTAVAIL-EDGE-05), GAL-MST-PG-031 (TC-NEXTAVAIL-EDGE-06), GAL-MST-HR-006 (TC-FLOW-V2-GALBOOK-14), GAL-MST-HR-019 (TC-RET-003), GAL-MST-HR-022 (TC-CAN-002), GAL-MST-SEC-005 (TC-AVAIL-SEC-05), GAL-MST-SEC-007 (TC-AVAIL-SEC-07).
Severity: 2 - High · Priority: 1 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 8db40576-5887-4e5b-a2eb-1509b4a8815b) with body: CAI-JED 2026-12-16 / JED-CAI 2027-12-11, passengers 1 ADT, supplier Galileo, credentialsSelector EGY → HTTP 409.
2. Observe: RT return +360 days (2027-12-11) → HTTP 409 NDC-INT-UNC-Z9999 'REQUESTED DATE OUTSIDE SYSTEM RANGE - REQUESTED DATE OUTSIDE SYSTEM RANGE' (3017 ms). ISSUES: RT return +360 days (2027-12-11): raw supplier/internal payload in the error body

Actual Result
RT return +360 days (2027-12-11) → HTTP 409 NDC-INT-UNC-Z9999 'REQUESTED DATE OUTSIDE SYSTEM RANGE - REQUESTED DATE OUTSIDE SYSTEM RANGE' (3017 ms). ISSUES: RT return +360 days (2027-12-11): raw supplier/internal payload in the error body

Expected Result
Client-facing errors contain only the classified errorCode, errorMessage and TransactionId; raw supplier payloads are logged server-side only (or returned exclusively when isDebug=true for authorised clients).

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_EDGE_23_1: CorrelationId 8db40576-5887-4e5b-a2eb-1509b4a8815b (echoed in correlationid header) · TransactionId 8db40576-5887-4e5b-a2eb-1509b4a8815b · HTTP 409 · 2026-11-16T14:16:54.562Z
- AV_EDGE_far_future_400d: CorrelationId e3f1e041-5b0d-467d-aaca-319464657656 (echoed in correlationid header) · TransactionId e3f1e041-5b0d-467d-aaca-319464657656 · HTTP 409 · 2026-11-16T14:08:40.343Z
- FC_MIXED: CorrelationId 6bfb18f1-0288-491f-b36e-7ff4224cff16 (echoed in correlationid header) · TransactionId 6bfb18f1-0288-491f-b36e-7ff4224cff16 · HTTP 409 · 2026-11-16T14:19:11.124Z
- AV_NEG_14_1: CorrelationId cb8636c2-0d32-4347-b126-80fdf1565b72 (echoed in correlationid header) · TransactionId cb8636c2-0d32-4347-b126-80fdf1565b72 · HTTP 409 · 2026-11-16T14:15:58.107Z
- AV_NEG_22_1: CorrelationId 2204a9f7-d830-4bcb-a8ce-9b23871d3a05 (echoed in correlationid header) · TransactionId 2204a9f7-d830-4bcb-a8ce-9b23871d3a05 · HTTP 409 · 2026-11-16T14:15:59.934Z
- AV_BND_02_1: CorrelationId 15020fd3-4891-4381-bc43-735d5e1764b1 (echoed in correlationid header) · TransactionId 15020fd3-4891-4381-bc43-735d5e1764b1 · HTTP 409 · 2026-11-16T14:16:00.213Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "searchCriteria": [
    {
      "origin": "CAI",
      "destination": "JED",
      "date": "2026-12-16T00:00:00Z"
    },
    {
      "origin": "JED",
      "destination": "CAI",
      "date": "2027-12-11T00:00:00Z"
    }
  ],
  "passengers": [
    {
      "passengerTypeCode": "ADT",
      "count": 1
    }
  ],
  "isDebug": false
}
```

Response Payload (Evidence)
```json
{
  "Status": 409,
  "TransactionId": "8db40576-5887-4e5b-a2eb-1509b4a8815b",
  "ErrorCode": "NDC-INT-UNC-Z9999",
  "ErrorMessage": "NDC-INT-UNC-Z9999",
  "Context": [
    {
      "Name": "-1",
      "Value": "REQUESTED DATE OUTSIDE SYSTEM RANGE - REQUESTED DATE OUTSIDE SYSTEM RANGE"
    }
  ],
  "OriginalSupplierRequest": "<raw Galileo SOAP, 1469 chars, contains TargetBranch=\"***masked******\"> <SOAP-ENV:Envelope xmlns:com=\"http://www.travelport.com/schema/common_v52_0\" xmlns:air=\"http://www.travelport.com/schema/air_v52_0\" xmlns:SOAP-ENV=\"http://schemas.xmlsoap.org/soap/envelope/\"> <SOAP-ENV:Header /> <SOAP-ENV:Body> <air:AvailabilitySearchReq Trace…",
  "OriginalSupplierResponse": "<raw Galileo SOAP, 771 chars> <SOAP:Envelope xmlns:SOAP=\"http://schemas.xmlsoap.org/soap/envelope/\"><SOAP:Body><SOAP:Fault><faultcode>Server.System</faultcode><faultstring>REQUESTED DATE OUTSIDE SYSTEM RANGE</faultstring><detail><common_v52_0:ErrorInfo xmlns:common_v52_0=\"http://www.travel…"
}
```

---

<!-- BUG-11 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67454 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67454 · evidence: evidence/BUG-11/ (29 files) · cases: GAL-MST-SR-013 -->

Bug Report
Title: [Galileo][V2][SeatMap] – SeatMap labels Business and First cabins as ECONOMY in cabinLayoutsByDeck

Description
When a Business (J/C/Z) or First (F) class offer is taken to SeatMap, cabinLayoutsByDeck.*.zones[].cabinClass is 'ECONOMY' for every zone although the seats shown are the premium cabin. Impact: UI renders premium seat maps as economy; cabin-based seat filtering breaks. 1 test case(s).

Linked master test cases (1): GAL-MST-SR-013 (GAL-AV-SR-12).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 55e9da4d-0c10-4e41-b84f-d444763d9b6c) with body: CAI-JED 2026-12-10, passengers 1 ADT, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 39c8265d-c2c8-440a-b8b9-d41b570c4397) with body: CAI-DXB 2026-12-12, passengers 1 ADT, supplier Galileo, credentialsSelector EGY → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 260aa07a-3f69-46be-b082-e36dfe122ff5) with body: CAI-JFK 2026-12-13, passengers 1 ADT, supplier Galileo, credentialsSelector EGY → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 89b1bd7d-47ee-4017-8799-de0d2ccdad5a) with body: availabilityId + responseId 22800271-8253-4ffa-b285-aeb10e8c12d5 from the Availability response, bookingClassIds for 1 journey(s) with RBD Z → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 5d7eb930-b24b-4da0-ad43-eedbd4645530) with body: availabilityId + responseId cbec74d2-c0d7-4652-9d1a-6bfcc6fc145e from the Availability response, bookingClassIds for 1 journey(s) with RBD J → HTTP 200.
6. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 4d45e153-4402-4aba-aa4c-39e2c67b2e76) with body: ResponseId cbec74d2-c0d7-4652-9d1a-6bfcc6fc145e, selectedOfferId = SelectAvailability offerId → HTTP 200.
7. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 3fe24eb5-0ef7-408b-bad4-49c22809bcbf) with body: ResponseId 22800271-8253-4ffa-b285-aeb10e8c12d5, selectedOfferId = SelectAvailability offerId → HTTP 200.
8. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 8da894a8-5402-4a81-863e-e38a26b03ef8) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 1 passenger(s) with passport and contact → HTTP 200.
9. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 8d6f5e3b-9fc6-448d-bc40-c84f3332c506) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 1 passenger(s) with passport and contact → HTTP 200.
10. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 75a348e0-e290-44c4-bf47-9027bf9c9b0a) with body: ResponseId 5e89705c-f9f4-45d3-9d44-edd319db976f (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 200.
11. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 663b7f6f-82ef-487e-8d6d-8d17b059e839) with body: ResponseId 21d55741-030f-4f86-82f5-525b3c17ecca (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 200.
12. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 4af5f6a7-25d1-4d49-9863-10974ff30d77) with body: availabilityId + responseId df5d00ce-97d0-464c-a377-5402b4b92f45 from the Availability response, bookingClassIds for 1 journey(s) with RBD J → HTTP 200.
13. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 515cf1d5-544d-4faa-bceb-769d05d6acf7) with body: ResponseId df5d00ce-97d0-464c-a377-5402b4b92f45, selectedOfferId = SelectAvailability offerId → HTTP 200.
14. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: f1ab085b-02eb-4bc3-b870-49f780aa8f4f) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 1 passenger(s) with passport and contact → HTTP 200.
15. Observe: 9 of 9 premium-cabin seat maps label every zone ECONOMY: MS985 BUSINESS → ECONOMY[ADGK]; MS901 BUSINESS → ECONOMY[ACHK]; MS673 BUSINESS → ECONOMY[ACHK]; EK1 FIRST → ECONOMY[ABCDEFGHJK]; AA6930 FIRST → ECONOMY[AEFK]; TK691 BUSINESS → ECONOMY[ABEF]; TK1 BUSINESS → ECONOMY[ABDEGJK]; MS9274 BUSINESS → ECONOMY[ABCDEF]; LX18 FIRST → ECONOMY[ADGK]

Actual Result
9 of 9 premium-cabin seat maps label every zone ECONOMY: MS985 BUSINESS → ECONOMY[ADGK]; MS901 BUSINESS → ECONOMY[ACHK]; MS673 BUSINESS → ECONOMY[ACHK]; EK1 FIRST → ECONOMY[ABCDEFGHJK]; AA6930 FIRST → ECONOMY[AEFK]; TK691 BUSINESS → ECONOMY[ABEF]; TK1 BUSINESS → ECONOMY[ABDEGJK]; MS9274 BUSINESS → ECONOMY[ABCDEF]; LX18 FIRST → ECONOMY[ADGK]

Expected Result
cabinClass reflects the real cabin (BUSINESS / FIRST / PREMIUM_ECONOMY / ECONOMY).

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- SeatMap (api/v2/SeatMap/Seat)

Correlation ID / Trace ID
- SR2_SEAT: CorrelationId 75a348e0-e290-44c4-bf47-9027bf9c9b0a (echoed in correlationid header) · responseId 8010fed7-c7d2-41fc-a43b-f4b2282ea9df · HTTP 200 · 2026-11-16T14:09:13.440Z
- SR3_SEAT: CorrelationId 663b7f6f-82ef-487e-8d6d-8d17b059e839 (echoed in correlationid header) · responseId 91dd6b5f-7d17-408c-bc0b-bbf86d5a3cda · HTTP 200 · 2026-11-16T14:09:13.729Z
- SR4_SEAT: CorrelationId da7104e3-7794-4b4b-9ca9-3297de64a771 (echoed in correlationid header) · responseId f70cd9d5-fdba-4a99-8444-79f0e69a4a2d · HTTP 200 · 2026-11-16T14:09:23.419Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "ResponseId": "5e89705c-f9f4-45d3-9d44-edd319db976f",
  "SelectedOfferId": "de6747f0-7279-47ef-8f29-7caba92ed198&yBNUY9IAABNw8AaUgbhYaWsyT0hTcVdES0FiWXc5SEEBAPjLPT2ak6RPbWFypkhhc3NhbqDW/…(6641 chars)"
}
```

Response Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "offerId": "072d7a2e-f72d-4134-8a3e-0d272194f13b&yBPhY9IAABPo8AaUgbhYaWsyT0hTcVdES0FiWXc5SEEBAPH///////////////+YPT2ak6RPb…(6829 chars)",
  "responseId": "8010fed7-c7d2-41fc-a43b-f4b2282ea9df",
  "isFareCheckRequired": false,
  "flightSegments": {
    "Xik2OHSqWDKA2hx9HAAAAA==": {
      "origin": "CAI",
      "destination": "JFK",
      "departureDateTime": "2026-12-13T05:15:00",
      "arrivalDateTime": "2026-12-13T10:15:00",
      "departureTerminal": "3",
      "arrivalTerminal": "1",
      "flightTime": 720,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "985",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "985",
      "equipment": "359"
    }
  },
  "passengersDetails": {
    "f87865d5-f7cd-4d09-8329-0138c93a80db": {
      "passengerTypeCode": "ADT",
      "name": {
        "first": "Omar",
        "middle": "",
        "last": "Hassan"
      },
      "birthDate": "1985-03-02T00:00:00Z",
      "documentNumber": "A2345601",
      "passengersSeatMapAvailability": {
        "Xik2OHSqWDKA2hx9HAAAAA==": {
          "Main": [
            "11-A",
            "12-A",
            "…9 more"
          ]
        }
      }
    }
  },
  "seatMapDetails": {
    "Xik2OHSqWDKA2hx9HAAAAA==": {
      "cabinLayoutsByDeck": {
        "Main": {
          "zones": [
            "{…}"
          ]
        }
      },
      "rows": [
        {
          "rowNumber": 8,
          "deck": "Main",
          "zoneId": "1",
          "cells": [
            "{…}",
            "{…}",
            "…4 more"
          ]
        },
        {
          "rowNumber": 9,
          "deck": "Main",
          "zoneId": "1",
          "cells": [
            "{…}",
            "{…}",
            "…4 more"
          ]
        },
        "…6 more"
      ]
    }
  }
}
```

---

<!-- BUG-12 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67455 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67455 · evidence: evidence/BUG-12/ (13 files) · cases: GAL-MST-PT-009 -->

Bug Report
Title: [Galileo][V2][FareConfirm] – Penalty amounts (CancelFee/ChangeFee) are listed inside passenger taxesAndFees

Description
In FareConfirm passengerFareBreakdown[].taxesAndFees contains CancelFee/ChangeFee entries next to real taxes, so the list no longer sums to paxTotalTaxAmount (base + paxTotalTaxAmount = paxTotalAmount still holds). Some entries also carry an empty currency. Impact: clients summing the list overstate taxes; penalties are displayed as taxes. 1 test case(s).

Linked master test cases (1): GAL-MST-PT-009 (GAL-AV-PT-03).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 55e9da4d-0c10-4e41-b84f-d444763d9b6c) with body: CAI-JED 2026-12-10, passengers 1 ADT, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 260aa07a-3f69-46be-b082-e36dfe122ff5) with body: CAI-JFK 2026-12-13, passengers 1 ADT, supplier Galileo, credentialsSelector EGY → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 5d7eb930-b24b-4da0-ad43-eedbd4645530) with body: availabilityId + responseId cbec74d2-c0d7-4652-9d1a-6bfcc6fc145e from the Availability response, bookingClassIds for 1 journey(s) with RBD J → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 75d9ce0f-7cdc-4c8c-ac26-ec838704cdfa) with body: availabilityId + responseId df5d00ce-97d0-464c-a377-5402b4b92f45 from the Availability response, bookingClassIds for 1 journey(s) with RBD T → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 4d45e153-4402-4aba-aa4c-39e2c67b2e76) with body: ResponseId cbec74d2-c0d7-4652-9d1a-6bfcc6fc145e, selectedOfferId = SelectAvailability offerId → HTTP 200.
6. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: f1cfd760-d5fc-4a77-a827-7fd89f18e38d) with body: ResponseId df5d00ce-97d0-464c-a377-5402b4b92f45, selectedOfferId = SelectAvailability offerId → HTTP 200.
7. Observe: 6 passenger tax lists include CancelFee/ChangeFee penalty entries so the list does not sum to paxTotalTaxAmount (e.g. SR1: ADT: taxesAndFees list sums 870 vs paxTotalTaxAmount 560 (list includes penalty entries CancelFee=170,ChangeFee=140); SR2: ADT: taxesAndFees list sums 2170 vs paxTotalTaxAmount 1800 (list includes penalty entries CancelFee=200,ChangeFee=170)); 7 offers contain amounts with an empty currency.

Actual Result
6 passenger tax lists include CancelFee/ChangeFee penalty entries so the list does not sum to paxTotalTaxAmount (e.g. SR1: ADT: taxesAndFees list sums 870 vs paxTotalTaxAmount 560 (list includes penalty entries CancelFee=170,ChangeFee=140); SR2: ADT: taxesAndFees list sums 2170 vs paxTotalTaxAmount 1800 (list includes penalty entries CancelFee=200,ChangeFee=170)); 7 offers contain amounts with an empty currency.

Expected Result
taxesAndFees contains only taxes/fees that are part of paxTotalTaxAmount; penalties are exposed in a separate penalties/fareRules structure; every amount has a currency.

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- FareConfirm (api/v2/FlightSearch/FareConfirm)

Correlation ID / Trace ID
- SR1_FC: CorrelationId f1cfd760-d5fc-4a77-a827-7fd89f18e38d (echoed in correlationid header) · responseId 172dba1e-865a-471f-900b-5641d0e42253 · HTTP 200 · 2026-11-16T14:09:11.535Z
- SR2_FC: CorrelationId 4d45e153-4402-4aba-aa4c-39e2c67b2e76 (echoed in correlationid header) · responseId 5e89705c-f9f4-45d3-9d44-edd319db976f · HTTP 200 · 2026-11-16T14:09:09.605Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "ResponseId": "df5d00ce-97d0-464c-a377-5402b4b92f45",
  "selectedOfferId": "6e10d0d18b944291a97e8a04ee89db8f&mdkkM2FmOGY5MmUtMjA3ZS00MmMxLTkzN2ItYzNkNTc2YjcwZmYwkdwAHbhYaWsyT0hTcVdES0EyM…(357 chars)"
}
```

Response Payload (Evidence)
```json
{
  "responseId": "172dba1e-865a-471f-900b-5641d0e42253",
  "supplier": "Galileo",
  "journeys": {
    "33TSQHVqWDKA3jyHHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKA3jyHHAAAAA=="
      ]
    }
  },
  "flightSegments": {
    "33TSQHVqWDKA3jyHHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-10T07:10:00",
      "arrivalDateTime": "2026-12-10T10:25:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 135,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "661",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "661",
      "equipment": "330"
    }
  },
  "priceClasses": {
    "33TSQHVqWDKAHkyHHAAAAA==?1730062": {
      "priceClassName": "ECONOMY BEST BUY",
      "fareDescription": "PrivateFare",
      "rulesAndPenalties": [
        "Economy Best Buy",
        "Economy Best Buy",
        "…12 more"
      ]
    }
  },
  "baggageDetails": {
    "33TSQHVqWDKA7jyHHAAAAA==?33TSQHVqWDKA3jyHHAAAAA==?ADT": {
      "carryOnBaggage": "1P, CARRYON HAND BAGGAGE ALLOWANCE",
      "checkInBaggage": "1P, BAGGAGE DISCOUNTS MAY APPLY BASED ON FREQUENT FLYER STATUS/ ONLINE CHECKIN/FORM OF PAYMENT/MILITARY/ETC., UPTO50LB/23KG, UPTO50LB/23KG AND UPTO62LI/158LCM"
    }
  },
  "selectedOffer": {
    "offerId": "33TSQHVqWDKA5jyHHAAAAA==&yA15Y9IAACjB8C2U2SQzYWY4ZjkyZS0yMDdlLTQyYzEtOTM3Yi1jM2Q1NzZiNzBmZjCYmbgzM1RTUUhWcVdES…(4629 chars)",
    "offerJourneys": [
      "33TSQHVqWDKA3jyHHAAAAA=="
    ],
    "passengerFareBreakdown": [
      {
        "paxTotalAmount": {
          "amount": 750,
          "currency": "AED"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 560,
          "currency": "AED"
        },
        "paxBaseAmount": {
          "amount": 190,
          "currency": "AED"
        },
        "taxesAndFees": [
          {
            "code": "EG",
            "amount": "{…}"
          },
          {
            "code": "EQ",
            "amount": "{…}"
          },
          "…11 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "33TSQHVqWDKA3jyHHAAAAA==",
            "priceClassRefId": "33TSQHVqWDKAHkyHHAAAAA==?1730062",
            "baggageDetailsRefId": "33TSQHVqWDKA7jyHHAAAAA==?33TSQHVqWDKA3jyHHAAAAA==?ADT",
            "cabinCode": "Economy",
            "rbd": "T"
          }
        ],
        "discount": null
      }
    ],
    "priceDetails": {
      "totalAmount": {
        "amount": 750,
        "currency": "AED"
      },
      "totalTaxAmount": {
        "amount": 560,
        "currency": "AED"
      },
      "totalBaseAmount": {
        "amount": 190,
        "currency": "AED"
      },
      "taxesAndFees": [
        {
          "code": "EG",
          "amount": {
            "amount": 10,
            "currency": "AED"
          }
        },
        {
          "code": "EQ",
          "amount": {
            "amount": 10,
            "currency": "AED"
          }
        },
        "…9 more"
      ],
      "discount": null
    },
    "refundability": "PartiallyRefundable",
    "haveBundles": false,
    "canBeHeld": true,
    "isDealCodeApplied": false,
    "appliedDealCode": "",
    "isPromoted": false,
    "appliedPromotionCode": "",
    "isAncillaryRequired": false,
    "offerHasAncillary": true,
    "offerHasSeat": false,
    "…": "5 more keys"
  }
}
```

---

<!-- BUG-13 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #66468 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/66468 · evidence: evidence/BUG-13/ (33 files) · cases: GAL-MST-PT-004, GAL-MST-PG-030, GAL-MST-PS-020, GAL-MST-HR-006, GAL-MST-HR-019, GAL-MST-HR-022, GAL-MST-AV-034, GAL-MST-AV-042, GAL-MST-MC-011, GAL-MST-MC-029, GAL-MST-AV-048, GAL-MST-AV-052, GAL-MST-AV-057 -->

Bug Report
Title: [Galileo][V2][FareConfirm] – Supplier and business errors returned as HTTP 409 with unclassified code NDC-INT-UNC-Z9999

Description
Whenever Galileo returns an error (no fare, unknown airport, date outside the GDS range, expired ids, cancelled PNR, paging timeout) the Common Interface maps it to HTTP 409 with ErrorCode 'NDC-INT-UNC-Z9999' and ErrorMessage equal to the code itself; the useful text is only in Context[].Value. 409 (Conflict) is semantically wrong for validation, not-found and timeout cases, and clients cannot branch on a stable error code. Affects 13 test cases.

Linked master test cases (13): GAL-MST-PT-004 (TC-FC-003), GAL-MST-PG-030 (TC-NEXTAVAIL-EDGE-05), GAL-MST-PS-020 (TC-SEAT-005), GAL-MST-HR-006 (TC-FLOW-V2-GALBOOK-14), GAL-MST-HR-019 (TC-RET-003), GAL-MST-HR-022 (TC-CAN-002), GAL-MST-AV-034 (TC-AVAIL-NEG-14), GAL-MST-AV-042 (TC-AVAIL-NEG-22), GAL-MST-MC-011 (TC-AVAIL-EDGE-23), GAL-MST-MC-029 (GAL-AV-MC-29), GAL-MST-AV-048 (TC-AVAIL-BND-02), GAL-MST-AV-052 (TC-AVAIL-EDGE-01), GAL-MST-AV-057 (TC-AVAIL-EDGE-06).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 864e12fb-beeb-43ee-ac43-47b9c0fe2df2) with body: CAI-JED 2026-12-16 / JED-CAI 2026-12-23, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 3708a153-6297-4a83-b7db-f69464bde572) with body: availabilityId + responseId fbb662f4-82a5-411b-a3af-6cf75c9ba23f from the Availability response, bookingClassIds for 2 journey(s) with RBD F/C → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 6bfb18f1-0288-491f-b36e-7ff4224cff16) with body: ResponseId fbb662f4-82a5-411b-a3af-6cf75c9ba23f, selectedOfferId = SelectAvailability offerId → HTTP 409.
4. Observe: MH4770 out / MS644 back → HTTP 409 NDC-INT-UNC-Z9999 'NO VALID FARE FOR INPUT CRITERIA - NO VALID FARE FOR INPUT CRITERIA' (1901 ms). ISSUES: MH4770 out / MS644 back: raw supplier/internal payload in the error body

Actual Result
MH4770 out / MS644 back → HTTP 409 NDC-INT-UNC-Z9999 'NO VALID FARE FOR INPUT CRITERIA - NO VALID FARE FOR INPUT CRITERIA' (1901 ms). ISSUES: MH4770 out / MS644 back: raw supplier/internal payload in the error body

Expected Result
Specific HTTP status per cause (400 invalid input, 404 not found / expired ids, 422 no fare, 504 supplier timeout) with a classified errorCode (NDC-INT-…) and a human-readable errorMessage.

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- FareConfirm (api/v2/FlightSearch/FareConfirm)

Correlation ID / Trace ID
- FC_MIXED_SEL: CorrelationId 3708a153-6297-4a83-b7db-f69464bde572 (echoed in correlationid header) · responseId fbb662f4-82a5-411b-a3af-6cf75c9ba23f · HTTP 200 · 2026-11-16T14:19:09.221Z
- FC_MIXED: CorrelationId 6bfb18f1-0288-491f-b36e-7ff4224cff16 (echoed in correlationid header) · TransactionId 6bfb18f1-0288-491f-b36e-7ff4224cff16 · HTTP 409 · 2026-11-16T14:19:11.124Z
- NX_EDGE_05_1: CorrelationId 9102cb5c-88b8-4b38-8122-2575b18e06f1 (echoed in correlationid header) · TransactionId 9102cb5c-88b8-4b38-8122-2575b18e06f1 · HTTP 409 · 2026-11-16T14:18:44.164Z
- SEAT_005: CorrelationId 90dda8e0-bfbb-4519-9dee-6ecc810f5b3d (echoed in correlationid header) · TransactionId 90dda8e0-bfbb-4519-9dee-6ecc810f5b3d · HTTP 409 · 2026-11-16T14:19:16.482Z
- H2_HF_CANCEL: CorrelationId 622aa243-3e11-41e8-a7ad-323f1f4adb80 (echoed in correlationid header) · TransactionId 622aa243-3e11-41e8-a7ad-323f1f4adb80 · HTTP 409 · 2026-11-16T14:26:04.402Z
- H2_HF_RET_AFTER_CANCEL: CorrelationId 82e50992-17f7-43d0-9bda-c21e2ed54a37 (echoed in correlationid header) · TransactionId 82e50992-17f7-43d0-9bda-c21e2ed54a37 · HTTP 409 · 2026-11-16T14:27:41.359Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "ResponseId": "fbb662f4-82a5-411b-a3af-6cf75c9ba23f",
  "selectedOfferId": "c371bd67efe64d0e9c0d03c710346837&mdkkYWY5ZjcxZTUtYTFiMi00NGU5LWE0ZjAtM2ExNjEyNWI0MGNmktwAHbhWbDdRUUhUcVdES0FBV…(665 chars)"
}
```

Response Payload (Evidence)
```json
{
  "Status": 409,
  "TransactionId": "6bfb18f1-0288-491f-b36e-7ff4224cff16",
  "ErrorCode": "NDC-INT-UNC-Z9999",
  "ErrorMessage": "NDC-INT-UNC-Z9999",
  "Context": [
    {
      "Name": "4522",
      "Value": "NO VALID FARE FOR INPUT CRITERIA - NO VALID FARE FOR INPUT CRITERIA"
    }
  ],
  "OriginalSupplierRequest": "<raw Galileo SOAP, 2516 chars, contains TargetBranch=\"***masked******\"> <SOAP-ENV:Envelope xmlns:com=\"http://www.travelport.com/schema/common_v52_0\" xmlns:air=\"http://www.travelport.com/schema/air_v52_0\" xmlns:SOAP-ENV=\"http://schemas.xmlsoap.org/soap/envelope/\"> <SOAP-ENV:Header /> <SOAP-ENV:Body> <air:AirPriceReq TraceId=\"…\" Aut…",
  "OriginalSupplierResponse": "<raw Galileo SOAP, 769 chars> <SOAP:Envelope xmlns:SOAP=\"http://schemas.xmlsoap.org/soap/envelope/\"><SOAP:Body><SOAP:Fault><faultcode>Server.Business</faultcode><faultstring>NO VALID FARE FOR INPUT CRITERIA</faultstring><detail><common_v52_0:ErrorInfo xmlns:common_v52_0=\"http://www.travelp…"
}
```

---

<!-- BUG-14 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67456 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67456 · evidence: evidence/BUG-14/ (5 files) · cases: GAL-MST-AV-034, GAL-MST-AV-042 -->

Bug Report
Title: [Galileo][V2][Availability] – Unknown / invalid airport code returns HTTP 409 unclassified instead of a 400 validation error

Description
An Availability request with a syntactically valid but unknown IATA code (e.g. XXX / ZZZ) or non-airport characters is forwarded to Galileo and the supplier fault 'No displayable flights' is returned as HTTP 409 NDC-INT-UNC-Z9999 with raw SOAP. Origin/destination are not validated against an airport/city reference before calling the supplier. 2 test cases affected.

Linked master test cases (2): GAL-MST-AV-034 (TC-AVAIL-NEG-14), GAL-MST-AV-042 (TC-AVAIL-NEG-22).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: cb8636c2-0d32-4347-b126-80fdf1565b72) with body: XXX-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 409.
2. Observe: origin XXX → HTTP 409 NDC-INT-UNC-Z9999 'No displayable flights. - No displayable flights.' (1929 ms). ISSUES: origin XXX: raw supplier/internal payload in the error body

Actual Result
origin XXX → HTTP 409 NDC-INT-UNC-Z9999 'No displayable flights. - No displayable flights.' (1929 ms). ISSUES: origin XXX: raw supplier/internal payload in the error body

Expected Result
HTTP 400 NDC-INT-TEC-A0001 'Invalid origin airport code' (validated before the supplier call), or HTTP 200 with an empty result for valid codes with no service.

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_NEG_14_1: CorrelationId cb8636c2-0d32-4347-b126-80fdf1565b72 (echoed in correlationid header) · TransactionId cb8636c2-0d32-4347-b126-80fdf1565b72 · HTTP 409 · 2026-11-16T14:15:58.107Z
- AV_NEG_22_1: CorrelationId 2204a9f7-d830-4bcb-a8ce-9b23871d3a05 (echoed in correlationid header) · TransactionId 2204a9f7-d830-4bcb-a8ce-9b23871d3a05 · HTTP 409 · 2026-11-16T14:15:59.934Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "searchCriteria": [
    {
      "origin": "XXX",
      "destination": "JED",
      "date": "2026-12-16T00:00:00Z"
    }
  ],
  "passengers": [
    {
      "passengerTypeCode": "ADT",
      "count": 2
    },
    {
      "passengerTypeCode": "INF",
      "count": 1
    }
  ],
  "isDebug": false
}
```

Response Payload (Evidence)
```json
{
  "Status": 409,
  "TransactionId": "cb8636c2-0d32-4347-b126-80fdf1565b72",
  "ErrorCode": "NDC-INT-UNC-Z9999",
  "ErrorMessage": "NDC-INT-UNC-Z9999",
  "Context": [
    {
      "Name": "21",
      "Value": "No displayable flights. - No displayable flights."
    }
  ],
  "OriginalSupplierRequest": "<raw Galileo SOAP, 1186 chars, contains TargetBranch=\"***masked******\"> <SOAP-ENV:Envelope xmlns:com=\"http://www.travelport.com/schema/common_v52_0\" xmlns:air=\"http://www.travelport.com/schema/air_v52_0\" xmlns:SOAP-ENV=\"http://schemas.xmlsoap.org/soap/envelope/\"> <SOAP-ENV:Header /> <SOAP-ENV:Body> <air:AvailabilitySearchReq Trace…",
  "OriginalSupplierResponse": "<raw Galileo SOAP, 747 chars> <SOAP:Envelope xmlns:SOAP=\"http://schemas.xmlsoap.org/soap/envelope/\"><SOAP:Body><SOAP:Fault><faultcode>Server.System</faultcode><faultstring>No displayable flights.</faultstring><detail><common_v52_0:ErrorInfo xmlns:common_v52_0=\"http://www.travelport.com/sch…"
}
```

---

<!-- BUG-15 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67457 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67457 · evidence: evidence/BUG-15/ (11 files) · cases: GAL-MST-MC-011, GAL-MST-MC-029, GAL-MST-AV-048, GAL-MST-AV-052, GAL-MST-AV-057 -->

Bug Report
Title: [Galileo][V2][Availability] – Departure dates beyond the GDS booking window return HTTP 409 'REQUESTED DATE OUTSIDE SYSTEM RANGE'

Description
Searches far in the future (e.g. +365 / +400 days, round trip returning +360 days, year 9999) are passed to Galileo, which rejects them; the API returns HTTP 409 NDC-INT-UNC-Z9999 with raw SOAP instead of validating the booking window up front. 5 test cases affected.

Linked master test cases (5): GAL-MST-MC-011 (TC-AVAIL-EDGE-23), GAL-MST-MC-029 (GAL-AV-MC-29), GAL-MST-AV-048 (TC-AVAIL-BND-02), GAL-MST-AV-052 (TC-AVAIL-EDGE-01), GAL-MST-AV-057 (TC-AVAIL-EDGE-06).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 8db40576-5887-4e5b-a2eb-1509b4a8815b) with body: CAI-JED 2026-12-16 / JED-CAI 2027-12-11, passengers 1 ADT, supplier Galileo, credentialsSelector EGY → HTTP 409.
2. Observe: RT return +360 days (2027-12-11) → HTTP 409 NDC-INT-UNC-Z9999 'REQUESTED DATE OUTSIDE SYSTEM RANGE - REQUESTED DATE OUTSIDE SYSTEM RANGE' (3017 ms). ISSUES: RT return +360 days (2027-12-11): raw supplier/internal payload in the error body

Actual Result
RT return +360 days (2027-12-11) → HTTP 409 NDC-INT-UNC-Z9999 'REQUESTED DATE OUTSIDE SYSTEM RANGE - REQUESTED DATE OUTSIDE SYSTEM RANGE' (3017 ms). ISSUES: RT return +360 days (2027-12-11): raw supplier/internal payload in the error body

Expected Result
HTTP 400 with a clear message such as 'Departure date must be within 331 days' (the Galileo window), validated before the supplier call.

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_EDGE_23_1: CorrelationId 8db40576-5887-4e5b-a2eb-1509b4a8815b (echoed in correlationid header) · TransactionId 8db40576-5887-4e5b-a2eb-1509b4a8815b · HTTP 409 · 2026-11-16T14:16:54.562Z
- AV_EDGE_far_future_400d: CorrelationId e3f1e041-5b0d-467d-aaca-319464657656 (echoed in correlationid header) · TransactionId e3f1e041-5b0d-467d-aaca-319464657656 · HTTP 409 · 2026-11-16T14:08:40.343Z
- AV_BND_02_1: CorrelationId 15020fd3-4891-4381-bc43-735d5e1764b1 (echoed in correlationid header) · TransactionId 15020fd3-4891-4381-bc43-735d5e1764b1 · HTTP 409 · 2026-11-16T14:16:00.213Z
- AV_EDGE_01_4: CorrelationId ae7a4fab-b3dd-4b56-9b56-8e3a33e05aa2 (echoed in correlationid header) · TransactionId ae7a4fab-b3dd-4b56-9b56-8e3a33e05aa2 · HTTP 409 · 2026-11-16T14:16:19.331Z
- AV_EDGE_06_1: CorrelationId a1c47f62-6921-49f1-b6c2-dc029946c7bc (echoed in correlationid header) · TransactionId a1c47f62-6921-49f1-b6c2-dc029946c7bc · HTTP 409 · 2026-11-16T14:16:35.055Z
- AV_EDGE_06_2: CorrelationId 362c1ef4-f728-4395-88be-31e721dfa522 (echoed in correlationid header) · TransactionId 362c1ef4-f728-4395-88be-31e721dfa522 · HTTP 400 · 2026-11-16T14:16:32.962Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "searchCriteria": [
    {
      "origin": "CAI",
      "destination": "JED",
      "date": "2026-12-16T00:00:00Z"
    },
    {
      "origin": "JED",
      "destination": "CAI",
      "date": "2027-12-11T00:00:00Z"
    }
  ],
  "passengers": [
    {
      "passengerTypeCode": "ADT",
      "count": 1
    }
  ],
  "isDebug": false
}
```

Response Payload (Evidence)
```json
{
  "Status": 409,
  "TransactionId": "8db40576-5887-4e5b-a2eb-1509b4a8815b",
  "ErrorCode": "NDC-INT-UNC-Z9999",
  "ErrorMessage": "NDC-INT-UNC-Z9999",
  "Context": [
    {
      "Name": "-1",
      "Value": "REQUESTED DATE OUTSIDE SYSTEM RANGE - REQUESTED DATE OUTSIDE SYSTEM RANGE"
    }
  ],
  "OriginalSupplierRequest": "<raw Galileo SOAP, 1469 chars, contains TargetBranch=\"***masked******\"> <SOAP-ENV:Envelope xmlns:com=\"http://www.travelport.com/schema/common_v52_0\" xmlns:air=\"http://www.travelport.com/schema/air_v52_0\" xmlns:SOAP-ENV=\"http://schemas.xmlsoap.org/soap/envelope/\"> <SOAP-ENV:Header /> <SOAP-ENV:Body> <air:AvailabilitySearchReq Trace…",
  "OriginalSupplierResponse": "<raw Galileo SOAP, 771 chars> <SOAP:Envelope xmlns:SOAP=\"http://schemas.xmlsoap.org/soap/envelope/\"><SOAP:Body><SOAP:Fault><faultcode>Server.System</faultcode><faultstring>REQUESTED DATE OUTSIDE SYSTEM RANGE</faultstring><detail><common_v52_0:ErrorInfo xmlns:common_v52_0=\"http://www.travel…"
}
```

---

<!-- BUG-16 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67458 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67458 · evidence: evidence/BUG-16/ (11 files) · cases: GAL-MST-COL-001, GAL-MST-COL-002, GAL-MST-COL-004, GAL-MST-COL-005, GAL-MST-COL-006 -->

Bug Report
Title: [Galileo][V2][SelectAvailability] – Prepared Postman collection cannot run Availability → Select end-to-end against staging

Description
The collection 'NDC Integrations_Ancillary Galileo avilability Copy' (1) builds selectBookingClassIds with each bookingClassId wrapped in an array, which SelectAvailability rejects (HTTP 400 – the API expects a string per segment); (2) points {{localUrl}} at https://localhost:7194/ and {{baseUrl}} at a different host instead of staging; (3) ships saved example responses from another supplier; (4) CI_CancelHold - V2 is hard-coded to supplier 'AirArabia' with fixed PNRs. 5 test case(s).

Linked master test cases (5): GAL-MST-COL-001 (TC-COLLECTION-VAL-01), GAL-MST-COL-002 (TC-COLLECTION-VAL-02), GAL-MST-COL-004 (TC-COLLECTION-VAL-04), GAL-MST-COL-005 (TC-SEL-002), GAL-MST-COL-006 (TC-CAN-003).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 9b8d658c-61ff-4242-abb4-33bd5a17a66b) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 1f14c71f-225e-4e04-b6a8-ee06335c1c18) with body: availabilityId + responseId df1f66ef-9a91-4996-9cd3-3db9f1f6fd57 from the Availability response, bookingClassIds for 1 journey(s) with RBD Y → HTTP 400.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ac11409c-7e26-47f4-bb49-4fe9f453afb6) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 200.
4. Observe: Collection run emulated with the collection's own request bodies (Availability defaults: CAI-JED +30 days, 2 ADT + 1 INF; Select body built exactly as the test script does — each bookingClassId wrapped in an array). Availability: HTTP 200 [CAI-JED:16] (12962 ms); availabilityId:string, responseId:string, pageNumber:1, ; Select: HTTP 400 1001 'The selectAvailabilityRequestDto field is required. | The JSON value could not be converted to System.String. Path: $.bookingClassIds.33TSQHVqWDKAmxAKHAAAAA==.33TSQHVqWDKAmxAKHAAAAA== | LineNumber: 0 | BytePositionInLine: 1698.' (175 ms). The API only acc

Actual Result
Collection run emulated with the collection's own request bodies (Availability defaults: CAI-JED +30 days, 2 ADT + 1 INF; Select body built exactly as the test script does — each bookingClassId wrapped in an array). Availability: HTTP 200 [CAI-JED:16] (12962 ms); availabilityId:string, responseId:string, pageNumber:1, ; Select: HTTP 400 1001 'The selectAvailabilityRequestDto field is required. | The JSON value could not be converted to System.String. Path: $.bookingClassIds.33TSQHVqWDKAmxAKHAAAAA==.33TSQHVqWDKAmxAKHAAAAA== | LineNumber: 0 | BytePositionInLine: 1698.' (175 ms). The API only accepts a string per segment, so the prepared collection's Availability → Select hand-off always fails.

Expected Result
Collection runs end-to-end against staging out of the box: string bookingClassIds, environment-based host, Galileo examples, parameterised CancelAfterHold body.

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- SelectAvailability (api/V2/FlightSearch/SelectAvailability)

Correlation ID / Trace ID
- H2_AV_BASE: CorrelationId ac11409c-7e26-47f4-bb49-4fe9f453afb6 (echoed in correlationid header) · responseId cf9cd889-fb1d-48ed-8867-c511b35d9ad0 · availabilityId d733d2e1-191d-40c5-becb-567cb6a89a2c&yARFY9I… · HTTP 200 · 2026-11-16T14:22:48.596Z
- SEL_ARRAY_1: CorrelationId 1f14c71f-225e-4e04-b6a8-ee06335c1c18 (echoed in correlationid header) · HTTP 400 · 2026-11-16T14:18:47.245Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "availabilityId": "11c0af7a-f810-490f-820d-6ea4e2a37632&yARFY9IAAAQ+80WY2SQxMWMwYWY3YS1mODEwLTQ5MGYtODIwZC02ZWE0ZTJhMzc2MzLAAcPAk…(1501 chars)",
  "responseId": "df1f66ef-9a91-4996-9cd3-3db9f1f6fd57",
  "bookingClassIds": {
    "33TSQHVqWDKAmxAKHAAAAA==": {
      "33TSQHVqWDKAmxAKHAAAAA==": [
        "33TSQHVqWDKAmxAKHAAAAA==~33TSQHVqWDKAmxAKHAAAAA==~Y&yAFbY9IAAAIN/zud2SQxMWMwYWY3YS1mODEwLTQ5MGYtODIwZC02ZWE0ZT…(520 chars)"
      ]
    }
  }
}
```

Response Payload (Evidence)
```json
{
  "status": 400,
  "transactionId": "1f14c71f-225e-4e04-b6a8-ee06335c1c18",
  "errorCode": "1001",
  "errorMessage": "Validation errors occurred. Please check your request.",
  "context": [
    {
      "name": "selectAvailabilityRequestDto",
      "value": "The selectAvailabilityRequestDto field is required."
    },
    {
      "name": "$.bookingClassIds.33TSQHVqWDKAmxAKHAAAAA==.33TSQHVqWDKAmxAKHAAAAA==",
      "value": "The JSON value could not be converted to System.String. Path: $.bookingClassIds.33TSQHVqWDKAmxAKHAAAAA==.33TSQ…(173 chars)"
    }
  ],
  "originalSupplierRequest": null,
  "originalSupplierResponse": null
}
```

---

<!-- BUG-17 · Severity 4 - Low · Priority 3 · Azure DevOps Bug #67459 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67459 · evidence: evidence/BUG-17/ (7 files) · cases: GAL-MST-PT-012, GAL-MST-SF-046 -->

Bug Report
Title: [Galileo][V2][FareConfirm] – Cabin enumeration differs between Availability (FIRST/BUSINESS) and FareConfirm (FirstClass/Business)

Description
Availability uses upper-case cabin values (ECONOMY, BUSINESS, FIRST) while FareConfirm segmentDetails.cabinCode uses different spellings (Economy, Business, FirstClass). Impact: client-side cabin matching between steps fails. 2 test case(s).

Linked master test cases (2): GAL-MST-PT-012 (GAL-AV-PT-06), GAL-MST-SF-046 (TC-SELECTAVAIL-EDGE-04).
Severity: 4 - Low · Priority: 3 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 9b8d658c-61ff-4242-abb4-33bd5a17a66b) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: dbe2d2a6-c0db-4f80-979b-d2091b86dfd9) with body: availabilityId + responseId df1f66ef-9a91-4996-9cd3-3db9f1f6fd57 from the Availability response, bookingClassIds for 1 journey(s) with RBD C → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 1e2a90b8-7695-4387-9a98-a363f2805715) with body: ResponseId df1f66ef-9a91-4996-9cd3-3db9f1f6fd57, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Observe: EK1: FareConfirm cabin FirstClass != availability cabin FIRST; AA6930: FareConfirm cabin FirstClass != availability cabin FIRST; LX18: FareConfirm cabin FirstClass != availability cabin FIRST (3 occurrences)

Actual Result
EK1: FareConfirm cabin FirstClass != availability cabin FIRST; AA6930: FareConfirm cabin FirstClass != availability cabin FIRST; LX18: FareConfirm cabin FirstClass != availability cabin FIRST (3 occurrences)

Expected Result
One cabin enumeration across all V2 endpoints.

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- FareConfirm (api/v2/FlightSearch/FareConfirm)

Correlation ID / Trace ID
- SEL_EDGE_04_SEL: CorrelationId dbe2d2a6-c0db-4f80-979b-d2091b86dfd9 (echoed in correlationid header) · responseId df1f66ef-9a91-4996-9cd3-3db9f1f6fd57 · HTTP 200 · 2026-11-16T14:18:58.176Z
- SEL_EDGE_04_FC: CorrelationId 1e2a90b8-7695-4387-9a98-a363f2805715 (echoed in correlationid header) · responseId 463b19bc-ef66-48fb-99b6-eb0d977739ca · HTTP 200 · 2026-11-16T14:19:07.546Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "ResponseId": "df1f66ef-9a91-4996-9cd3-3db9f1f6fd57",
  "selectedOfferId": "be24c458e710454b89c73ea590ec95c8&mdkkODAxMDYxMWEtYTg5My00NGU5LWFjNTgtOTA4Yjk5ODY3MmUykdwAHbgzM1RTUUhWcVdES0Fte…(357 chars)"
}
```

Response Payload (Evidence)
```json
{
  "responseId": "463b19bc-ef66-48fb-99b6-eb0d977739ca",
  "supplier": "Galileo",
  "journeys": {
    "33TSQHVqWDKAHnhLHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKAHnhLHAAAAA=="
      ]
    }
  },
  "flightSegments": {
    "33TSQHVqWDKAHnhLHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T00:50:00",
      "arrivalDateTime": "2026-12-16T04:00:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "673",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "673",
      "equipment": "738"
    }
  },
  "priceClasses": {
    "33TSQHVqWDKAYnhLHAAAAA==?1730056": {
      "priceClassName": "BUSINESS PLATINUM",
      "fareDescription": "PrivateFare",
      "rulesAndPenalties": [
        "Business Platinum",
        "Business Platinum",
        "…16 more"
      ]
    },
    "33TSQHVqWDKAcohLHAAAAA==?1730056": {
      "priceClassName": "BUSINESS PLATINUM",
      "fareDescription": "PrivateFare",
      "rulesAndPenalties": [
        "Business Platinum",
        "Business Platinum",
        "…16 more"
      ]
    }
  },
  "baggageDetails": {
    "33TSQHVqWDKAMnhLHAAAAA==?33TSQHVqWDKAHnhLHAAAAA==?ADT": {
      "carryOnBaggage": "2P, CARRYON HAND BAGGAGE ALLOWANCE",
      "checkInBaggage": "2P, BAGGAGE DISCOUNTS MAY APPLY BASED ON FREQUENT FLYER STATUS/ ONLINE CHECKIN/FORM OF PAYMENT/MILITARY/ETC., UPTO70LB/32KG AND UPTO62LI/158LCM"
    },
    "33TSQHVqWDKARohLHAAAAA==?33TSQHVqWDKAHnhLHAAAAA==?INF": {
      "carryOnBaggage": "0P",
      "checkInBaggage": "1P, BAGGAGE DISCOUNTS MAY APPLY BASED ON FREQUENT FLYER STATUS/ ONLINE CHECKIN/FORM OF PAYMENT/MILITARY/ETC., …(179 chars)"
    }
  },
  "selectedOffer": {
    "offerId": "33TSQHVqWDKAJnhLHAAAAA==&yBQfY9IAAFBW8C2U2SQ4MDEwNjExYS1hODkzLTQ0ZTktYWM1OC05MDhiOTk4NjcyZTKYmbgzM1RTUUhWcVdES…(6901 chars)",
    "offerJourneys": [
      "33TSQHVqWDKAHnhLHAAAAA=="
    ],
    "passengerFareBreakdown": [
      {
        "paxTotalAmount": {
          "amount": 2610,
          "currency": "AED"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 810,
          "currency": "AED"
        },
        "paxBaseAmount": {
          "amount": 1800,
          "currency": "AED"
        },
        "taxesAndFees": [
          {
            "code": "EG",
            "amount": "{…}"
          },
          {
            "code": "EQ",
            "amount": "{…}"
          },
          "…11 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "33TSQHVqWDKAHnhLHAAAAA==",
            "priceClassRefId": "33TSQHVqWDKAYnhLHAAAAA==?1730056",
            "baggageDetailsRefId": "33TSQHVqWDKAMnhLHAAAAA==?33TSQHVqWDKAHnhLHAAAAA==?ADT",
            "cabinCode": "Business",
            "rbd": "C"
          }
        ],
        "discount": null
      },
      {
        "paxTotalAmount": {
          "amount": 540,
          "currency": "AED"
        },
        "passengerTypeCode": "INF",
        "paxTotalTaxAmount": {
          "amount": 360,
          "currency": "AED"
        },
        "paxBaseAmount": {
          "amount": 180,
          "currency": "AED"
        },
        "taxesAndFees": [
          {
            "code": "EG",
            "amount": "{…}"
          },
          {
            "code": "EQ",
            "amount": "{…}"
          },
          "…10 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "33TSQHVqWDKAHnhLHAAAAA==",
            "priceClassRefId": "33TSQHVqWDKAcohLHAAAAA==?1730056",
            "baggageDetailsRefId": "33TSQHVqWDKARohLHAAAAA==?33TSQHVqWDKAHnhLHAAAAA==?INF",
            "cabinCode": "Business",
            "rbd": "C"
          }
        ],
        "discount": null
      }
    ],
    "priceDetails": {
      "totalAmount": {
        "amount": 5760,
        "currency": "AED"
      },
      "totalTaxAmount": {
        "amount": 1980,
        "currency": "AED"
      },
      "totalBaseAmount": {
        "amount": 3780,
        "currency": "AED"
      },
      "taxesAndFees": [
        {
          "code": "EG",
          "amount": {
            "amount": 90,
            "currency": "AED"
          }
        },
        {
          "code": "EQ",
          "amount": {
            "amount": 30,
            "currency": "AED"
          }
        },
        "…9 more"
      ],
      "discount": null
    },
    "refundability": "FullyRefundable",
    "haveBundles": false,
    "canBeHeld": true,
    "isDealCodeApplied": false,
    "appliedDealCode": "",
    "isPromoted": false,
    "appliedPromotionCode": "",
    "isAncillaryRequired": false,
    "offerHasAncillary": true,
    "offerHasSeat": false,
    "…": "5 more keys"
  }
}
```

---

<!-- BUG-18 · Severity 4 - Low · Priority 3 · Azure DevOps Bug #67460 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67460 · evidence: evidence/BUG-18/ (3 files) · cases: GAL-MST-AV-035 -->

Bug Report
Title: [Galileo][V2][Availability] – Lower-case airport codes are accepted but echoed un-normalised in originDestinations

Description
origin='cai', destination='jed' is accepted and searched, but originDestinations[0].origin/destination echo 'cai'/'jed' while journeys and segments use 'CAI'/'JED'. Clients that match the OD by code fail to correlate. 1 test case(s).

Linked master test cases (1): GAL-MST-AV-035 (TC-AVAIL-NEG-15).
Severity: 4 - Low · Priority: 3 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 189013bd-874d-4738-a86d-f4b85a1772bb) with body: cai-jed 2026-12-16, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Observe: HTTP 200 [cai-jed:16] (13865 ms); originDestinations[0] echoed as 'cai-jed' while journeys/segments use upper case.

Actual Result
HTTP 200 [cai-jed:16] (13865 ms); originDestinations[0] echoed as 'cai-jed' while journeys/segments use upper case.

Expected Result
Codes normalised to upper case everywhere in the response (or the request rejected with 400).

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_NEG_15_1: CorrelationId 189013bd-874d-4738-a86d-f4b85a1772bb (echoed in correlationid header) · responseId 12b690f8-a312-40b2-99f7-ebdf751cb750 · availabilityId 729006d3-4633-419d-ace2-4cd1262489cd&yARFY9I… · HTTP 200 · 2026-11-16T14:16:10.108Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "searchCriteria": [
    {
      "origin": "cai",
      "destination": "jed",
      "date": "2026-12-16T00:00:00Z"
    }
  ],
  "passengers": [
    {
      "passengerTypeCode": "ADT",
      "count": 2
    },
    {
      "passengerTypeCode": "INF",
      "count": 1
    }
  ],
  "isDebug": false
}
```

Response Payload (Evidence)
```json
{
  "availabilityId": "729006d3-4633-419d-ace2-4cd1262489cd&yARFY9IAAAQ+80WY2SQ3MjkwMDZkMy00NjMzLTQxOWQtYWNlMi00Y2QxMjYyNDg5Y2TAAcPAk…(1501 chars)",
  "responseId": "12b690f8-a312-40b2-99f7-ebdf751cb750",
  "supplier": "Galileo",
  "pageNumber": 1,
  "journeys": {
    "mUXRQHUqWDKAc+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "mUXRQHUqWDKAc+COHAAAAA=="
      ]
    },
    "mUXRQHUqWDKAe+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "mUXRQHUqWDKAe+COHAAAAA=="
      ]
    },
    "mUXRQHUqWDKAg+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "mUXRQHUqWDKAg+COHAAAAA=="
      ]
    },
    "mUXRQHUqWDKAi+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "mUXRQHUqWDKAi+COHAAAAA=="
      ]
    },
    "mUXRQHUqWDKAk+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "mUXRQHUqWDKAk+COHAAAAA=="
      ]
    },
    "mUXRQHUqWDKAm+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "mUXRQHUqWDKAm+COHAAAAA=="
      ]
    },
    "mUXRQHUqWDKAo+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "mUXRQHUqWDKAo+COHAAAAA=="
      ]
    },
    "mUXRQHUqWDKAq+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "mUXRQHUqWDKAq+COHAAAAA=="
      ]
    },
    "mUXRQHUqWDKAs+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "mUXRQHUqWDKAs+COHAAAAA=="
      ]
    },
    "mUXRQHUqWDKAu+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "mUXRQHUqWDKAu+COHAAAAA=="
      ]
    },
    "mUXRQHUqWDKAw+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "mUXRQHUqWDKAw+COHAAAAA=="
      ]
    },
    "mUXRQHUqWDKAy+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "mUXRQHUqWDKAy+COHAAAAA=="
      ]
    },
    "mUXRQHUqWDKA0+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "mUXRQHUqWDKA0+COHAAAAA=="
      ]
    },
    "mUXRQHUqWDKA2+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "mUXRQHUqWDKA2+COHAAAAA=="
      ]
    },
    "…": "2 more keys"
  },
  "flightSegments": {
    "mUXRQHUqWDKAc+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T00:50:00",
      "arrivalDateTime": "2026-12-16T04:00:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "673",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "673",
      "equipment": "738"
    },
    "mUXRQHUqWDKAe+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T01:00:00",
      "arrivalDateTime": "2026-12-16T04:10:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "386",
      "marketingCarrierCode": "MH",
      "marketingFlightNumber": "4770",
      "equipment": "330"
    },
    "mUXRQHUqWDKAg+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T01:00:00",
      "arrivalDateTime": "2026-12-16T04:10:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "386",
      "marketingCarrierCode": "SV",
      "marketingFlightNumber": "386",
      "equipment": "330"
    },
    "mUXRQHUqWDKAi+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T02:25:00",
      "arrivalDateTime": "2026-12-16T05:40:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 135,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "665",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "665",
      "equipment": "738"
    },
    "mUXRQHUqWDKAk+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T03:10:00",
      "arrivalDateTime": "2026-12-16T06:15:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 125,
      "operatingCarrierCode": "NE",
      "operatingFlightNumber": "170",
      "marketingCarrierCode": "NE",
      "marketingFlightNumber": "170",
      "equipment": "320"
    },
    "mUXRQHUqWDKAm+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T03:35:00",
      "arrivalDateTime": "2026-12-16T06:45:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "308",
      "marketingCarrierCode": "SV",
      "marketingFlightNumber": "308",
      "equipment": "330"
    },
    "mUXRQHUqWDKAo+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T03:35:00",
      "arrivalDateTime": "2026-12-16T06:45:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "308",
      "marketingCarrierCode": "GA",
      "marketingFlightNumber": "9664",
      "equipment": "330"
    },
    "mUXRQHUqWDKAq+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T04:45:00",
      "arrivalDateTime": "2026-12-16T07:55:00",
      "departureTerminal": "1",
      "arrivalTerminal": "4",
      "flightTime": 130,
      "operatingCarrierCode": "NP",
      "operatingFlightNumber": "327",
      "marketingCarrierCode": "NP",
      "marketingFlightNumber": "327",
      "equipment": "320"
    },
    "mUXRQHUqWDKAs+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T06:10:00",
      "arrivalDateTime": "2026-12-16T09:20:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "382",
      "marketingCarrierCode": "SV",
      "marketingFlightNumber": "382",
      "equipment": "330"
    },
    "mUXRQHUqWDKAu+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T07:10:00",
      "arrivalDateTime": "2026-12-16T10:25:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 135,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "661",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "661",
      "equipment": "330"
    },
    "mUXRQHUqWDKAw+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T08:05:00",
      "arrivalDateTime": "2026-12-16T11:20:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 135,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "667",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "667",
      "equipment": "738"
    },
    "mUXRQHUqWDKAy+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T08:20:00",
      "arrivalDateTime": "2026-12-16T11:30:00",
      "departureTerminal": "1",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "XY",
      "operatingFlightNumber": "566",
      "marketingCarrierCode": "XY",
      "marketingFlightNumber": "566",
      "equipment": "32N"
    },
    "mUXRQHUqWDKA0+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T11:40:00",
      "arrivalDateTime": "2026-12-16T14:55:00",
      "departureTerminal": "1",
      "arrivalTerminal": "1",
      "flightTime": 135,
      "operatingCarrierCode": "XY",
      "operatingFlightNumber": "578",
      "marketingCarrierCode": "XY",
      "marketingFlightNumber": "578",
      "equipment": "32N"
    },
    "mUXRQHUqWDKA2+COHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T11:45:00",
      "arrivalDateTime": "2026-12-16T14:55:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "300",
      "marketingCarrierCode": "SV",
      "marketingFlightNumber": "300",
      "equipment": "330"
    },
    "…": "2 more keys"
  },
  "originDestinations": [
    {
      "origin": "cai",
      "destination": "jed",
      "departureDate": "2026-12-16T00:00:00Z",
      "journeys": [
        {
          "journeyRefId": "mUXRQHUqWDKAc+COHAAAAA==",
          "segments": [
            "{…}"
          ]
        },
        {
          "journeyRefId": "mUXRQHUqWDKAe+COHAAAAA==",
          "segments": [
            "{…}"
          ]
        },
        "…14 more"
      ]
    }
  ],
  "hasMoreResults": true
}
```

---

<!-- BUG-19 · Severity 4 - Low · Priority 3 · Azure DevOps Bug #67461 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67461 · evidence: evidence/BUG-19/ (9 files) · cases: GAL-MST-SEC-007 -->

Bug Report
Title: [Galileo][V2][Availability] – Validation errors expose internal .NET type names

Description
JSON-binding errors return messages such as 'The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.PassengerTypeCodes. Path: $.passengers[1].passengerTypeCode', revealing internal namespaces. 1 test case(s).

Linked master test cases (1): GAL-MST-SEC-007 (TC-AVAIL-SEC-07).
Severity: 4 - Low · Priority: 3 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 15020fd3-4891-4381-bc43-735d5e1764b1) with body: CAI-JED 2027-11-16, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 409.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ae7a4fab-b3dd-4b56-9b56-8e3a33e05aa2) with body: CAI-JED 2027-11-15, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 409.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: fdb0237d-cb1b-4795-9f9a-0805f2424f47) with body: CAI-JED 2026-02-30, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 400.
4. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 0fab44d0-2627-4ca9-9f5e-6f18217d6fed) with body: CAI-JED 2026-13-01, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 400.
5. Observe: 94 of 225 error responses in this run expose internals: OriginalSupplierRequest ×36, OriginalSupplierResponse ×36, TargetBranch ×36, System. ×33, NDC.Integrations. ×27 (e.g. AV_BND_02_1 409, AV_EDGE_01_4 409, AV_EDGE_03_1 400, AV_EDGE_03_2 400). Raw Galileo SOAP request/response include TargetBranch / ProviderCode values.

Actual Result
94 of 225 error responses in this run expose internals: OriginalSupplierRequest ×36, OriginalSupplierResponse ×36, TargetBranch ×36, System. ×33, NDC.Integrations. ×27 (e.g. AV_BND_02_1 409, AV_EDGE_01_4 409, AV_EDGE_03_1 400, AV_EDGE_03_2 400). Raw Galileo SOAP request/response include TargetBranch / ProviderCode values.

Expected Result
Generic validation message naming the field and allowed values (e.g. 'passengerTypeCode must be one of ADT, CHD, INF').

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_BND_02_1: CorrelationId 15020fd3-4891-4381-bc43-735d5e1764b1 (echoed in correlationid header) · TransactionId 15020fd3-4891-4381-bc43-735d5e1764b1 · HTTP 409 · 2026-11-16T14:16:00.213Z
- AV_EDGE_01_4: CorrelationId ae7a4fab-b3dd-4b56-9b56-8e3a33e05aa2 (echoed in correlationid header) · TransactionId ae7a4fab-b3dd-4b56-9b56-8e3a33e05aa2 · HTTP 409 · 2026-11-16T14:16:19.331Z
- AV_EDGE_03_1: CorrelationId fdb0237d-cb1b-4795-9f9a-0805f2424f47 (echoed in correlationid header) · HTTP 400 · 2026-11-16T14:16:29.438Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "searchCriteria": [
    {
      "origin": "CAI",
      "destination": "JED",
      "date": "2027-11-16T00:00:00Z"
    }
  ],
  "passengers": [
    {
      "passengerTypeCode": "ADT",
      "count": 2
    },
    {
      "passengerTypeCode": "INF",
      "count": 1
    }
  ],
  "isDebug": false
}
```

Response Payload (Evidence)
```json
{
  "Status": 409,
  "TransactionId": "15020fd3-4891-4381-bc43-735d5e1764b1",
  "ErrorCode": "NDC-INT-UNC-Z9999",
  "ErrorMessage": "NDC-INT-UNC-Z9999",
  "Context": [
    {
      "Name": "-1",
      "Value": "REQUESTED DATE OUTSIDE SYSTEM RANGE - REQUESTED DATE OUTSIDE SYSTEM RANGE"
    }
  ],
  "OriginalSupplierRequest": "<raw Galileo SOAP, 1186 chars, contains TargetBranch=\"***masked******\"> <SOAP-ENV:Envelope xmlns:com=\"http://www.travelport.com/schema/common_v52_0\" xmlns:air=\"http://www.travelport.com/schema/air_v52_0\" xmlns:SOAP-ENV=\"http://schemas.xmlsoap.org/soap/envelope/\"> <SOAP-ENV:Header /> <SOAP-ENV:Body> <air:AvailabilitySearchReq Trace…",
  "OriginalSupplierResponse": "<raw Galileo SOAP, 771 chars> <SOAP:Envelope xmlns:SOAP=\"http://schemas.xmlsoap.org/soap/envelope/\"><SOAP:Body><SOAP:Fault><faultcode>Server.System</faultcode><faultstring>REQUESTED DATE OUTSIDE SYSTEM RANGE</faultstring><detail><common_v52_0:ErrorInfo xmlns:common_v52_0=\"http://www.travel…"
}
```

---

<!-- BUG-20 · Severity 4 - Low · Priority 3 · Azure DevOps Bug #67462 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67462 · evidence: evidence/BUG-20/ (3 files) · cases: GAL-MST-AV-030 -->

Bug Report
Title: [Galileo][V2][Availability] – Availability accepts passenger count sent as a string

Description
passengers[].count = "2" (string) is accepted and searched (HTTP 200) although the contract defines an integer. Lenient number handling hides client bugs. 1 test case(s).

Linked master test cases (1): GAL-MST-AV-030 (TC-AVAIL-NEG-10).
Severity: 4 - Low · Priority: 3 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 6f46029b-512c-4da2-aa26-f762510e240c) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Observe: count '2' (string) → HTTP 200 [CAI-JED:16] (15261 ms). ISSUES: count '2' (string): accepted with HTTP 200 although the input is invalid

Actual Result
count '2' (string) → HTTP 200 [CAI-JED:16] (15261 ms). ISSUES: count '2' (string): accepted with HTTP 200 although the input is invalid

Expected Result
HTTP 400 'count must be an integer'.

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_NEG_10_1: CorrelationId 6f46029b-512c-4da2-aa26-f762510e240c (echoed in correlationid header) · responseId 6ed2ccd5-682f-493a-8098-16c245d7f670 · availabilityId 03c8097c-6ce8-4204-92e4-dfc9c63e8e6b&yARFY9I… · HTTP 200 · 2026-11-16T14:16:10.567Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "searchCriteria": [
    {
      "origin": "CAI",
      "destination": "JED",
      "date": "2026-12-16T00:00:00Z"
    }
  ],
  "passengers": [
    {
      "passengerTypeCode": "ADT",
      "count": "2"
    },
    {
      "passengerTypeCode": "INF",
      "count": 1
    }
  ],
  "isDebug": false
}
```

Response Payload (Evidence)
```json
{
  "availabilityId": "03c8097c-6ce8-4204-92e4-dfc9c63e8e6b&yARFY9IAAAQ+80WY2SQwM2M4MDk3Yy02Y2U4LTQyMDQtOTJlNC1kZmM5YzYzZThlNmLAAcPAk…(1501 chars)",
  "responseId": "6ed2ccd5-682f-493a-8098-16c245d7f670",
  "supplier": "Galileo",
  "pageNumber": 1,
  "journeys": {
    "33TSQHVqWDKA8CRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKA8CRKHAAAAA=="
      ]
    },
    "33TSQHVqWDKA+CRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKA+CRKHAAAAA=="
      ]
    },
    "33TSQHVqWDKAADRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKAADRKHAAAAA=="
      ]
    },
    "33TSQHVqWDKACDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKACDRKHAAAAA=="
      ]
    },
    "33TSQHVqWDKAEDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKAEDRKHAAAAA=="
      ]
    },
    "33TSQHVqWDKAGDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKAGDRKHAAAAA=="
      ]
    },
    "33TSQHVqWDKAIDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKAIDRKHAAAAA=="
      ]
    },
    "33TSQHVqWDKAKDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKAKDRKHAAAAA=="
      ]
    },
    "33TSQHVqWDKAMDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKAMDRKHAAAAA=="
      ]
    },
    "33TSQHVqWDKAODRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKAODRKHAAAAA=="
      ]
    },
    "33TSQHVqWDKAQDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKAQDRKHAAAAA=="
      ]
    },
    "33TSQHVqWDKASDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKASDRKHAAAAA=="
      ]
    },
    "33TSQHVqWDKAUDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKAUDRKHAAAAA=="
      ]
    },
    "33TSQHVqWDKAWDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKAWDRKHAAAAA=="
      ]
    },
    "…": "2 more keys"
  },
  "flightSegments": {
    "33TSQHVqWDKA8CRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T00:50:00",
      "arrivalDateTime": "2026-12-16T04:00:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "673",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "673",
      "equipment": "738"
    },
    "33TSQHVqWDKA+CRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T01:00:00",
      "arrivalDateTime": "2026-12-16T04:10:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "386",
      "marketingCarrierCode": "MH",
      "marketingFlightNumber": "4770",
      "equipment": "330"
    },
    "33TSQHVqWDKAADRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T01:00:00",
      "arrivalDateTime": "2026-12-16T04:10:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "386",
      "marketingCarrierCode": "SV",
      "marketingFlightNumber": "386",
      "equipment": "330"
    },
    "33TSQHVqWDKACDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T02:25:00",
      "arrivalDateTime": "2026-12-16T05:40:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 135,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "665",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "665",
      "equipment": "738"
    },
    "33TSQHVqWDKAEDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T03:10:00",
      "arrivalDateTime": "2026-12-16T06:15:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 125,
      "operatingCarrierCode": "NE",
      "operatingFlightNumber": "170",
      "marketingCarrierCode": "NE",
      "marketingFlightNumber": "170",
      "equipment": "320"
    },
    "33TSQHVqWDKAGDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T03:35:00",
      "arrivalDateTime": "2026-12-16T06:45:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "308",
      "marketingCarrierCode": "SV",
      "marketingFlightNumber": "308",
      "equipment": "330"
    },
    "33TSQHVqWDKAIDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T03:35:00",
      "arrivalDateTime": "2026-12-16T06:45:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "308",
      "marketingCarrierCode": "GA",
      "marketingFlightNumber": "9664",
      "equipment": "330"
    },
    "33TSQHVqWDKAKDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T04:45:00",
      "arrivalDateTime": "2026-12-16T07:55:00",
      "departureTerminal": "1",
      "arrivalTerminal": "4",
      "flightTime": 130,
      "operatingCarrierCode": "NP",
      "operatingFlightNumber": "327",
      "marketingCarrierCode": "NP",
      "marketingFlightNumber": "327",
      "equipment": "320"
    },
    "33TSQHVqWDKAMDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T06:10:00",
      "arrivalDateTime": "2026-12-16T09:20:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "382",
      "marketingCarrierCode": "SV",
      "marketingFlightNumber": "382",
      "equipment": "330"
    },
    "33TSQHVqWDKAODRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T07:10:00",
      "arrivalDateTime": "2026-12-16T10:25:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 135,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "661",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "661",
      "equipment": "330"
    },
    "33TSQHVqWDKAQDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T08:05:00",
      "arrivalDateTime": "2026-12-16T11:20:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 135,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "667",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "667",
      "equipment": "738"
    },
    "33TSQHVqWDKASDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T08:20:00",
      "arrivalDateTime": "2026-12-16T11:30:00",
      "departureTerminal": "1",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "XY",
      "operatingFlightNumber": "566",
      "marketingCarrierCode": "XY",
      "marketingFlightNumber": "566",
      "equipment": "32N"
    },
    "33TSQHVqWDKAUDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T11:40:00",
      "arrivalDateTime": "2026-12-16T14:55:00",
      "departureTerminal": "1",
      "arrivalTerminal": "1",
      "flightTime": 135,
      "operatingCarrierCode": "XY",
      "operatingFlightNumber": "578",
      "marketingCarrierCode": "XY",
      "marketingFlightNumber": "578",
      "equipment": "32N"
    },
    "33TSQHVqWDKAWDRKHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T11:45:00",
      "arrivalDateTime": "2026-12-16T14:55:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "300",
      "marketingCarrierCode": "SV",
      "marketingFlightNumber": "300",
      "equipment": "330"
    },
    "…": "2 more keys"
  },
  "originDestinations": [
    {
      "origin": "CAI",
      "destination": "JED",
      "departureDate": "2026-12-16T00:00:00Z",
      "journeys": [
        {
          "journeyRefId": "33TSQHVqWDKA8CRKHAAAAA==",
          "segments": [
            "{…}"
          ]
        },
        {
          "journeyRefId": "33TSQHVqWDKA+CRKHAAAAA==",
          "segments": [
            "{…}"
          ]
        },
        "…14 more"
      ]
    }
  ],
  "hasMoreResults": true
}
```

---

<!-- BUG-21 · Severity 2 - High · Priority 2 · Azure DevOps Bug #67463 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67463 · evidence: evidence/BUG-21/ (9 files) · cases: GAL-MST-PS-014 -->

Bug Report
Title: [Galileo][V2][AddPassengerDetails] – AddPassengerDetails returns HTTP 500 for an invalid SelectedOfferId

Description
AddPassengerDetails with SelectedOfferId 'abc' returns HTTP 500 ServerError instead of a validation error – unhandled exception while parsing the offer id. 1 test case(s).

Linked master test cases (1): GAL-MST-PS-014 (TC-PAX-012).
Severity: 2 - High · Priority: 2 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 8eb4569c-e257-497d-840f-4eba115f4cc6) with body: CAI-JED 2026-12-16, passengers 1 ADT, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 4b3d2192-13b2-4295-92d8-3a5e62b6d788) with body: availabilityId + responseId 2ab529e1-9f43-4691-be31-a48bd51b7b15 from the Availability response, bookingClassIds for 1 journey(s) with RBD C → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 5016d317-d616-4722-83a4-447097e85ca3) with body: ResponseId 2ab529e1-9f43-4691-be31-a48bd51b7b15, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: f71814fa-0273-4214-ab43-9db9b6b6a716) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 1 passenger(s) with passport and contact → HTTP 500.
5. Observe: SelectedOfferId 'abc' → HTTP 500 ServerError (226 ms). ISSUES: SelectedOfferId 'abc': HTTP 500 ServerError (226 ms) server error/timeout

Actual Result
SelectedOfferId 'abc' → HTTP 500 ServerError (226 ms). ISSUES: SelectedOfferId 'abc': HTTP 500 ServerError (226 ms) server error/timeout

Expected Result
HTTP 400/404 'Invalid or unknown SelectedOfferId'.

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- AddPassengerDetails (api/v2/Passenger/AddPassengerDetails)

Correlation ID / Trace ID
- PAX_012_1: CorrelationId f71814fa-0273-4214-ab43-9db9b6b6a716 (echoed in correlationid header) · TransactionId f71814fa-0273-4214-ab43-9db9b6b6a716 · HTTP 500 · 2026-11-16T14:19:15.629Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "fareConfirmResponseId": "148d10d5-7b80-4f41-8294-c6be1ea9ef5f",
  "SelectedOfferId": "abc",
  "passengersList": {
    "Pax1": {
      "title": "Mr",
      "name": {
        "first": "mohamed",
        "middle": "",
        "last": "Khal"
      },
      "nationality": "EG",
      "residentCountry": "EG",
      "birthDate": "1988-02-15T00:00:00.000Z",
      "gender": "male",
      "passengerTypeCode": "ADT",
      "contactRefId": "0",
      "travelDocument": {
        "name": {
          "first": "mohamed",
          "middle": "",
          "last": "Khal"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00.000Z",
        "issuanceDate": "2023-10-01T00:00:00.000Z",
        "documentNumber": "A12345611",
        "documentType": "PASSPORT",
        "gender": "male",
        "birthCountry": "EG",
        "birthDate": "1988-02-15T00:00:00.000Z",
        "issuanceCountryCode": "EG"
      }
    }
  },
  "contactsList": {
    "0": {
      "Email": "qa.galileo@example.com",
      "phone": {
        "type": "Personal",
        "countryDialingCode": "+20",
        "phoneNumber": "0121574236"
      },
      "Address": {
        "Line1": "New Cairo",
        "Line2": "Floor 8",
        "City": "CAIRO",
        "CountryCode": "EG"
      }
    }
  }
}
```

Response Payload (Evidence)
```json
{
  "Status": 500,
  "TransactionId": "f71814fa-0273-4214-ab43-9db9b6b6a716",
  "ErrorCode": "ServerError",
  "ErrorMessage": "Unknown error occured. Please keep the transaction id as a reference.",
  "Context": []
}
```

---

<!-- BUG-22 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67464 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67464 · evidence: evidence/BUG-22/ (15 files) · cases: GAL-MST-SF-037, GAL-MST-SF-038 -->

Bug Report
Title: [Galileo][V2][FareConfirm] – FareConfirm accepts a missing ResponseId or a ResponseId from another search

Description
FareConfirm returns HTTP 200 and prices the offer when ResponseId is omitted, or when it comes from a different availability search than selectedOfferId. Only selectedOfferId is used; ResponseId is not validated, so session binding is not enforced. 2 test case(s).

Linked master test cases (2): GAL-MST-SF-037 (TC-FARECONFIRM-NEG-03), GAL-MST-SF-038 (TC-FARECONFIRM-NEG-04).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 9b8d658c-61ff-4242-abb4-33bd5a17a66b) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 4e1a4190-78cc-40dc-836f-16a581634800) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 2d93b610-2906-4e41-b033-62d336aee549) with body: availabilityId + responseId 7c230ebc-887b-4181-9363-655211b62bb1 from the Availability response, bookingClassIds for 1 journey(s) with RBD C → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: be0852b6-8d44-44d6-8c02-d8e07abe957f) with body: ResponseId df1f66ef-9a91-4996-9cd3-3db9f1f6fd57, selectedOfferId = SelectAvailability offerId → HTTP 200.
5. Observe: ResponseId of search A + offerId of search B → HTTP 200 (5734 ms). ISSUES: ResponseId of search A + offerId of search B: accepted with HTTP 200 although the input is invalid

Actual Result
ResponseId of search A + offerId of search B → HTTP 200 (5734 ms). ISSUES: ResponseId of search A + offerId of search B: accepted with HTTP 200 although the input is invalid

Expected Result
HTTP 400 'ResponseId is required' / 'ResponseId does not match the selected offer'.

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- FareConfirm (api/v2/FlightSearch/FareConfirm)

Correlation ID / Trace ID
- FC_NEG_03_SELB: CorrelationId 2d93b610-2906-4e41-b033-62d336aee549 (echoed in correlationid header) · responseId 7c230ebc-887b-4181-9363-655211b62bb1 · HTTP 200 · 2026-11-16T14:19:05.756Z
- FC_NEG_03: CorrelationId be0852b6-8d44-44d6-8c02-d8e07abe957f (echoed in correlationid header) · responseId 004052ae-78ef-4b84-a28f-fb124f5741cf · HTTP 200 · 2026-11-16T14:19:11.491Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "ResponseId": "df1f66ef-9a91-4996-9cd3-3db9f1f6fd57",
  "selectedOfferId": "56c1e36b4e4b43faa24f5ac959f7d7c0&mdkkMDEwODAyODctNTExNi00MDIzLWEzZDUtMjQ1MDRjMDk3MWIykdwAHbgzM1RTUUhWcVdES0Fve…(357 chars)"
}
```

Response Payload (Evidence)
```json
{
  "responseId": "004052ae-78ef-4b84-a28f-fb124f5741cf",
  "supplier": "Galileo",
  "journeys": {
    "Vl7QQHTqWDKAh8QQHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "Vl7QQHTqWDKAh8QQHAAAAA=="
      ]
    }
  },
  "flightSegments": {
    "Vl7QQHTqWDKAh8QQHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T00:50:00",
      "arrivalDateTime": "2026-12-16T04:00:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "673",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "673",
      "equipment": "738"
    }
  },
  "priceClasses": {
    "Vl7QQHTqWDKAy8QQHAAAAA==?1730056": {
      "priceClassName": "BUSINESS PLATINUM",
      "fareDescription": "PrivateFare",
      "rulesAndPenalties": [
        "Business Platinum",
        "Business Platinum",
        "…16 more"
      ]
    },
    "Vl7QQHTqWDKA29QQHAAAAA==?1730056": {
      "priceClassName": "BUSINESS PLATINUM",
      "fareDescription": "PrivateFare",
      "rulesAndPenalties": [
        "Business Platinum",
        "Business Platinum",
        "…16 more"
      ]
    }
  },
  "baggageDetails": {
    "Vl7QQHTqWDKAm8QQHAAAAA==?Vl7QQHTqWDKAh8QQHAAAAA==?ADT": {
      "carryOnBaggage": "2P, CARRYON HAND BAGGAGE ALLOWANCE",
      "checkInBaggage": "2P, BAGGAGE DISCOUNTS MAY APPLY BASED ON FREQUENT FLYER STATUS/ ONLINE CHECKIN/FORM OF PAYMENT/MILITARY/ETC., UPTO70LB/32KG AND UPTO62LI/158LCM"
    },
    "Vl7QQHTqWDKAr9QQHAAAAA==?Vl7QQHTqWDKAh8QQHAAAAA==?INF": {
      "carryOnBaggage": "0P",
      "checkInBaggage": "1P, BAGGAGE DISCOUNTS MAY APPLY BASED ON FREQUENT FLYER STATUS/ ONLINE CHECKIN/FORM OF PAYMENT/MILITARY/ETC., …(179 chars)"
    }
  },
  "selectedOffer": {
    "offerId": "Vl7QQHTqWDKAj8QQHAAAAA==&yBQlY9IAAFBW8C2U2SQwMTA4MDI4Ny01MTE2LTQwMjMtYTNkNS0yNDUwNGMwOTcxYjKYmbhWbDdRUUhUcVdES…(6909 chars)",
    "offerJourneys": [
      "Vl7QQHTqWDKAh8QQHAAAAA=="
    ],
    "passengerFareBreakdown": [
      {
        "paxTotalAmount": {
          "amount": 2610,
          "currency": "AED"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 810,
          "currency": "AED"
        },
        "paxBaseAmount": {
          "amount": 1800,
          "currency": "AED"
        },
        "taxesAndFees": [
          {
            "code": "EG",
            "amount": "{…}"
          },
          {
            "code": "EQ",
            "amount": "{…}"
          },
          "…11 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "Vl7QQHTqWDKAh8QQHAAAAA==",
            "priceClassRefId": "Vl7QQHTqWDKAy8QQHAAAAA==?1730056",
            "baggageDetailsRefId": "Vl7QQHTqWDKAm8QQHAAAAA==?Vl7QQHTqWDKAh8QQHAAAAA==?ADT",
            "cabinCode": "Business",
            "rbd": "C"
          }
        ],
        "discount": null
      },
      {
        "paxTotalAmount": {
          "amount": 540,
          "currency": "AED"
        },
        "passengerTypeCode": "INF",
        "paxTotalTaxAmount": {
          "amount": 360,
          "currency": "AED"
        },
        "paxBaseAmount": {
          "amount": 180,
          "currency": "AED"
        },
        "taxesAndFees": [
          {
            "code": "EG",
            "amount": "{…}"
          },
          {
            "code": "EQ",
            "amount": "{…}"
          },
          "…10 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "Vl7QQHTqWDKAh8QQHAAAAA==",
            "priceClassRefId": "Vl7QQHTqWDKA29QQHAAAAA==?1730056",
            "baggageDetailsRefId": "Vl7QQHTqWDKAr9QQHAAAAA==?Vl7QQHTqWDKAh8QQHAAAAA==?INF",
            "cabinCode": "Business",
            "rbd": "C"
          }
        ],
        "discount": null
      }
    ],
    "priceDetails": {
      "totalAmount": {
        "amount": 5760,
        "currency": "AED"
      },
      "totalTaxAmount": {
        "amount": 1980,
        "currency": "AED"
      },
      "totalBaseAmount": {
        "amount": 3780,
        "currency": "AED"
      },
      "taxesAndFees": [
        {
          "code": "EG",
          "amount": {
            "amount": 90,
            "currency": "AED"
          }
        },
        {
          "code": "EQ",
          "amount": {
            "amount": 30,
            "currency": "AED"
          }
        },
        "…9 more"
      ],
      "discount": null
    },
    "refundability": "FullyRefundable",
    "haveBundles": false,
    "canBeHeld": true,
    "isDealCodeApplied": false,
    "appliedDealCode": "",
    "isPromoted": false,
    "appliedPromotionCode": "",
    "isAncillaryRequired": false,
    "offerHasAncillary": true,
    "offerHasSeat": false,
    "…": "5 more keys"
  }
}
```

---

<!-- BUG-23 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67466 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67466 · evidence: evidence/BUG-23/ (13 files) · cases: GAL-MST-HR-015 -->

Bug Report
Title: [Galileo][V2][Hold] – holdExpirationDate is later than the flight's departure

Description
For MS673 departing 2026-12-16 00:50 (CAI local) the Hold returns holdExpirationDate 2026-12-16T23:59:00+02:00 – about 23 hours after departure. The hold time limit is not capped by departure time. Impact: clients show an impossible ticketing deadline. 1 test case(s).

Linked master test cases (1): GAL-MST-HR-015 (TC-HOLD-008).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ac11409c-7e26-47f4-bb49-4fe9f453afb6) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: f0e8bffc-2b6e-4375-9177-48d456ed2445) with body: availabilityId + responseId cf9cd889-fb1d-48ed-8867-c511b35d9ad0 from the Availability response, bookingClassIds for 1 journey(s) with RBD C → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 1bc33f04-5ea5-4dee-bab6-4b70cf4cde83) with body: ResponseId cf9cd889-fb1d-48ed-8867-c511b35d9ad0, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: eece69b0-d0d6-40d3-b9bc-d9d9ad0ebd6c) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ea4ecc44-adc2-4979-ad52-940a792e00d0) with body: ResponseId 3e5821ea-0300-4bf3-9c45-e81200dfe06f (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 200.
6. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightBooking/Hold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 31745da3-d1f0-4943-a282-8fca2426ca45) with body: fareConfirmResponseId + SeatMap offerId, passengersSelectedSeats {"b1ae1ad7…":"9-A","39dc3b40…":"9-C"} → HTTP 200.
7. Observe: holdExpirationDate 2026-12-16T23:59:00+02:00 is not before departure 2026-12-16T00:50:00

Actual Result
holdExpirationDate 2026-12-16T23:59:00+02:00 is not before departure 2026-12-16T00:50:00

Expected Result
holdExpirationDate ≤ departure time (and ≤ the airline ticketing time limit).

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- Hold (api/v2/FlightBooking/Hold)

Correlation ID / Trace ID
- H2_HF_HOLD_SEATONLY: CorrelationId 31745da3-d1f0-4943-a282-8fca2426ca45 (echoed in correlationid header) · HTTP 200 · 2026-11-16T14:23:16.400Z

Request Payload (Evidence)
```json
{
  "fareConfirmResponseId": "3e5821ea-0300-4bf3-9c45-e81200dfe06f",
  "SelectedOfferId": "45be1fc0-5437-4643-a607-b8b746a93ce8&yBz1Y9IAAB4Q8AaUg7gzM1RTUUhWcVdES0FBRThNSEEBAPlUPT2ak6dtb2hhbWVkpEtoYWyg1…(9929 chars)",
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "passengersSelectedSeats": {
    "b1ae1ad7-6b53-404b-b4c3-170ab3cbcfaa": {
      "setSegmentsSeats": {
        "33TSQHVqWDKAMP8MHAAAAA==": {
          "cellCode": "9-A",
          "cellId": "9-A~"
        }
      }
    },
    "39dc3b40-37b2-4a2b-acea-8759fac31394": {
      "setSegmentsSeats": {
        "33TSQHVqWDKAMP8MHAAAAA==": {
          "cellCode": "9-C",
          "cellId": "9-C~"
        }
      }
    }
  }
}
```

Response Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "pnr": null,
  "gdsPNR": "JJ47HD",
  "bookingToken": "60ea3771-20a4-4e7a-9bf4-c3c5515019cf&ldkkNjBlYTM3NzEtMjBhNC00ZTdhLTliZjQtYzNjNTUxNTAxOWNmg7hzYTRhMTJ0VFFFdTB3e…(1041 chars)",
  "voidCapability": "None",
  "holdExpirationDate": "2026-12-16T23:59:00+02:00",
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {
    "sa4a12tTQEu0wxcKs8vPqg==": {
      "33TSQHVqWDKAMP8MHAAAAA==": {
        "cellCode": "9-A",
        "price": {
          "amount": 0,
          "currency": null
        }
      }
    },
    "Odw7QDeySius6odZ+sMTlA==": {
      "33TSQHVqWDKAMP8MHAAAAA==": {
        "cellCode": "9-C",
        "price": {
          "amount": 0,
          "currency": null
        }
      }
    }
  },
  "journeys": {
    "33TSQHVqWDKAMP8MHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "33TSQHVqWDKAMP8MHAAAAA=="
      ]
    }
  },
  "flightSegments": {
    "33TSQHVqWDKAMP8MHAAAAA==": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T01:05:00",
      "arrivalDateTime": "2026-12-16T04:15:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "673",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "673",
      "equipment": "738"
    }
  },
  "priceClasses": {
    "Xik2OHSqWDKAVJ3CIAAAAA==?1730056": {
      "priceClassName": "BUSINESS PLATINUM",
      "fareDescription": "NegoFare",
      "rulesAndPenalties": [
        "Business Platinum",
        "Business Platinum",
        "…16 more"
      ]
    },
    "Xik2OHSqWDKAhJ3CIAAAAA==?1730056": {
      "priceClassName": "BUSINESS PLATINUM",
      "fareDescription": "NegoFare",
      "rulesAndPenalties": [
        "Business Platinum",
        "Business Platinum",
        "…16 more"
      ]
    }
  },
  "baggageDetails": {
    "Xik2OHSqWDKAVJ3CIAAAAA==": {
      "carryOnBaggage": "Check Fare Rule!",
      "checkInBaggage": "2 Pieces"
    },
    "Xik2OHSqWDKAhJ3CIAAAAA==": {
      "carryOnBaggage": "Check Fare Rule!",
      "checkInBaggage": "1 Pieces"
    }
  },
  "passengersList": {
    "sa4a12tTQEu0wxcKs8vPqg==": {
      "title": "MR",
      "name": {
        "first": "mohamed",
        "middle": "",
        "last": "Khal"
      },
      "birthDate": "1988-02-15T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "sa4a12tTQEu0wxcKs8vPqg==",
      "travelDocument": {
        "name": {
          "first": "mohamed",
          "middle": "",
          "last": "Khal"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00",
        "issuanceDate": "2023-10-01T00:00:00Z",
        "documentNumber": "000005611",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": "EG",
        "birthDate": "1988-02-15T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": "EG",
      "residentCountry": "EG",
      "age": 38
    },
    "eQCjXrsoTgCZtjbjhRPuzw==": {
      "title": "MSTR",
      "name": {
        "first": "Youssef",
        "middle": "",
        "last": "Nabil"
      },
      "birthDate": "2026-01-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "INF",
      "contactRefId": "eQCjXrsoTgCZtjbjhRPuzw==",
      "travelDocument": {
        "name": {
          "first": "Youssef",
          "middle": "",
          "last": "Nabil"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00",
        "issuanceDate": "2023-10-01T00:00:00Z",
        "documentNumber": "000005613",
        "documentType": "Passport",
        "gender": "None",
        "birthCountry": "EG",
        "birthDate": "2026-01-10T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": "sa4a12tTQEu0wxcKs8vPqg==",
      "nationality": "EG",
      "residentCountry": "EG",
      "age": 0
    },
    "Odw7QDeySius6odZ+sMTlA==": {
      "title": "MRS",
      "name": {
        "first": "Ahmed",
        "middle": "",
        "last": "Hassan"
      },
      "birthDate": "1988-03-15T00:00:00",
      "gender": "Female",
      "passengerTypeCode": "ADT",
      "contactRefId": "Odw7QDeySius6odZ+sMTlA==",
      "travelDocument": {
        "name": {
          "first": "Ahmed",
          "middle": "",
          "last": "Hassan"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00",
        "issuanceDate": "2023-10-01T00:00:00Z",
        "documentNumber": "000005612",
        "documentType": "Passport",
        "gender": "Female",
        "birthCountry": "EG",
        "birthDate": "1988-03-15T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": null,
      "nationality": "EG",
      "residentCountry": "EG",
      "age": 38
    }
  },
  "contacts": {
    "sa4a12tTQEu0wxcKs8vPqg==": {
      "email": "qa.galileo@example.com",
      "phone": {
        "type": "Mobile",
        "countryDialingCode": "+20",
        "phoneNumber": "0121574236"
      },
      "address": {
        "line1": "New Cairo",
        "line2": "Floor 8",
        "city": "CAIRO",
        "countryCode": "EG"
      }
    },
    "eQCjXrsoTgCZtjbjhRPuzw==": {
      "email": "qa.galileo@example.com",
      "phone": {
        "type": "Mobile",
        "countryDialingCode": "+20",
        "phoneNumber": "0121574236"
      },
      "address": {
        "line1": "New Cairo",
        "line2": "Floor 8",
        "city": "CAIRO",
        "countryCode": "EG"
      }
    },
    "Odw7QDeySius6odZ+sMTlA==": {
      "email": "qa.galileo@example.com",
      "phone": {
        "type": "Mobile",
        "countryDialingCode": "+20",
        "phoneNumber": "0121574236"
      },
      "address": {
        "line1": "New Cairo",
        "line2": "Floor 8",
        "city": "CAIRO",
        "countryCode": "EG"
      }
    }
  },
  "…": "4 more keys"
}
```

---

<!-- BUG-24 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67467 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67467 · evidence: evidence/BUG-24/ (21 files) · cases: GAL-MST-PG-009, GAL-MST-PG-019, GAL-MST-PG-027, GAL-MST-PG-031 -->

Bug Report
Title: [Galileo][V2][Availability] – Re-using page-1 ids after page 2 was fetched returns 409 'A bad availability specification was found'

Description
Paging itself now works (page 1 → page 2 → page 3 all HTTP 200). However the next-page call is not idempotent: once page 2 has been fetched with a given availabilityId/responseId pair, any further call with the same pair – a client retry after a timeout, a duplicate click, or two concurrent requests – fails with HTTP 409 NDC-INT-UNC-Z9999 'A bad availability specification was found' and the raw Galileo SOAP. The Galileo NextResultReference appears to be consumed on first use and the page is not cached by the integration. Impact: retries break the search session; parallel paging fails. 4 test case(s).

Linked master test cases (4): GAL-MST-PG-009 (TC-NEXTAVAIL-VAL-06), GAL-MST-PG-019 (TC-NEXTAVAIL-NEG-10), GAL-MST-PG-027 (TC-NEXTAVAIL-EDGE-02), GAL-MST-PG-031 (TC-NEXTAVAIL-EDGE-06).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 9b8d658c-61ff-4242-abb4-33bd5a17a66b) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: b4c1dfb3-9e30-4af6-90eb-3f1d28d5f6ba) with body: next page with availabilityId + responseId from the previous page → HTTP 409.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 1acd6b80-0220-409c-8152-863c19858239) with body: next page with availabilityId + responseId from the previous page → HTTP 409.
4. Observe: Page-1 ids had already been used to fetch page 2 (NX_POS_01 → 200). Every further call with the same page-1 ids returns HTTP 409 NDC-INT-UNC-Z9999 'A bad availability specification was found' with raw Galileo SOAP — the repeat/concurrent/retry call is not idempotent. Observed: page-1 ids #1 → HTTP 409 NDC-INT-UNC-Z9999 'A bad availability specification was found. - A bad availability specification was found.' (2628 ms); page-1 ids #2 → HTTP 409 NDC-INT-UNC-Z9999 'A bad availability specification was found. - A bad availability specification was found.' (1754 ms)

Actual Result
Page-1 ids had already been used to fetch page 2 (NX_POS_01 → 200). Every further call with the same page-1 ids returns HTTP 409 NDC-INT-UNC-Z9999 'A bad availability specification was found' with raw Galileo SOAP — the repeat/concurrent/retry call is not idempotent. Observed: page-1 ids #1 → HTTP 409 NDC-INT-UNC-Z9999 'A bad availability specification was found. - A bad availability specification was found.' (2628 ms); page-1 ids #2 → HTTP 409 NDC-INT-UNC-Z9999 'A bad availability specification was found. - A bad availability specification was found.' (1754 ms)

Expected Result
Repeating a next-page call with the same ids returns the same page (idempotent), or a classified 4xx (e.g. 410 'page already retrieved – use the latest ids') without supplier payloads.

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- NX_VAL_06_1: CorrelationId 1acd6b80-0220-409c-8152-863c19858239 (echoed in correlationid header) · TransactionId 1acd6b80-0220-409c-8152-863c19858239 · HTTP 409 · 2026-11-16T14:18:39.263Z
- NX_VAL_06_2: CorrelationId b4c1dfb3-9e30-4af6-90eb-3f1d28d5f6ba (echoed in correlationid header) · TransactionId b4c1dfb3-9e30-4af6-90eb-3f1d28d5f6ba · HTTP 409 · 2026-11-16T14:18:38.389Z
- NX_NEG_10_1: CorrelationId 6048befb-1845-44c5-b6d4-f5a443f1dbb7 (echoed in correlationid header) · TransactionId 6048befb-1845-44c5-b6d4-f5a443f1dbb7 · HTTP 409 · 2026-11-16T14:18:39.624Z
- NX_EDGE_02_1: CorrelationId e9d9dd7e-cdfd-44c6-abc3-cd7b34c40004 (echoed in correlationid header) · TransactionId e9d9dd7e-cdfd-44c6-abc3-cd7b34c40004 · HTTP 409 · 2026-11-16T14:18:42.619Z
- NX_EDGE_02_2: CorrelationId 9b9127f7-2416-4549-b9d8-0c59ef9ded94 (echoed in correlationid header) · TransactionId 9b9127f7-2416-4549-b9d8-0c59ef9ded94 · HTTP 409 · 2026-11-16T14:18:43.001Z
- NX_EDGE_06_1: CorrelationId a746be51-0780-458d-a2ee-8cc21ef4dd3e (echoed in correlationid header) · TransactionId a746be51-0780-458d-a2ee-8cc21ef4dd3e · HTTP 409 · 2026-11-16T14:18:44.179Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "availabilityId": "11c0af7a-f810-490f-820d-6ea4e2a37632&yARFY9IAAAQ+80WY2SQxMWMwYWY3YS1mODEwLTQ5MGYtODIwZC02ZWE0ZTJhMzc2MzLAAcPAk…(1501 chars)",
  "responseId": "df1f66ef-9a91-4996-9cd3-3db9f1f6fd57",
  "isDebug": false
}
```

Response Payload (Evidence)
```json
{
  "Status": 409,
  "TransactionId": "1acd6b80-0220-409c-8152-863c19858239",
  "ErrorCode": "NDC-INT-UNC-Z9999",
  "ErrorMessage": "NDC-INT-UNC-Z9999",
  "Context": [
    {
      "Name": "18",
      "Value": "A bad availability specification was found. - A bad availability specification was found."
    }
  ],
  "OriginalSupplierRequest": "<raw Galileo SOAP, 2252 chars, contains TargetBranch=\"***masked******\"> <SOAP-ENV:Envelope xmlns:com=\"http://www.travelport.com/schema/common_v52_0\" xmlns:air=\"http://www.travelport.com/schema/air_v52_0\" xmlns:SOAP-ENV=\"http://schemas.xmlsoap.org/soap/envelope/\"> <SOAP-ENV:Header /> <SOAP-ENV:Body> <air:AvailabilitySearchReq Trace…",
  "OriginalSupplierResponse": "<raw Galileo SOAP, 787 chars> <SOAP:Envelope xmlns:SOAP=\"http://schemas.xmlsoap.org/soap/envelope/\"><SOAP:Body><SOAP:Fault><faultcode>Server.System</faultcode><faultstring>A bad availability specification was found.</faultstring><detail><common_v52_0:ErrorInfo xmlns:common_v52_0=\"http://ww…"
}
```

---

<!-- BUG-25 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67468 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67468 · evidence: evidence/BUG-25/ (17 files) · cases: GAL-MST-PS-005, GAL-MST-PS-006 -->

Bug Report
Title: [Galileo][V2][AddPassengerDetails] – AddPassengerDetails accepts an expired passport and a passport expiring within 6 months of travel

Description
AddPassengerDetails returns HTTP 200 for a passport with expirationDate 2025-01-01 (already expired) and for one expiring 2027-01-10 (< 6 months after the 2026-12-16 departure). Invalid travel documents pass through to the booking. 2 test case(s).

Linked master test cases (2): GAL-MST-PS-005 (TC-PAX-003), GAL-MST-PS-006 (TC-PAX-004).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 8eb4569c-e257-497d-840f-4eba115f4cc6) with body: CAI-JED 2026-12-16, passengers 1 ADT, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 4b3d2192-13b2-4295-92d8-3a5e62b6d788) with body: availabilityId + responseId 2ab529e1-9f43-4691-be31-a48bd51b7b15 from the Availability response, bookingClassIds for 1 journey(s) with RBD C → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 5016d317-d616-4722-83a4-447097e85ca3) with body: ResponseId 2ab529e1-9f43-4691-be31-a48bd51b7b15, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 163c420c-49aa-4f8e-9f72-55893f7a057b) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 1 passenger(s) with passport and contact → HTTP 200.
5. Observe: passport expired 2025-01-01 → HTTP 200 (326 ms). ISSUES: passport expired 2025-01-01: accepted with HTTP 200 although the input is invalid

Actual Result
passport expired 2025-01-01 → HTTP 200 (326 ms). ISSUES: passport expired 2025-01-01: accepted with HTTP 200 although the input is invalid

Expected Result
HTTP 400 for expired passports and for passports valid for less than the required period after travel.

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- AddPassengerDetails (api/v2/Passenger/AddPassengerDetails)

Correlation ID / Trace ID
- PAX_003_1: CorrelationId 163c420c-49aa-4f8e-9f72-55893f7a057b (echoed in correlationid header) · responseId eb9b7ebc-bee2-4201-aa8e-02c111891c3b · HTTP 200 · 2026-11-16T14:19:15.401Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "fareConfirmResponseId": "148d10d5-7b80-4f41-8294-c6be1ea9ef5f",
  "SelectedOfferId": "Vl7QQHTqWDKAbXSQHAAAAA==&yA2cY9IAACjR8C2U2SRjNWE2MGNkYy1mZWUwLTQ5YjEtYWE4NS1hNGFkMTRmMzNhMmaYmbhWbDdRUUhUcVdES…(4677 chars)",
  "passengersList": {
    "Pax1": {
      "title": "Mr",
      "name": {
        "first": "mohamed",
        "middle": "",
        "last": "Khal"
      },
      "nationality": "EG",
      "residentCountry": "EG",
      "birthDate": "1988-02-15T00:00:00.000Z",
      "gender": "male",
      "passengerTypeCode": "ADT",
      "contactRefId": "0",
      "travelDocument": {
        "name": {
          "first": "mohamed",
          "middle": "",
          "last": "Khal"
        },
        "nationality": "EG",
        "expirationDate": "2025-01-01T00:00:00.000Z",
        "issuanceDate": "2023-10-01T00:00:00.000Z",
        "documentNumber": "A12345611",
        "documentType": "PASSPORT",
        "gender": "male",
        "birthCountry": "EG",
        "birthDate": "1988-02-15T00:00:00.000Z",
        "issuanceCountryCode": "EG"
      }
    }
  },
  "contactsList": {
    "0": {
      "Email": "qa.galileo@example.com",
      "phone": {
        "type": "Personal",
        "countryDialingCode": "+20",
        "phoneNumber": "0121574236"
      },
      "Address": {
        "Line1": "New Cairo",
        "Line2": "Floor 8",
        "City": "CAIRO",
        "CountryCode": "EG"
      }
    }
  }
}
```

Response Payload (Evidence)
```json
{
  "offerId": "c70476df-079b-4489-ad17-3848d591a9dc&yBMbY9IAABM68AaUgbhWbDdRUUhUcVdES0Flb1JRSEEBAPjNPT2ak6dtb2hhbWVkpEtoYWyg1…(6565 chars)",
  "responseId": "eb9b7ebc-bee2-4201-aa8e-02c111891c3b"
}
```

---

<!-- BUG-26 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67469 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67469 · evidence: evidence/BUG-26/ (13 files) · cases: GAL-MST-SF-017, GAL-MST-SF-018, GAL-MST-SF-020 -->

Bug Report
Title: [Galileo][V2][SelectAvailability] – SelectAvailability accepts unknown journeyRefId/segmentRefId and a bookingClassId from another journey

Description
SelectAvailability returns HTTP 200 with an offerId when bookingClassIds contains an unknown journeyRefId, an unknown segmentRefId, or a bookingClassId that belongs to a different journey. The keys are not validated against the availability session; the error surfaces later or the wrong flight is priced. 3 test case(s).

Linked master test cases (3): GAL-MST-SF-017 (TC-SELECTAVAIL-NEG-09), GAL-MST-SF-018 (TC-SELECTAVAIL-NEG-10), GAL-MST-SF-020 (TC-SELECTAVAIL-NEG-12).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 9b8d658c-61ff-4242-abb4-33bd5a17a66b) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Galileo, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 4dcefc3f-29dd-4da4-8e31-487ce6853ec0) with body: availabilityId + responseId df1f66ef-9a91-4996-9cd3-3db9f1f6fd57 from the Availability response, bookingClassIds for 1 journey(s) with RBD Y → HTTP 200.
3. Observe: unknown journeyRefId → HTTP 200 (355 ms). ISSUES: unknown journeyRefId: accepted with HTTP 200 although the input is invalid

Actual Result
unknown journeyRefId → HTTP 200 (355 ms). ISSUES: unknown journeyRefId: accepted with HTTP 200 although the input is invalid

Expected Result
HTTP 400 naming the invalid journeyRefId/segmentRefId/bookingClassId.

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- SelectAvailability (api/V2/FlightSearch/SelectAvailability)

Correlation ID / Trace ID
- SEL_NEG_09_1: CorrelationId 4dcefc3f-29dd-4da4-8e31-487ce6853ec0 (echoed in correlationid header) · responseId df1f66ef-9a91-4996-9cd3-3db9f1f6fd57 · HTTP 200 · 2026-11-16T14:18:46.707Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "availabilityId": "11c0af7a-f810-490f-820d-6ea4e2a37632&yARFY9IAAAQ+80WY2SQxMWMwYWY3YS1mODEwLTQ5MGYtODIwZC02ZWE0ZTJhMzc2MzLAAcPAk…(1501 chars)",
  "responseId": "df1f66ef-9a91-4996-9cd3-3db9f1f6fd57",
  "bookingClassIds": {
    "UNKNOWNJOURNEY==": {
      "33TSQHVqWDKAmxAKHAAAAA==": "33TSQHVqWDKAmxAKHAAAAA==~33TSQHVqWDKAmxAKHAAAAA==~Y&yAFbY9IAAAIN/zud2SQxMWMwYWY3YS1mODEwLTQ5MGYtODIwZC02ZWE0ZT…(520 chars)"
    }
  }
}
```

Response Payload (Evidence)
```json
{
  "responseId": "df1f66ef-9a91-4996-9cd3-3db9f1f6fd57",
  "supplier": "Galileo",
  "offerId": "b6e5b9c374e844a4958dd56dcc25a35a&mdkkODAxMDYxMWEtYTg5My00NGU5LWFjNTgtOTA4Yjk5ODY3MmUykdwAHbgzM1RTUUhWcVdES0Fte…(357 chars)"
}
```

---

<!-- BUG-27 · Severity 4 - Low · Priority 3 · Azure DevOps Bug #67470 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67470 · evidence: evidence/BUG-27/ (7 files) · cases: GAL-MST-SF-051, GAL-MST-SF-053 -->

Bug Report
Title: [Galileo][V2][SelectAvailability] – SelectAvailability/FareConfirm accept ids that are more than 2 hours old

Description
Ids from searches/selections made more than 2 hours earlier are still accepted by SelectAvailability and FareConfirm (HTTP 200), contrary to the 1-hour expiry expected by the test cases. The session TTL is undocumented; stale availability can be priced without a fresh search. 2 test case(s).

Linked master test cases (2): GAL-MST-SF-051 (TC-SELECTAVAIL-EDGE-10), GAL-MST-SF-053 (TC-FC-009).
Severity: 4 - Low · Priority: 3 · Parent: User Story 64105.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-4.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: c2dc9c43-161c-4538-a0fe-194250a8dbfe) with body: availabilityId + responseId 4e49a4e4-ea0d-4b03-8c49-4ab6f720a0cb from the Availability response, bookingClassIds for 1 journey(s) with RBD T → HTTP 200.
2. Observe: Select with ids from 2026-11-16T12:14:01.750Z → HTTP 200 (304 ms). ISSUES: Select with ids from 2026-11-16T12:14:01.750Z: accepted with HTTP 200 although the input is invalid

Actual Result
Select with ids from 2026-11-16T12:14:01.750Z → HTTP 200 (304 ms). ISSUES: Select with ids from 2026-11-16T12:14:01.750Z: accepted with HTTP 200 although the input is invalid

Expected Result
Ids older than the documented TTL are rejected with a classified 4xx (e.g. 410 'Search expired – search again').

Affected Supplier / Version
- Supplier: Galileo
- Version: V2

Affected Endpoint
- SelectAvailability (api/V2/FlightSearch/SelectAvailability)

Correlation ID / Trace ID
- SEL_EDGE_10_1: CorrelationId c2dc9c43-161c-4538-a0fe-194250a8dbfe (echoed in correlationid header) · responseId 4e49a4e4-ea0d-4b03-8c49-4ab6f720a0cb · HTTP 200 · 2026-11-16T14:18:47.736Z

Request Payload (Evidence)
```json
{
  "supplier": "Galileo",
  "credentialsSelector": "EGY",
  "availabilityId": "19d14579-3abc-413b-aabb-557bf007e83c&yAQ7Y9IAAAQ08z+Y2SQxOWQxNDU3OS0zYWJjLTQxM2ItYWFiYi01NTdiZjAwN2U4M2PAAcPAk…(1489 chars)",
  "responseId": "4e49a4e4-ea0d-4b03-8c49-4ab6f720a0cb",
  "bookingClassIds": {
    "Xik2OHSqWDKARNIUHAAAAA==": {
      "Xik2OHSqWDKARNIUHAAAAA==": "Xik2OHSqWDKARNIUHAAAAA==~Xik2OHSqWDKARNIUHAAAAA==~T&yAFeY9IAAAIN/zud2SQxOWQxNDU3OS0zYWJjLTQxM2ItYWFiYi01NTdiZj…(524 chars)"
    }
  }
}
```

Response Payload (Evidence)
```json
{
  "responseId": "4e49a4e4-ea0d-4b03-8c49-4ab6f720a0cb",
  "supplier": "Galileo",
  "offerId": "646e58c89a104e3aa9d7c844660655f6&mdkkMjdjNTk5NTUtYTY2OC00MGEzLTg4YWEtMGU4ZTIwYmJhN2I4kdwAHbhYaWsyT0hTcVdES0FST…(357 chars)"
}
```
