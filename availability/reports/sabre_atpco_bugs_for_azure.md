# SabreAtpco V2 – Consolidated Bug Reports for Azure DevOps (parent User Story 67726)

Generated 2026-11-17T15:05:22.409Z from the live run on Common Interface staging (https://ndc-integration-stg-ne-9.azurewebsites.net/). 14 bugs; each groups every FAIL / DEFECT / BLOCKED master test case with the same root cause. API key redacted; raw Sabre SOAP trimmed.

---

<!-- BUG-01 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67878 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67878 · evidence: evidence/BUG-01/ (22 files) · cases: ATP-MST-HR-001, ATP-MST-HR-003 -->

Bug Report
Title: [SabreAtpco][V2][Hold] – Departure time differs between Availability/FareConfirm (00:50) and the held booking (01:05) for MS673

Description
In SabreAtpco V2, MS673 CAI-JED on 16 Dec is returned by Availability and FareConfirm departing 00:50 (arriving 04:00), but the held booking created from that offer departs 01:05 (arriving 04:15). This results in consumers being sold one schedule and booked on another.

Linked master test cases (2): ATP-MST-HR-001 (TC-E2E-001), ATP-MST-HR-003 (TC-HOLD-007).
Severity: 2 - High · Priority: 1 · Parent: User Story 67726.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: dbcbb618-9b09-4d16-b778-ca870ba190cc) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreAtpco, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 7f391ec4-d424-42c1-a20a-b911ad5b75f4) with body: availabilityId + responseId a174ba0a-dc81-4e47-9e1c-381e06bb9d01 from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: b0339350-4dd0-495e-8344-bbdb3cc102ff) with body: ResponseId a174ba0a-dc81-4e47-9e1c-381e06bb9d01, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 2fdac587-2391-4429-bd48-d2be5a8475aa) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightBooking/Hold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 2999ec4b-5f59-4ae9-a4ee-70340b541513) with body: fareConfirmResponseId + SeatMap offerId, passengersSelectedSeats {} → HTTP 200.
6. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightBooking/CancelAfterHold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: b3d1a869-600c-405b-b35c-afc60417d974) with body: supplier SabreAtpco, CredentialsSelector EGY, pnr RZRCYG, gdsPNR , bookingToken (omitted)… → HTTP 409.
7. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightBooking/Retrieve (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: abc7a8b3-8f61-4e3c-9a09-c7709e224640) with body: supplier SabreAtpco, CredentialsSelector EGY, pnr RZRCYG, gdsPNR , bookingToken (omitted)…, SurName Khal → HTTP 200.
8. Observe: One-way CAI-JED 2 ADT + 1 INF MS673: Availability → Select → FareConfirm → AddPax → (SeatMap HTTP 409 OperationNotSupported 'SabreAtpco does not exists' (164 ms)) → Hold RZRCYG → CancelAfterHold HTTP 409 OperationNotSupported 'SabreAtpco does not exists' (397 ms) → Retrieve after cancel HTTP 200 (2441 ms) status OnHold. Carry-over differences: MS673 dep FC 2026-12-16T00:50:00 vs Hold 2026-12-16T01:05:00; MS673 arr FC 2026-12-16T04:00:00 vs Hold 2026-12-16T04:15:00.

Actual Result
One-way CAI-JED 2 ADT + 1 INF MS673: Availability → Select → FareConfirm → AddPax → (SeatMap HTTP 409 OperationNotSupported 'SabreAtpco does not exists' (164 ms)) → Hold RZRCYG → CancelAfterHold HTTP 409 OperationNotSupported 'SabreAtpco does not exists' (397 ms) → Retrieve after cancel HTTP 200 (2441 ms) status OnHold. Carry-over differences: MS673 dep FC 2026-12-16T00:50:00 vs Hold 2026-12-16T01:05:00; MS673 arr FC 2026-12-16T04:00:00 vs Hold 2026-12-16T04:15:00.

Expected Result
departureDateTime/arrivalDateTime identical across Availability, FareConfirm and Hold for the same segment.

Affected Supplier / Version
- Supplier: SabreAtpco
- Version: V2

Affected Endpoint
- Hold (api/v2/FlightBooking/Hold)

Correlation ID / Trace ID
- HF_HOLD: CorrelationId 2999ec4b-5f59-4ae9-a4ee-70340b541513 (echoed in correlationid header) · HTTP 200 · 2026-11-17T14:29:53.068Z
- HF_CANCEL: CorrelationId b3d1a869-600c-405b-b35c-afc60417d974 (echoed in correlationid header) · TransactionId b3d1a869-600c-405b-b35c-afc60417d974 · HTTP 409 · 2026-11-17T14:29:53.466Z
- HF_RET_AFTER_CANCEL: CorrelationId abc7a8b3-8f61-4e3c-9a09-c7709e224640 (echoed in correlationid header) · HTTP 200 · 2026-11-17T14:29:55.908Z

Request Payload (Evidence)
```json
{
  "fareConfirmResponseId": "b614cb5d-af15-427f-8e38-14b7b86650f9",
  "SelectedOfferId": "524a982c-1452-4c7b-836a-a6ade3166f17&lMCDpFBheDGaAZOnbW9oYW1lZKCkS2hhbNb/IhY4gAEBoTCak6dtb2hhbWVkoKRLaGFsokVH1…(665 chars)",
  "supplier": "SabreAtpco",
  "credentialsSelector": "EGY"
}
```

Response Payload (Evidence)
```json
{
  "supplier": "SabreAtpco",
  "pnr": "RZRCYG",
  "gdsPNR": "",
  "bookingToken": "",
  "voidCapability": "None",
  "holdExpirationDate": "2026-12-16T00:00:00+00:00",
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "1": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "23"
      ]
    }
  },
  "flightSegments": {
    "23": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T01:05:00",
      "arrivalDateTime": "2026-12-16T04:15:00",
      "departureTerminal": "SEASONAL TERMINAL",
      "arrivalTerminal": "TERMINAL 1",
      "flightTime": 130,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "673",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "673",
      "equipment": "738"
    }
  },
  "priceClasses": {
    "ADT-23": {
      "priceClassName": "YRSEGO",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "IsRefundable: True",
        "IsChangeable: True",
        "…2 more"
      ]
    },
    "INF-23": {
      "priceClassName": "YRSEGO/IN90",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "IsRefundable: True",
        "IsChangeable: True",
        "…2 more"
      ]
    }
  },
  "baggageDetails": {
    "ADT-23": {
      "carryOnBaggage": "MaximumNumberOfPieces: 1 pieces",
      "checkInBaggage": "MaximumNumberOfPieces: 2 pieces, MaximumWeightInKilograms: 23 kg, MaximumSize: 158 cm"
    },
    "INF-23": {
      "carryOnBaggage": "MaximumNumberOfPieces: 0 pieces",
      "checkInBaggage": "MaximumNumberOfPieces: 1 pieces"
    }
  },
  "passengersList": {
    "1": {
      "title": "MR",
      "name": {
        "first": "MOHAMED",
        "middle": null,
        "last": "KHAL"
      },
      "birthDate": "1988-02-15T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "CI-1",
      "travelDocument": {
        "name": {
          "first": "MOHAMED",
          "middle": "",
          "last": "KHAL"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00",
        "issuanceDate": "2023-10-01T00:00:00Z",
        "documentNumber": "A12345611",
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
    "2": {
      "title": "MRS",
      "name": {
        "first": "AHMED",
        "middle": null,
        "last": "HASSAN"
      },
      "birthDate": "1988-03-15T00:00:00",
      "gender": "Female",
      "passengerTypeCode": "ADT",
      "contactRefId": "CI-2",
      "travelDocument": {
        "name": {
          "first": "AHMED",
          "middle": "",
          "last": "HASSAN"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00",
        "issuanceDate": "2023-10-01T00:00:00Z",
        "documentNumber": "A12345612",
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
    },
    "3": {
      "title": "MSTR",
      "name": {
        "first": "YOUSSEF",
        "middle": null,
        "last": "NABIL"
      },
      "birthDate": "2026-01-10T00:00:00",
      "gender": "None",
      "passengerTypeCode": "INF",
      "contactRefId": "CI-3",
      "travelDocument": {
        "name": {
          "first": "YOUSSEF",
          "middle": "",
          "last": "NABIL"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00",
        "issuanceDate": "2023-10-01T00:00:00Z",
        "documentNumber": "A12345613",
        "documentType": "Passport",
        "gender": "None",
        "birthCountry": "EG",
        "birthDate": "2026-01-10T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": "1",
      "nationality": "EG",
      "residentCountry": "EG",
      "age": 0
    }
  },
  "contacts": {
    "CI-1": {
      "email": "qa.atpco@example.com",
      "phone": {
        "type": "Personal",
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
    "CI-2": {
      "email": "qa.atpco@example.com",
      "phone": {
        "type": "Personal",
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
    "CI-3": {
      "email": "qa.atpco@example.com",
      "phone": {
        "type": "Personal",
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

<!-- BUG-02 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67879 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67879 · evidence: evidence/BUG-02/ (32 files) · cases: ATP-MST-SR-005, ATP-MST-SR-006, ATP-MST-SR-007, ATP-MST-SR-008, ATP-MST-SR-010, ATP-MST-SR-012, ATP-MST-CS-002, ATP-MST-CS-003, ATP-MST-CS-004, ATP-MST-CS-005, ATP-MST-CS-006, ATP-MST-CS-007, ATP-MST-CS-008, ATP-MST-CN-006, ATP-MST-PT-004, ATP-MST-SF-049 -->

Bug Report
Title: [SabreAtpco][V2][FareConfirm] – FareConfirm rejects offers returned by Availability with 409 'NO COMBINABLE FARES / NO FARE FOR CLASS USED'

Description
In SabreAtpco V2, many classes offered by Availability and accepted by SelectAvailability (e.g. MS901 T, MH4795 F, BA117 L, VS3 N, AY/AS/AF codeshares, LH587+UA8871) fail at FareConfirm with HTTP 409 NDC-INT-UNC-Z9999 "NO COMBINABLE FARES FOR CLASS USED", "NO FARE FOR CLASS USED" or "NO SOLUTION PASSED INTERLINE TICKETING VALIDATION". This results in consumers selecting flights and classes that can never be priced.

Linked master test cases (16): ATP-MST-SR-005 (GAL-AV-SR-04), ATP-MST-SR-006 (GAL-AV-SR-05), ATP-MST-SR-007 (GAL-AV-SR-06), ATP-MST-SR-008 (GAL-AV-SR-07), ATP-MST-SR-010 (GAL-AV-SR-09), ATP-MST-SR-012 (GAL-AV-SR-11), ATP-MST-CS-002 (GAL-AV-CS-02), ATP-MST-CS-003 (GAL-AV-CS-03), ATP-MST-CS-004 (GAL-AV-CS-04), ATP-MST-CS-005 (GAL-AV-CS-05), ATP-MST-CS-006 (GAL-AV-CS-06), ATP-MST-CS-007 (GAL-AV-CS-07), ATP-MST-CS-008 (GAL-AV-CS-08), ATP-MST-CN-006 (GAL-AV-CN-05), ATP-MST-PT-004 (TC-FC-003), ATP-MST-SF-049 (TC-SELECTAVAIL-EDGE-08).
Severity: 2 - High · Priority: 1 · Parent: User Story 67726.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ce031e66-ef7f-4a62-9124-3dfa4e46b9cd) with body: CAI-DXB 2026-12-12, passengers 1 ADT, supplier SabreAtpco, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 96ef067d-d1f2-4f38-93e1-4bcf12561eb4) with body: availabilityId + responseId 8e0a91d9-a127-4289-8265-345d944356ba from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 11f2de42-4005-4e94-b40f-f37f31ba8365) with body: ResponseId 8e0a91d9-a127-4289-8265-345d944356ba, selectedOfferId = SelectAvailability offerId → HTTP 409.
4. Observe: SV386 out / MS644 back → HTTP 409 NDC-INT-UNC-Z9999 'NO COMBINABLE FARES FOR CLASS USED | Error during Processing' (1084 ms). ISSUES: SV386 out / MS644 back: raw supplier/internal payload in the error body

Actual Result
SV386 out / MS644 back → HTTP 409 NDC-INT-UNC-Z9999 'NO COMBINABLE FARES FOR CLASS USED | Error during Processing' (1084 ms). ISSUES: SV386 out / MS644 back: raw supplier/internal payload in the error body

Expected Result
Availability returns only classes that can be priced/ticketed for the credentials; FareConfirm errors are classified (e.g. 422 NO_FARE).

Affected Supplier / Version
- Supplier: SabreAtpco
- Version: V2

Affected Endpoint
- FareConfirm (api/v2/FlightSearch/FareConfirm)

Correlation ID / Trace ID
- AV_OW_CAI-DXB: CorrelationId ce031e66-ef7f-4a62-9124-3dfa4e46b9cd (echoed in correlationid header) · responseId 8e0a91d9-a127-4289-8265-345d944356ba · availabilityId 29acc06a-e7ea-4771-b618-588e0084d7b9&x8lj0gA… · HTTP 200 · 2026-11-17T14:27:43.673Z
- SR4_SEL: CorrelationId 96ef067d-d1f2-4f38-93e1-4bcf12561eb4 (echoed in correlationid header) · responseId 8e0a91d9-a127-4289-8265-345d944356ba · HTTP 200 · 2026-11-17T14:28:23.645Z
- SR4_FC: CorrelationId 11f2de42-4005-4e94-b40f-f37f31ba8365 (echoed in correlationid header) · TransactionId 11f2de42-4005-4e94-b40f-f37f31ba8365 · HTTP 409 · 2026-11-17T14:28:24.837Z
- SR5_FC: CorrelationId ac733044-c449-464b-a3bf-8038f99df05a (echoed in correlationid header) · TransactionId ac733044-c449-464b-a3bf-8038f99df05a · HTTP 409 · 2026-11-17T14:28:24.840Z
- SR6_FC: CorrelationId d27a9571-b9a5-4972-868a-db7e13a28868 (echoed in correlationid header) · TransactionId d27a9571-b9a5-4972-868a-db7e13a28868 · HTTP 409 · 2026-11-17T14:28:24.948Z
- SR7_FC: CorrelationId 5894c8f7-0ad2-4cda-99a6-581b830c6e1f (echoed in correlationid header) · TransactionId 5894c8f7-0ad2-4cda-99a6-581b830c6e1f · HTTP 409 · 2026-11-17T14:28:25.905Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreAtpco",
  "credentialsSelector": "EGY",
  "ResponseId": "8e0a91d9-a127-4289-8265-345d944356ba",
  "selectedOfferId": "e153b171-6961-4e9a-aae9-b392cf4967d4&lMCRlsDW/2scy3CjQ0FJo0RYQpGawKFUzQOF1v9rHMtw1v9rHRZwo0NBSaNEWEKiTVOiTVPAkJGTwKNBRFQBkZPAo0FEVAE="
}
```

Response Payload (Evidence)
```json
{
  "Status": 409,
  "TransactionId": "11f2de42-4005-4e94-b40f-f37f31ba8365",
  "ErrorCode": "NDC-INT-UNC-Z9999",
  "ErrorMessage": "NDC-INT-UNC-Z9999",
  "Context": [
    {
      "Name": "PROCESS",
      "Value": "NO COMBINABLE FARES FOR CLASS USED"
    },
    {
      "Name": "ERR",
      "Value": "Error during Processing"
    }
  ],
  "OriginalSupplierRequest": "<raw Galileo SOAP, 1205 chars> {\"OTA_AirLowFareSearchRQ\":{\"OriginDestinationInformation\":[{\"DepartureDateTime\":\"2026-12-12T04:20:00\",\"DestinationLocation\":{\"LocationCode\":\"DXB\"},\"OriginLocation\":{\"LocationCode\":\"CAI\"},\"TPA_Extensions\":{\"Flight\":[{\"Airline\":{\"Marketing\":\"MS\",\"Operating\":\"MS\"…",
  "OriginalSupplierResponse": "<raw Galileo SOAP, 692 chars> {\"groupedItineraryResponse\":{\"version\":\"6.7.2\",\"messages\":[{\"severity\":\"Info\",\"type\":\"SERVER\",\"code\":\"GCA14-ISELL-TN-00-3CQT\",\"text\":\"27131\"},{\"severity\":\"Info\",\"type\":\"WORKERTHREAD\",\"code\":\"TRANSACTIONID\",\"text\":\"7701983025402413068\"},{\"severity\":\"Info\",\"type…"
}
```

---

<!-- BUG-03 · Severity 4 - Low · Priority 3 · Azure DevOps Bug #67880 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67880 · evidence: evidence/BUG-03/ (4 files) · cases: ATP-MST-AV-033 -->

Bug Report
Title: [SabreAtpco][V2][Availability] – Lower-case airport codes are echoed un-normalised in originDestinations

Description
In SabreAtpco V2, a search with origin "cai" and destination "jed" succeeds, but originDestinations[0] echoes "cai"/"jed" while journeys and segments use "CAI"/"JED". This results in consumers failing to match the origin-destination block to its journeys by airport code.

Linked master test cases (1): ATP-MST-AV-033 (TC-AVAIL-NEG-15).
Severity: 4 - Low · Priority: 3 · Parent: User Story 67726.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 63686088-01d7-4fdd-bed8-92e7eeded518) with body: cai-jed 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreAtpco, credentialsSelector EGY → HTTP 200.
2. Observe: HTTP 200 [cai-jed:9] (2024 ms); originDestinations[0] echoed as 'cai-jed' while journeys/segments use upper case.

Actual Result
HTTP 200 [cai-jed:9] (2024 ms); originDestinations[0] echoed as 'cai-jed' while journeys/segments use upper case.

Expected Result
Airport codes normalised to upper case everywhere in the response.

Affected Supplier / Version
- Supplier: SabreAtpco
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_NEG_15_1: CorrelationId 63686088-01d7-4fdd-bed8-92e7eeded518 (echoed in correlationid header) · responseId 110ca7da-1294-42f7-bd9d-b7a8860ebd96 · availabilityId 963277a0-dd10-4da0-bf1d-41355a22f5e0&x89j0gA… · HTTP 200 · 2026-11-17T14:28:53.666Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreAtpco",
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
  "isDebug": true
}
```

Response Payload (Evidence)
```json
{
  "availabilityId": "963277a0-dd10-4da0-bf1d-41355a22f5e0&x89j0gAAANzwT5fZJDk2MzI3N2EwLWRkMTAtNGRhMC1iZjFkLTQxMzU1YTIyZjVlMAHDkZOjY…(317 chars)",
  "responseId": "110ca7da-1294-42f7-bd9d-b7a8860ebd96",
  "supplier": "SabreAtpco",
  "pageNumber": 1,
  "journeys": {
    "P1-J0": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S0"
      ]
    },
    "P1-J1": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S1"
      ]
    },
    "P1-J2": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S2"
      ]
    },
    "P1-J3": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S3"
      ]
    },
    "P1-J4": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S4"
      ]
    },
    "P1-J5": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S5"
      ]
    },
    "P1-J6": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S6"
      ]
    },
    "P1-J7": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S7"
      ]
    },
    "P1-J8": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S8"
      ]
    }
  },
  "flightSegments": {
    "P1-S0": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T00:50:00",
      "arrivalDateTime": "2026-12-16T04:00:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 130,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "673",
      "equipment": "738"
    },
    "P1-S1": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T01:00:00",
      "arrivalDateTime": "2026-12-16T04:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "SV",
      "marketingFlightNumber": "386",
      "equipment": "330"
    },
    "P1-S2": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T01:00:00",
      "arrivalDateTime": "2026-12-16T04:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "MH",
      "marketingFlightNumber": "4770",
      "equipment": "330"
    },
    "P1-S3": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T02:25:00",
      "arrivalDateTime": "2026-12-16T05:40:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 135,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "665",
      "equipment": "738"
    },
    "P1-S4": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T02:50:00",
      "arrivalDateTime": "2026-12-16T06:00:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "MH",
      "marketingFlightNumber": "4795",
      "equipment": "330"
    },
    "P1-S5": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T03:10:00",
      "arrivalDateTime": "2026-12-16T06:15:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 125,
      "operatingCarrierCode": "NE",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "NE",
      "marketingFlightNumber": "170",
      "equipment": "320"
    },
    "P1-S6": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T03:35:00",
      "arrivalDateTime": "2026-12-16T06:45:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "SV",
      "marketingFlightNumber": "308",
      "equipment": "330"
    },
    "P1-S7": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T03:35:00",
      "arrivalDateTime": "2026-12-16T06:45:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "GA",
      "marketingFlightNumber": "9664",
      "equipment": "330"
    },
    "P1-S8": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T04:45:00",
      "arrivalDateTime": "2026-12-16T07:55:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 130,
      "operatingCarrierCode": "NP",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "NP",
      "marketingFlightNumber": "327",
      "equipment": "320"
    }
  },
  "originDestinations": [
    {
      "origin": "cai",
      "destination": "jed",
      "departureDate": "2026-12-16T00:00:00Z",
      "journeys": [
        {
          "journeyRefId": "P1-J0",
          "segments": [
            "{…}"
          ]
        },
        {
          "journeyRefId": "P1-J1",
          "segments": [
            "{…}"
          ]
        },
        "…7 more"
      ]
    }
  ],
  "hasMoreResults": true,
  "supplierRequest": "<soap-env:Envelope xmlns:eb=\"http://www.ebxml.org/namespaces/messageHeader\" xmlns:wsse=\"http://schemas.xmlsoap…(2949 chars)",
  "supplierResponse": "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<soap-env:Envelope xmlns:soap-env=\"http://schemas.xmlsoap.org/soap/enve…(31349 chars)"
}
```

---

<!-- BUG-04 · Severity 4 - Low · Priority 3 · Azure DevOps Bug #67882 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67882 · evidence: evidence/BUG-04/ (4 files) · cases: ATP-MST-AV-028 -->

Bug Report
Title: [SabreAtpco][V2][Availability] – Passenger count sent as a string is accepted

Description
In SabreAtpco V2, Availability accepts passengers[].count sent as the string "2" and runs the search. This results in lenient contract handling that hides client integration errors.

Linked master test cases (1): ATP-MST-AV-028 (TC-AVAIL-NEG-10).
Severity: 4 - Low · Priority: 3 · Parent: User Story 67726.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 0c68acd5-6d03-45d8-bece-1afeff6a17bc) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreAtpco, credentialsSelector EGY → HTTP 200.
2. Observe: count '2' (string) → HTTP 200 [CAI-JED:9] (2161 ms). ISSUES: count '2' (string): accepted with HTTP 200 although the input is invalid

Actual Result
count '2' (string) → HTTP 200 [CAI-JED:9] (2161 ms). ISSUES: count '2' (string): accepted with HTTP 200 although the input is invalid

Expected Result
HTTP 400 'count must be an integer'.

Affected Supplier / Version
- Supplier: SabreAtpco
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_NEG_10_1: CorrelationId 0c68acd5-6d03-45d8-bece-1afeff6a17bc (echoed in correlationid header) · responseId 4d4a3bc6-3054-4bc7-8ea8-5232828b3b84 · availabilityId 876fe5d2-bba6-4be6-ad68-795aa13c3254&x89j0gA… · HTTP 200 · 2026-11-17T14:28:53.606Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreAtpco",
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
  "isDebug": true
}
```

Response Payload (Evidence)
```json
{
  "availabilityId": "876fe5d2-bba6-4be6-ad68-795aa13c3254&x89j0gAAANzwT5fZJDg3NmZlNWQyLWJiYTYtNGJlNi1hZDY4LTc5NWFhMTNjMzI1NAHDkZOjQ…(317 chars)",
  "responseId": "4d4a3bc6-3054-4bc7-8ea8-5232828b3b84",
  "supplier": "SabreAtpco",
  "pageNumber": 1,
  "journeys": {
    "P1-J0": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S0"
      ]
    },
    "P1-J1": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S1"
      ]
    },
    "P1-J2": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S2"
      ]
    },
    "P1-J3": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S3"
      ]
    },
    "P1-J4": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S4"
      ]
    },
    "P1-J5": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S5"
      ]
    },
    "P1-J6": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S6"
      ]
    },
    "P1-J7": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S7"
      ]
    },
    "P1-J8": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S8"
      ]
    }
  },
  "flightSegments": {
    "P1-S0": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T00:50:00",
      "arrivalDateTime": "2026-12-16T04:00:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 130,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "673",
      "equipment": "738"
    },
    "P1-S1": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T01:00:00",
      "arrivalDateTime": "2026-12-16T04:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "SV",
      "marketingFlightNumber": "386",
      "equipment": "330"
    },
    "P1-S2": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T01:00:00",
      "arrivalDateTime": "2026-12-16T04:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "MH",
      "marketingFlightNumber": "4770",
      "equipment": "330"
    },
    "P1-S3": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T02:25:00",
      "arrivalDateTime": "2026-12-16T05:40:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 135,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "665",
      "equipment": "738"
    },
    "P1-S4": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T02:50:00",
      "arrivalDateTime": "2026-12-16T06:00:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "MH",
      "marketingFlightNumber": "4795",
      "equipment": "330"
    },
    "P1-S5": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T03:10:00",
      "arrivalDateTime": "2026-12-16T06:15:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 125,
      "operatingCarrierCode": "NE",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "NE",
      "marketingFlightNumber": "170",
      "equipment": "320"
    },
    "P1-S6": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T03:35:00",
      "arrivalDateTime": "2026-12-16T06:45:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "SV",
      "marketingFlightNumber": "308",
      "equipment": "330"
    },
    "P1-S7": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T03:35:00",
      "arrivalDateTime": "2026-12-16T06:45:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "GA",
      "marketingFlightNumber": "9664",
      "equipment": "330"
    },
    "P1-S8": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T04:45:00",
      "arrivalDateTime": "2026-12-16T07:55:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 130,
      "operatingCarrierCode": "NP",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "NP",
      "marketingFlightNumber": "327",
      "equipment": "320"
    }
  },
  "originDestinations": [
    {
      "origin": "CAI",
      "destination": "JED",
      "departureDate": "2026-12-16T00:00:00Z",
      "journeys": [
        {
          "journeyRefId": "P1-J0",
          "segments": [
            "{…}"
          ]
        },
        {
          "journeyRefId": "P1-J1",
          "segments": [
            "{…}"
          ]
        },
        "…7 more"
      ]
    }
  ],
  "hasMoreResults": true,
  "supplierRequest": "<soap-env:Envelope xmlns:eb=\"http://www.ebxml.org/namespaces/messageHeader\" xmlns:wsse=\"http://schemas.xmlsoap…(2949 chars)",
  "supplierResponse": "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<soap-env:Envelope xmlns:soap-env=\"http://schemas.xmlsoap.org/soap/enve…(31349 chars)"
}
```

---

<!-- BUG-05 · Severity 2 - High · Priority 2 · Azure DevOps Bug #67883 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67883 · evidence: evidence/BUG-05/ (6 files) · cases: ATP-MST-AV-055 -->

Bug Report
Title: [SabreAtpco][V2][Availability] – Availability returns HTTP 500 ServerError for departure date 9999-12-31

Description
In SabreAtpco V2, an Availability request with searchCriteria date 9999-12-31 returns HTTP 500 ServerError instead of a validation error. This results in an unhandled exception surfacing to consumers for an out-of-range date.

Linked master test cases (1): ATP-MST-AV-055 (TC-AVAIL-EDGE-06).
Severity: 2 - High · Priority: 2 · Parent: User Story 67726.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 8059f09c-310c-435d-990b-700482dc69db) with body: CAI-JED 0001-01-01, passengers 2 ADT + 1 INF, supplier SabreAtpco, credentialsSelector EGY → HTTP 400.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: b341e009-3b13-43a1-b98a-f70a1729b352) with body: CAI-JED 9999-12-31, passengers 2 ADT + 1 INF, supplier SabreAtpco, credentialsSelector EGY → HTTP 500.
3. Observe: 9999-12-31 → HTTP 500 ServerError (2678 ms); 0001-01-01 → HTTP 400 NDC-INT-TEC-A0001 'Date is required.' (145 ms). ISSUES: 9999-12-31: HTTP 500 ServerError (2678 ms) server error/timeout

Actual Result
9999-12-31 → HTTP 500 ServerError (2678 ms); 0001-01-01 → HTTP 400 NDC-INT-TEC-A0001 'Date is required.' (145 ms). ISSUES: 9999-12-31: HTTP 500 ServerError (2678 ms) server error/timeout

Expected Result
HTTP 400 'Departure date is outside the bookable window'.

Affected Supplier / Version
- Supplier: SabreAtpco
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_EDGE_06_1: CorrelationId b341e009-3b13-43a1-b98a-f70a1729b352 (echoed in correlationid header) · TransactionId b341e009-3b13-43a1-b98a-f70a1729b352 · HTTP 500 · 2026-11-17T14:29:01.893Z
- AV_EDGE_06_2: CorrelationId 8059f09c-310c-435d-990b-700482dc69db (echoed in correlationid header) · TransactionId 8059f09c-310c-435d-990b-700482dc69db · HTTP 400 · 2026-11-17T14:28:59.403Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreAtpco",
  "credentialsSelector": "EGY",
  "searchCriteria": [
    {
      "origin": "CAI",
      "destination": "JED",
      "date": "9999-12-31T00:00:00Z"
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
  "isDebug": true
}
```

Response Payload (Evidence)
```json
{
  "Status": 500,
  "TransactionId": "b341e009-3b13-43a1-b98a-f70a1729b352",
  "ErrorCode": "ServerError",
  "ErrorMessage": "Unknown error occured. Please keep the transaction id as a reference.",
  "Context": []
}
```

---

<!-- BUG-06 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67884 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67884 · evidence: evidence/BUG-06/ (8 files) · cases: ATP-MST-PT-012 -->

Bug Report
Title: [SabreAtpco][V2][FareConfirm] – FareConfirm reports a different cabin than Availability for the same booking class (EK926 F: FIRST → BUSINESS)

Description
In SabreAtpco V2, booking class F on EK926 CAI-DXB is listed under cabin FIRST in Availability, but FareConfirm prices the same rbd F with cabinCode BUSINESS. This results in consumers showing one cabin at search and another at pricing for the same seat product.

Linked master test cases (1): ATP-MST-PT-012 (GAL-AV-PT-06).
Severity: 2 - High · Priority: 1 · Parent: User Story 67726.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ce031e66-ef7f-4a62-9124-3dfa4e46b9cd) with body: CAI-DXB 2026-12-12, passengers 1 ADT, supplier SabreAtpco, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: bc820aa2-1c9f-4875-9364-dbd6d0f10165) with body: availabilityId + responseId 8e0a91d9-a127-4289-8265-345d944356ba from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: d5997997-67bc-43df-9aed-fb02eb1f360b) with body: ResponseId 8e0a91d9-a127-4289-8265-345d944356ba, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Observe: FareConfirm prices a different cabin than the one selected in Availability on 1 segment(s): SR1 EK926: FareConfirm cabin BUSINESS != availability cabin FIRST

Actual Result
FareConfirm prices a different cabin than the one selected in Availability on 1 segment(s): SR1 EK926: FareConfirm cabin BUSINESS != availability cabin FIRST

Expected Result
The cabin for a given RBD is identical in Availability and FareConfirm.

Affected Supplier / Version
- Supplier: SabreAtpco
- Version: V2

Affected Endpoint
- FareConfirm (api/v2/FlightSearch/FareConfirm)

Correlation ID / Trace ID
- AV_OW_CAI-DXB: CorrelationId ce031e66-ef7f-4a62-9124-3dfa4e46b9cd (echoed in correlationid header) · responseId 8e0a91d9-a127-4289-8265-345d944356ba · availabilityId 29acc06a-e7ea-4771-b618-588e0084d7b9&x8lj0gA… · HTTP 200 · 2026-11-17T14:27:43.673Z
- SR1_SEL: CorrelationId bc820aa2-1c9f-4875-9364-dbd6d0f10165 (echoed in correlationid header) · responseId 8e0a91d9-a127-4289-8265-345d944356ba · HTTP 200 · 2026-11-17T14:28:21.532Z
- SR1_FC: CorrelationId d5997997-67bc-43df-9aed-fb02eb1f360b (echoed in correlationid header) · responseId 120afd52-9da3-4362-89b0-56a27e0cacde · HTTP 200 · 2026-11-17T14:28:22.871Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreAtpco",
  "credentialsSelector": "EGY",
  "ResponseId": "8e0a91d9-a127-4289-8265-345d944356ba",
  "selectedOfferId": "4ff24d77-3198-4fd0-8ace-f7a4fbe372ae&lMCRlsDW/2scmjijQ0FJo0RYQpGawKFGzQOe1v9rHJo41v9rHOU4o0NBSaNEWEKiRUuiRUvAkJGTwKNBRFQBkZPAo0FEVAE="
}
```

Response Payload (Evidence)
```json
{
  "responseId": "120afd52-9da3-4362-89b0-56a27e0cacde",
  "supplier": "SabreAtpco",
  "journeys": {
    "1": {
      "origin": "CAI",
      "destination": "DXB",
      "numberOfStops": 0,
      "segmentRefIds": [
        "1"
      ]
    }
  },
  "flightSegments": {
    "1": {
      "origin": "CAI",
      "destination": "DXB",
      "departureDateTime": "2026-12-12T00:50:00",
      "arrivalDateTime": "2026-12-12T06:10:00",
      "departureTerminal": "2",
      "arrivalTerminal": "3",
      "flightTime": 200,
      "operatingCarrierCode": "EK",
      "operatingFlightNumber": "926",
      "marketingCarrierCode": "EK",
      "marketingFlightNumber": "926",
      "equipment": "388"
    }
  },
  "priceClasses": {
    "1": {
      "priceClassName": "FOOWFEG1",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "UPGRADE ELIGIBILITY",
        "15 PERCENT MILES EARNED",
        "…29 more"
      ]
    }
  },
  "baggageDetails": {
    "0": {
      "carryOnBaggage": "MaximumNumberOfPieces: 2 pieces, MaximumWeightInKilograms: 7 kg, MaximumSize: 115 cm",
      "checkInBaggage": "MaximumNumberOfPieces: 2 pieces, MaximumWeightInKilograms: 32 kg, MaximumSize: 150 cm"
    }
  },
  "selectedOffer": {
    "offerId": "d991d339-45a6-4f0a-8be4-243961dc6176&lsCoMTg4OTY2LjiRmsChRs0Dntb/axyaONb/axzlOKNDQUmjRFhCokVLokVLlq5GSVJTVCBGT…(253 chars)",
    "offerJourneys": [
      "1"
    ],
    "passengerFareBreakdown": [
      {
        "paxTotalAmount": {
          "amount": 188966.8,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 15278.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 173688,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQF",
            "amount": "{…}"
          },
          {
            "code": "YRI",
            "amount": "{…}"
          },
          "…11 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "1",
            "priceClassRefId": "1",
            "baggageDetailsRefId": "0",
            "cabinCode": "BUSINESS",
            "rbd": "F"
          }
        ],
        "discount": null
      }
    ],
    "priceDetails": {
      "totalAmount": {
        "amount": 188966.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 15278.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 173688,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQF",
          "amount": {
            "amount": 12222,
            "currency": "EGP"
          }
        },
        {
          "code": "YRI",
          "amount": {
            "amount": 539,
            "currency": "EGP"
          }
        },
        "…11 more"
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
    "offerHasAncillary": false,
    "offerHasSeat": false,
    "…": "5 more keys"
  }
}
```

---

<!-- BUG-07 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67885 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67885 · evidence: evidence/BUG-07/ (16 files) · cases: ATP-MST-SF-037, ATP-MST-SF-038 -->

Bug Report
Title: [SabreAtpco][V2][FareConfirm] – FareConfirm prices an offer without ResponseId or with a ResponseId from another search

Description
In SabreAtpco V2, FareConfirm returns HTTP 200 and prices the offer when ResponseId is omitted or belongs to a different Availability search than selectedOfferId. This results in pricing that is not bound to the consumer's search session.

Linked master test cases (2): ATP-MST-SF-037 (TC-FARECONFIRM-NEG-03), ATP-MST-SF-038 (TC-FARECONFIRM-NEG-04).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 67726.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 3d8e8e4d-2c96-4b4d-aba4-4598cead6b1f) with body: CAI-DXB 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreAtpco, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: a4e336ee-a065-4ac8-9814-49ceb9850a9b) with body: CAI-DXB 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreAtpco, credentialsSelector EGY → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 9af5c8e7-68d0-4150-8636-70d864bb0b8b) with body: availabilityId + responseId ec89c2f9-23c0-4286-bee0-9aa7be62f1d9 from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 80b22598-e64e-4c84-ae60-0f59c04c5444) with body: ResponseId 762b88a0-f8ef-4abc-a080-7808009ddc94, selectedOfferId = SelectAvailability offerId → HTTP 200.
5. Observe: ResponseId of search A + offerId of search B → HTTP 200 (841 ms) – priced anyway.

Actual Result
ResponseId of search A + offerId of search B → HTTP 200 (841 ms) – priced anyway.

Expected Result
HTTP 400 'ResponseId is required' / 'ResponseId does not match the selected offer'.

Affected Supplier / Version
- Supplier: SabreAtpco
- Version: V2

Affected Endpoint
- FareConfirm (api/v2/FlightSearch/FareConfirm)

Correlation ID / Trace ID
- S_FC_AV_B: CorrelationId a4e336ee-a065-4ac8-9814-49ceb9850a9b (echoed in correlationid header) · responseId ec89c2f9-23c0-4286-bee0-9aa7be62f1d9 · availabilityId 147706a0-42d1-4cbc-8d55-4db90e81fec2&x89j0gA… · HTTP 200 · 2026-11-17T15:00:50.624Z
- S_FC_SEL_B: CorrelationId 9af5c8e7-68d0-4150-8636-70d864bb0b8b (echoed in correlationid header) · responseId ec89c2f9-23c0-4286-bee0-9aa7be62f1d9 · HTTP 200 · 2026-11-17T15:00:51.080Z
- S_FC_NEG_03: CorrelationId 80b22598-e64e-4c84-ae60-0f59c04c5444 (echoed in correlationid header) · responseId 1c2e5889-c655-4fe8-8b98-822f361e5bac · HTTP 200 · 2026-11-17T15:00:51.923Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreAtpco",
  "credentialsSelector": "EGY",
  "ResponseId": "762b88a0-f8ef-4abc-a080-7808009ddc94",
  "selectedOfferId": "8178c1bf-2031-42cf-808f-e9594e92340f&lMCRlsDW/2sh4DijQ0FJo0RYQpGawKFZzQOe1v9rIeA41v9rIis4o0NBSaNEWEKiRUuiRUvAkJKTwKNBRFQCk8CjSU5GAZKTwKNBRFQCk8CjSU5GAQ=="
}
```

Response Payload (Evidence)
```json
{
  "responseId": "1c2e5889-c655-4fe8-8b98-822f361e5bac",
  "supplier": "SabreAtpco",
  "journeys": {
    "1": {
      "origin": "CAI",
      "destination": "DXB",
      "numberOfStops": 0,
      "segmentRefIds": [
        "1"
      ]
    }
  },
  "flightSegments": {
    "1": {
      "origin": "CAI",
      "destination": "DXB",
      "departureDateTime": "2026-12-16T00:50:00",
      "arrivalDateTime": "2026-12-16T06:10:00",
      "departureTerminal": "2",
      "arrivalTerminal": "3",
      "flightTime": 200,
      "operatingCarrierCode": "EK",
      "operatingFlightNumber": "926",
      "marketingCarrierCode": "EK",
      "marketingFlightNumber": "926",
      "equipment": "388"
    }
  },
  "priceClasses": {
    "1": {
      "priceClassName": "YOOWFEG1",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "UPGRADE ELIGIBILITY",
        "15 PERCENT MILES EARNED",
        "…29 more"
      ]
    },
    "2": {
      "priceClassName": "YOOWFEG1IN",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "UPGRADE ELIGIBILITY",
        "15 PERCENT MILES EARNED",
        "…29 more"
      ]
    }
  },
  "baggageDetails": {
    "0": {
      "carryOnBaggage": "MaximumNumberOfPieces: 1 pieces, MaximumWeightInKilograms: 7 kg, MaximumSize: 115 cm",
      "checkInBaggage": "MaximumNumberOfPieces: 2 pieces, MaximumWeightInKilograms: 23 kg, MaximumSize: 150 cm"
    },
    "1": {
      "carryOnBaggage": "MaximumNumberOfPieces: 1 pieces, MaximumWeightInKilograms: 5 kg, MaximumSize: 115 cm",
      "checkInBaggage": "MaximumNumberOfPieces: 1 pieces, MaximumWeightInKilograms: 23 kg, MaximumSize: 115 cm"
    }
  },
  "selectedOffer": {
    "offerId": "8fd906db-9fda-4bcf-a619-94a7d7efeace&lsCoMTM4NzgyLjSRmsChWc0Dntb/ayHgONb/ayIrOKNDQUmjRFhCokVLokVLlqxFQ08gRkxFW…(261 chars)",
    "offerJourneys": [
      "1"
    ],
    "passengerFareBreakdown": [
      {
        "paxTotalAmount": {
          "amount": 65434.8,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 5402.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 60032,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQF",
            "amount": "{…}"
          },
          {
            "code": "YRI",
            "amount": "{…}"
          },
          "…11 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "1",
            "priceClassRefId": "1",
            "baggageDetailsRefId": "0",
            "cabinCode": "ECONOMY",
            "rbd": "Y"
          }
        ],
        "discount": null
      },
      {
        "paxTotalAmount": {
          "amount": 65434.8,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 5402.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 60032,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQF",
            "amount": "{…}"
          },
          {
            "code": "YRI",
            "amount": "{…}"
          },
          "…11 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "1",
            "priceClassRefId": "1",
            "baggageDetailsRefId": "0",
            "cabinCode": "ECONOMY",
            "rbd": "Y"
          }
        ],
        "discount": null
      },
      {
        "paxTotalAmount": {
          "amount": 7912.8,
          "currency": "EGP"
        },
        "passengerTypeCode": "INF",
        "paxTotalTaxAmount": {
          "amount": 1935.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 5977,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "EG3",
            "amount": "{…}"
          },
          {
            "code": "EQ",
            "amount": "{…}"
          },
          "…7 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "1",
            "priceClassRefId": "2",
            "baggageDetailsRefId": "1",
            "cabinCode": "ECONOMY",
            "rbd": "Y"
          }
        ],
        "discount": null
      }
    ],
    "priceDetails": {
      "totalAmount": {
        "amount": 138782.4,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 12741.4,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 126041,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQF",
          "amount": {
            "amount": 5492,
            "currency": "EGP"
          }
        },
        {
          "code": "YRI",
          "amount": {
            "amount": 1078,
            "currency": "EGP"
          }
        },
        "…11 more"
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
    "offerHasAncillary": false,
    "offerHasSeat": false,
    "…": "5 more keys"
  }
}
```

---

<!-- BUG-08 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67886 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67886 · evidence: evidence/BUG-08/ (4 files) · cases: ATP-MST-AV-032 -->

Bug Report
Title: [SabreAtpco][V2][Availability] – Unknown airport codes are accepted and return 200 with pageNumber 0 and no originDestinations

Description
In SabreAtpco V2, an Availability search with an unknown airport code (XXX, ZZZ) is not validated and returns HTTP 200 with pageNumber 0 and an empty originDestinations array. This results in consumers showing "no flights" for a typo instead of an input error.

Linked master test cases (1): ATP-MST-AV-032 (TC-AVAIL-NEG-14).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 67726.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: dfb5f505-be04-4cbc-a2c2-1476283b91e7) with body: XXX-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreAtpco, credentialsSelector EGY → HTTP 200.
2. Observe: origin XXX → HTTP 200 (1449 ms). ISSUES: origin XXX: accepted with HTTP 200 although the input is invalid

Actual Result
origin XXX → HTTP 200 (1449 ms). ISSUES: origin XXX: accepted with HTTP 200 although the input is invalid

Expected Result
HTTP 400 'Invalid origin airport code'.

Affected Supplier / Version
- Supplier: SabreAtpco
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_NEG_14_1: CorrelationId dfb5f505-be04-4cbc-a2c2-1476283b91e7 (echoed in correlationid header) · responseId bae121e6-d4a9-4117-9ddf-1cfdbd9e9825 · availabilityId 65a85e51-3b9f-439a-9052-d7da32104b7d… · HTTP 200 · 2026-11-17T14:28:53.067Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreAtpco",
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
  "isDebug": true
}
```

Response Payload (Evidence)
```json
{
  "availabilityId": "65a85e51-3b9f-439a-9052-d7da32104b7d",
  "responseId": "bae121e6-d4a9-4117-9ddf-1cfdbd9e9825",
  "supplier": "SabreAtpco",
  "pageNumber": 0,
  "journeys": {},
  "flightSegments": {},
  "originDestinations": [],
  "hasMoreResults": false,
  "supplierRequest": "<soap-env:Envelope xmlns:eb=\"http://www.ebxml.org/namespaces/messageHeader\" xmlns:wsse=\"http://schemas.xmlsoap…(1530 chars)",
  "supplierResponse": "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<soap-env:Envelope xmlns:soap-env=\"http://schemas.xmlsoap.org/soap/enve…(1825 chars)"
}
```

---

<!-- BUG-09 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67887 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67887 · evidence: evidence/BUG-09/ (4 files) · cases: ATP-MST-CS-001 -->

Bug Report
Title: [SabreAtpco][V2][Availability] – operatingFlightNumber is null on every segment (codeshares included)

Description
In SabreAtpco V2, the Availability response returns operatingFlightNumber = null on every flight segment, including codeshares such as BA-operated AA flights, and some segments also have operatingCarrierCode = null. This results in consumers being unable to show which flight actually operates a codeshare, while FareConfirm later fills the value in.

Linked master test cases (1): ATP-MST-CS-001 (GAL-AV-CS-01).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 67726.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 13fc6656-876e-45f4-a64a-2bc697f7d1a9) with body: LHR-JFK 2026-12-14, passengers 1 ADT, supplier SabreAtpco, credentialsSelector EGY → HTTP 200.
2. Observe: 117 codeshare segments (e.g. AA6609(op, AA7023(op, AA7071(op, GA9664(op, MK9927(op); operating flight numbers valid: 0/117. Carrier names are not returned (codes only).

Actual Result
117 codeshare segments (e.g. AA6609(op, AA7023(op, AA7071(op, GA9664(op, MK9927(op); operating flight numbers valid: 0/117. Carrier names are not returned (codes only).

Expected Result
operatingCarrierCode and operatingFlightNumber populated on every segment (equal to marketing values for own-metal flights).

Affected Supplier / Version
- Supplier: SabreAtpco
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_OW_LHR-JFK: CorrelationId 13fc6656-876e-45f4-a64a-2bc697f7d1a9 (echoed in correlationid header) · responseId 3023ec57-9f49-4d6d-a54f-d2f32ff9efab · availabilityId e9f51b5d-5fc3-4f13-80eb-e34f9eedfcca&x8lj0gA… · HTTP 200 · 2026-11-17T14:27:44.158Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreAtpco",
  "credentialsSelector": "EGY",
  "searchCriteria": [
    {
      "origin": "LHR",
      "destination": "JFK",
      "date": "2026-12-14T00:00:00Z"
    }
  ],
  "passengers": [
    {
      "passengerTypeCode": "ADT",
      "count": 1
    }
  ],
  "isDebug": true
}
```

Response Payload (Evidence)
```json
{
  "availabilityId": "e9f51b5d-5fc3-4f13-80eb-e34f9eedfcca&x8lj0gAAANbwSZfZJGU5ZjUxYjVkLTVmYzMtNGYxMy04MGViLWUzNGY5ZWVkZmNjYQHDkZOjT…(309 chars)",
  "responseId": "3023ec57-9f49-4d6d-a54f-d2f32ff9efab",
  "supplier": "SabreAtpco",
  "pageNumber": 1,
  "journeys": {
    "P1-J0": {
      "origin": "LHR",
      "destination": "JFK",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S0"
      ]
    },
    "P1-J1": {
      "origin": "LHR",
      "destination": "JFK",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S1"
      ]
    },
    "P1-J2": {
      "origin": "LHR",
      "destination": "JFK",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S2"
      ]
    },
    "P1-J3": {
      "origin": "LHR",
      "destination": "JFK",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S3"
      ]
    },
    "P1-J4": {
      "origin": "LHR",
      "destination": "JFK",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S4"
      ]
    },
    "P1-J5": {
      "origin": "LHR",
      "destination": "JFK",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S5"
      ]
    },
    "P1-J6": {
      "origin": "LHR",
      "destination": "JFK",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S6"
      ]
    },
    "P1-J7": {
      "origin": "LHR",
      "destination": "JFK",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S7"
      ]
    },
    "P1-J8": {
      "origin": "LHR",
      "destination": "JFK",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S8"
      ]
    },
    "P1-J9": {
      "origin": "LHR",
      "destination": "JFK",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S9"
      ]
    }
  },
  "flightSegments": {
    "P1-S0": {
      "origin": "LHR",
      "destination": "JFK",
      "departureDateTime": "2026-12-14T08:20:00",
      "arrivalDateTime": "2026-12-14T11:20:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 480,
      "operatingCarrierCode": "BA",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "BA",
      "marketingFlightNumber": "117",
      "equipment": "777"
    },
    "P1-S1": {
      "origin": "LHR",
      "destination": "JFK",
      "departureDateTime": "2026-12-14T08:20:00",
      "arrivalDateTime": "2026-12-14T11:20:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 480,
      "operatingCarrierCode": "BA",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "AY",
      "marketingFlightNumber": "5517",
      "equipment": "777"
    },
    "P1-S2": {
      "origin": "LHR",
      "destination": "JFK",
      "departureDateTime": "2026-12-14T09:05:00",
      "arrivalDateTime": "2026-12-14T12:25:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 500,
      "operatingCarrierCode": "VS",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "VS",
      "marketingFlightNumber": "3",
      "equipment": "339"
    },
    "P1-S3": {
      "origin": "LHR",
      "destination": "JFK",
      "departureDateTime": "2026-12-14T09:05:00",
      "arrivalDateTime": "2026-12-14T12:25:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 500,
      "operatingCarrierCode": "VS",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "AF",
      "marketingFlightNumber": "6752",
      "equipment": "339"
    },
    "P1-S4": {
      "origin": "LHR",
      "destination": "JFK",
      "departureDateTime": "2026-12-14T09:35:00",
      "arrivalDateTime": "2026-12-14T12:35:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 480,
      "operatingCarrierCode": "BA",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "BA",
      "marketingFlightNumber": "175",
      "equipment": "777"
    },
    "P1-S5": {
      "origin": "LHR",
      "destination": "JFK",
      "departureDateTime": "2026-12-14T09:35:00",
      "arrivalDateTime": "2026-12-14T12:35:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 480,
      "operatingCarrierCode": "BA",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "AY",
      "marketingFlightNumber": "5475",
      "equipment": "777"
    },
    "P1-S6": {
      "origin": "LHR",
      "destination": "JFK",
      "departureDateTime": "2026-12-14T10:05:00",
      "arrivalDateTime": "2026-12-14T13:15:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 490,
      "operatingCarrierCode": "AA",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "BA",
      "marketingFlightNumber": "1516",
      "equipment": "789"
    },
    "P1-S7": {
      "origin": "LHR",
      "destination": "JFK",
      "departureDateTime": "2026-12-14T10:05:00",
      "arrivalDateTime": "2026-12-14T13:15:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 490,
      "operatingCarrierCode": null,
      "operatingFlightNumber": null,
      "marketingCarrierCode": "AS",
      "marketingFlightNumber": "6901",
      "equipment": "789"
    },
    "P1-S8": {
      "origin": "LHR",
      "destination": "JFK",
      "departureDateTime": "2026-12-14T10:10:00",
      "arrivalDateTime": "2026-12-14T13:27:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 497,
      "operatingCarrierCode": "DL",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "DL",
      "marketingFlightNumber": "2",
      "equipment": "764"
    },
    "P1-S9": {
      "origin": "LHR",
      "destination": "JFK",
      "departureDateTime": "2026-12-14T10:10:00",
      "arrivalDateTime": "2026-12-14T13:27:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 497,
      "operatingCarrierCode": "DL",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "AF",
      "marketingFlightNumber": "3666",
      "equipment": "764"
    }
  },
  "originDestinations": [
    {
      "origin": "LHR",
      "destination": "JFK",
      "departureDate": "2026-12-14T00:00:00Z",
      "journeys": [
        {
          "journeyRefId": "P1-J0",
          "segments": [
            "{…}"
          ]
        },
        {
          "journeyRefId": "P1-J1",
          "segments": [
            "{…}"
          ]
        },
        "…8 more"
      ]
    }
  ],
  "hasMoreResults": true,
  "supplierRequest": "<soap-env:Envelope xmlns:eb=\"http://www.ebxml.org/namespaces/messageHeader\" xmlns:wsse=\"http://schemas.xmlsoap…(28677 chars)",
  "supplierResponse": "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<soap-env:Envelope xmlns:soap-env=\"http://schemas.xmlsoap.org/soap/enve…(54286 chars)"
}
```

---

<!-- BUG-10 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #65550 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/65550 · evidence: evidence/BUG-10/ (12 files) · cases: ATP-MST-PT-007, ATP-MST-PT-008, ATP-MST-SF-032 -->

Bug Report
Title: [SabreAtpco][V2][FareConfirm] – FareConfirm passengerFareBreakdown returns one object per passenger instead of one per passenger type

Description
In SabreAtpco V2, FareConfirm returns a separate passengerFareBreakdown object for every passenger (ADT, ADT, CHD, INF) without a count, instead of one object per passenger type. This results in consumers double-counting fares when they multiply per-type totals by the passenger count (496,554.8 vs the real total 293,237.2 EGP).

Linked master test cases (3): ATP-MST-PT-007 (GAL-AV-PT-01), ATP-MST-PT-008 (GAL-AV-PT-02), ATP-MST-SF-032 (TC-FARECONFIRM-INT-04).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 67726.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 960fa34b-770d-432c-bf56-7933543096a1) with body: CAI-DXB 2026-12-12 / DXB-CAI 2026-12-19, passengers 2 ADT + 1 CHD + 1 INF, supplier SabreAtpco, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 8176223d-04c1-4867-8240-f9d8632f3313) with body: availabilityId + responseId 60f12077-3b8e-4071-847b-c4e939e69de0 from the Availability response, bookingClassIds for 2 journey(s) → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: e7f495dd-8c9a-49ce-944c-a8c4cd9d4c4c) with body: ResponseId 60f12077-3b8e-4071-847b-c4e939e69de0, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Observe: FareConfirm passengerFareBreakdown returns one object per passenger instead of one per passenger type (ADT, ADT, CHD, INF for 2 ADT + 1 CHD + 1 INF), so Σ(type total × count) = 496554.8 ≠ offer total 293237.2; per-object base + tax = total holds.

Actual Result
FareConfirm passengerFareBreakdown returns one object per passenger instead of one per passenger type (ADT, ADT, CHD, INF for 2 ADT + 1 CHD + 1 INF), so Σ(type total × count) = 496554.8 ≠ offer total 293237.2; per-object base + tax = total holds.

Expected Result
One breakdown object per passenger type with a count (or passengerRefIds), so Σ(type total × count) = offer total.

Affected Supplier / Version
- Supplier: SabreAtpco
- Version: V2

Affected Endpoint
- FareConfirm (api/v2/FlightSearch/FareConfirm)

Correlation ID / Trace ID
- AV_RT_CAI-DXB_MIX: CorrelationId 960fa34b-770d-432c-bf56-7933543096a1 (echoed in correlationid header) · responseId 60f12077-3b8e-4071-847b-c4e939e69de0 · availabilityId 702069dd-3d56-4a30-b75e-209d47c44da2&x/1j0gA… · HTTP 200 · 2026-11-17T14:28:10.176Z
- PR1_SEL: CorrelationId 8176223d-04c1-4867-8240-f9d8632f3313 (echoed in correlationid header) · responseId 60f12077-3b8e-4071-847b-c4e939e69de0 · HTTP 200 · 2026-11-17T14:28:32.487Z
- PR1_FC: CorrelationId e7f495dd-8c9a-49ce-944c-a8c4cd9d4c4c (echoed in correlationid header) · responseId e0f00b1d-8fc8-4db3-99fa-fe3b6b4b4beb · HTTP 200 · 2026-11-17T14:28:33.491Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreAtpco",
  "credentialsSelector": "EGY",
  "ResponseId": "60f12077-3b8e-4071-847b-c4e939e69de0",
  "selectedOfferId": "ecc3a6d5-0c2e-4496-a1fc-a250793a4807&lMCSlsDW/2scmjijQ0FJo0RYQpGawKFZzQOe1v9rHJo41v9rHOU4o0NBSaNEWEKiRUuiRUvAk…(241 chars)"
}
```

Response Payload (Evidence)
```json
{
  "responseId": "e0f00b1d-8fc8-4db3-99fa-fe3b6b4b4beb",
  "supplier": "SabreAtpco",
  "journeys": {
    "1": {
      "origin": "CAI",
      "destination": "DXB",
      "numberOfStops": 0,
      "segmentRefIds": [
        "2"
      ]
    },
    "2": {
      "origin": "DXB",
      "destination": "CAI",
      "numberOfStops": 0,
      "segmentRefIds": [
        "1"
      ]
    }
  },
  "flightSegments": {
    "1": {
      "origin": "DXB",
      "destination": "CAI",
      "departureDateTime": "2026-12-19T04:10:00",
      "arrivalDateTime": "2026-12-19T06:25:00",
      "departureTerminal": "3",
      "arrivalTerminal": "2",
      "flightTime": 255,
      "operatingCarrierCode": "EK",
      "operatingFlightNumber": "929",
      "marketingCarrierCode": "EK",
      "marketingFlightNumber": "929",
      "equipment": "77W"
    },
    "2": {
      "origin": "CAI",
      "destination": "DXB",
      "departureDateTime": "2026-12-12T00:50:00",
      "arrivalDateTime": "2026-12-12T06:10:00",
      "departureTerminal": "2",
      "arrivalTerminal": "3",
      "flightTime": 200,
      "operatingCarrierCode": "EK",
      "operatingFlightNumber": "926",
      "marketingCarrierCode": "EK",
      "marketingFlightNumber": "926",
      "equipment": "388"
    }
  },
  "priceClasses": {
    "1": {
      "priceClassName": "YXRZFEG1IN",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "UPGRADE ELIGIBILITY",
        "15 PERCENT MILES EARNED",
        "…29 more"
      ]
    },
    "2": {
      "priceClassName": "YXRZFEG1IN",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "UPGRADE ELIGIBILITY",
        "15 PERCENT MILES EARNED",
        "…29 more"
      ]
    },
    "3": {
      "priceClassName": "YXRZFEG1",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "UPGRADE ELIGIBILITY",
        "15 PERCENT MILES EARNED",
        "…29 more"
      ]
    },
    "4": {
      "priceClassName": "YXRZFEG1CH",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "UPGRADE ELIGIBILITY",
        "15 PERCENT MILES EARNED",
        "…29 more"
      ]
    },
    "5": {
      "priceClassName": "YXRZFEG1CH",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "UPGRADE ELIGIBILITY",
        "15 PERCENT MILES EARNED",
        "…29 more"
      ]
    },
    "6": {
      "priceClassName": "YXRZFEG1",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "UPGRADE ELIGIBILITY",
        "15 PERCENT MILES EARNED",
        "…29 more"
      ]
    }
  },
  "baggageDetails": {
    "0": {
      "carryOnBaggage": "MaximumNumberOfPieces: 1 pieces, MaximumWeightInKilograms: 7 kg, MaximumSize: 115 cm",
      "checkInBaggage": "MaximumNumberOfPieces: 2 pieces, MaximumWeightInKilograms: 23 kg, MaximumSize: 150 cm"
    },
    "1": {
      "carryOnBaggage": "MaximumNumberOfPieces: 1 pieces, MaximumWeightInKilograms: 5 kg, MaximumSize: 115 cm",
      "checkInBaggage": "MaximumNumberOfPieces: 1 pieces, MaximumWeightInKilograms: 23 kg, MaximumSize: 115 cm"
    }
  },
  "selectedOffer": {
    "offerId": "48eaed96-9d2d-49ca-a9e0-5e4fe93dcf21&lsCoMjkzMjM3LjKSmsChWc0Dntb/axyaONb/axzlOKNDQUmjRFhCokVLokVLlqxFQ08gRkxFW…(389 chars)",
    "offerJourneys": [
      "1",
      "2"
    ],
    "passengerFareBreakdown": [
      {
        "paxTotalAmount": {
          "amount": 101658.8,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 10237.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 91421,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQF",
            "amount": "{…}"
          },
          {
            "code": "YRI",
            "amount": "{…}"
          },
          "…16 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "2",
            "priceClassRefId": "6",
            "baggageDetailsRefId": "0",
            "cabinCode": "ECONOMY",
            "rbd": "Y"
          },
          {
            "segmentRefId": "1",
            "priceClassRefId": "3",
            "baggageDetailsRefId": "0",
            "cabinCode": "ECONOMY",
            "rbd": "Y"
          }
        ],
        "discount": null
      },
      {
        "paxTotalAmount": {
          "amount": 101658.8,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 10237.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 91421,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQF",
            "amount": "{…}"
          },
          {
            "code": "YRI",
            "amount": "{…}"
          },
          "…16 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "2",
            "priceClassRefId": "6",
            "baggageDetailsRefId": "0",
            "cabinCode": "ECONOMY",
            "rbd": "Y"
          },
          {
            "segmentRefId": "1",
            "priceClassRefId": "3",
            "baggageDetailsRefId": "0",
            "cabinCode": "ECONOMY",
            "rbd": "Y"
          }
        ],
        "discount": null
      },
      {
        "paxTotalAmount": {
          "amount": 78830.8,
          "currency": "EGP"
        },
        "passengerTypeCode": "CHD",
        "paxTotalTaxAmount": {
          "amount": 10237.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 68593,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQF",
            "amount": "{…}"
          },
          {
            "code": "YRI",
            "amount": "{…}"
          },
          "…16 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "2",
            "priceClassRefId": "5",
            "baggageDetailsRefId": "0",
            "cabinCode": "ECONOMY",
            "rbd": "Y"
          },
          {
            "segmentRefId": "1",
            "priceClassRefId": "4",
            "baggageDetailsRefId": "0",
            "cabinCode": "ECONOMY",
            "rbd": "Y"
          }
        ],
        "discount": null
      },
      {
        "paxTotalAmount": {
          "amount": 11088.8,
          "currency": "EGP"
        },
        "passengerTypeCode": "INF",
        "paxTotalTaxAmount": {
          "amount": 1935.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 9153,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "EG3",
            "amount": "{…}"
          },
          {
            "code": "EQ",
            "amount": "{…}"
          },
          "…7 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "2",
            "priceClassRefId": "1",
            "baggageDetailsRefId": "1",
            "cabinCode": "ECONOMY",
            "rbd": "Y"
          },
          {
            "segmentRefId": "1",
            "priceClassRefId": "2",
            "baggageDetailsRefId": "1",
            "cabinCode": "ECONOMY",
            "rbd": "Y"
          }
        ],
        "discount": null
      }
    ],
    "priceDetails": {
      "totalAmount": {
        "amount": 293237.2,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 32649.2,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 260588,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQF",
          "amount": {
            "amount": 16476,
            "currency": "EGP"
          }
        },
        {
          "code": "YRI",
          "amount": {
            "amount": 1617,
            "currency": "EGP"
          }
        },
        "…16 more"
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
    "offerHasAncillary": false,
    "offerHasSeat": false,
    "…": "5 more keys"
  }
}
```

---

<!-- BUG-11 · Severity 1 - Critical · Priority 1 · Azure DevOps Bug #67888 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67888 · evidence: evidence/BUG-11/ (12 files) · cases: ATP-MST-MC-009, ATP-MST-MC-011, ATP-MST-AV-001, ATP-MST-AV-003, ATP-MST-AV-004, ATP-MST-AV-045, ATP-MST-AV-051, ATP-MST-AV-060, ATP-MST-AV-067, ATP-MST-AV-070, ATP-MST-AV-071, ATP-MST-PG-018, ATP-MST-PG-025, ATP-MST-PG-027, ATP-MST-PG-028, ATP-MST-SEC-009, ATP-MST-SEC-010, ATP-MST-SEC-011, ATP-MST-SEC-014, ATP-MST-SEC-015 -->

Bug Report
Title: [SabreAtpco][V2][Availability] – Availability fails with 409 'You have reached the limit of Host TAs' after ~165 searches – a new Sabre session is opened per search

Description
In SabreAtpco V2, every Availability search opens a new Sabre session (SessionCreateRQ in each debug payload) instead of reusing pooled sessions, and after roughly 165 searches every further search fails with HTTP 409 "You have reached the limit of Host TAs allocated to you". This results in all SabreAtpco searches being rejected for several minutes under normal test load, blocking consumers from getting any availability.

Linked master test cases (20): ATP-MST-MC-009 (TC-AVAIL-EDGE-21), ATP-MST-MC-011 (TC-AVAIL-EDGE-23), ATP-MST-AV-001 (TC_005), ATP-MST-AV-003 (TC_025), ATP-MST-AV-004 (TC_036), ATP-MST-AV-045 (TC-AVAIL-BND-01), ATP-MST-AV-051 (TC-AVAIL-EDGE-02), ATP-MST-AV-060 (TC-AVAIL-EDGE-11), ATP-MST-AV-067 (TC-AVAIL-EDGE-18), ATP-MST-AV-070 (TC-AVAIL-EDGE-36), ATP-MST-AV-071 (TC-AVAIL-EDGE-37), ATP-MST-PG-018 (TC-NEXTAVAIL-NEG-10), ATP-MST-PG-025 (TC-NEXTAVAIL-EDGE-02), ATP-MST-PG-027 (TC-NEXTAVAIL-EDGE-04), ATP-MST-PG-028 (TC-NEXTAVAIL-EDGE-06), ATP-MST-SEC-009 (TC-AVAIL-EDGE-27), ATP-MST-SEC-010 (TC-AVAIL-EDGE-28), ATP-MST-SEC-011 (TC-AVAIL-EDGE-29), ATP-MST-SEC-014 (TC-AVAIL-EDGE-33), ATP-MST-SEC-015 (TC-AVAIL-EDGE-34).
Severity: 1 - Critical · Priority: 1 · Parent: User Story 67726.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ce74ff85-9164-4d36-a8a9-c316a5119edd) with body: CAI-JED 2026-12-16 / DXB-CAI 2026-12-23, passengers 1 ADT, supplier SabreAtpco, credentialsSelector EGY → HTTP 409.
2. Observe: Not evaluable: the search was rejected with HTTP 409 NDC-INT-UNC-Z9999 'You have reached the limit of Host TAs allocated to you' (Sabre session pool exhausted after ~165 searches). Observed: open-jaw CAI-JED / DXB-CAI → HTTP 409 NDC-INT-UNC-Z9999 'You have reached the limit of Host TAs allocated to you' (670 ms). ISSUES: open-jaw CAI-JED / DXB-CAI: raw supplier/internal payload in the error body

Actual Result
Not evaluable: the search was rejected with HTTP 409 NDC-INT-UNC-Z9999 'You have reached the limit of Host TAs allocated to you' (Sabre session pool exhausted after ~165 searches). Observed: open-jaw CAI-JED / DXB-CAI → HTTP 409 NDC-INT-UNC-Z9999 'You have reached the limit of Host TAs allocated to you' (670 ms). ISSUES: open-jaw CAI-JED / DXB-CAI: raw supplier/internal payload in the error body

Expected Result
Sabre sessions are pooled/reused and closed after use, so normal search volume never exhausts the PCC's Host TA allocation.

Affected Supplier / Version
- Supplier: SabreAtpco
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_EDGE_21_1: CorrelationId ce74ff85-9164-4d36-a8a9-c316a5119edd (echoed in correlationid header) · TransactionId ce74ff85-9164-4d36-a8a9-c316a5119edd · HTTP 409 · 2026-11-17T14:29:05.012Z
- AV_EDGE_23_1: CorrelationId 5e6044f4-4483-4479-a4d7-bd581b53819c (echoed in correlationid header) · TransactionId 5e6044f4-4483-4479-a4d7-bd581b53819c · HTTP 409 · 2026-11-17T14:29:05.173Z
- X_CABIN_1: CorrelationId d80a4b58-5502-4950-8a5e-3d19c8050ce5 (echoed in correlationid header) · TransactionId d80a4b58-5502-4950-8a5e-3d19c8050ce5 · HTTP 409 · 2026-11-17T14:29:10.689Z
- X_CABIN_BAD_1: CorrelationId 41d0f6af-b3b0-4094-921c-d3aaa96dcb5f (echoed in correlationid header) · TransactionId 41d0f6af-b3b0-4094-921c-d3aaa96dcb5f · HTTP 409 · 2026-11-17T14:29:10.721Z
- X_INF_EQ_ADT_1: CorrelationId 1d28252e-1817-4398-a631-a12e73a46dd0 (echoed in correlationid header) · TransactionId 1d28252e-1817-4398-a631-a12e73a46dd0 · HTTP 409 · 2026-11-17T14:29:10.988Z
- AV_BND_01_1: CorrelationId 07289930-4da5-4ae2-bd35-351ff69a5479 (echoed in correlationid header) · TransactionId 07289930-4da5-4ae2-bd35-351ff69a5479 · HTTP 409 · 2026-11-17T14:28:58.099Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreAtpco",
  "credentialsSelector": "EGY",
  "searchCriteria": [
    {
      "origin": "CAI",
      "destination": "JED",
      "date": "2026-12-16T00:00:00Z"
    },
    {
      "origin": "DXB",
      "destination": "CAI",
      "date": "2026-12-23T00:00:00Z"
    }
  ],
  "passengers": [
    {
      "passengerTypeCode": "ADT",
      "count": 1
    }
  ],
  "isDebug": true
}
```

Response Payload (Evidence)
```json
{
  "Status": 409,
  "TransactionId": "ce74ff85-9164-4d36-a8a9-c316a5119edd",
  "ErrorCode": "NDC-INT-UNC-Z9999",
  "ErrorMessage": "NDC-INT-UNC-Z9999",
  "Context": [
    {
      "Name": "soap-env:Client.ReachedTALimit",
      "Value": "You have reached the limit of Host TAs allocated to you"
    }
  ],
  "OriginalSupplierRequest": "<raw Galileo SOAP, 1418 chars> <soap-env:Envelope xmlns:eb=\"http://www.ebxml.org/namespaces/messageHeader\" xmlns:wsse=\"http://schemas.xmlsoap.org/ws/2002/12/secext\" xmlns:soap-env=\"http://schemas.xmlsoap.org/soap/envelope/\"> <soap-env:Header> <eb:MessageHeader soap-env:mustUnderstand=\"1\" eb…",
  "OriginalSupplierResponse": "<raw Galileo SOAP, 1253 chars> <?xml version=\"1.0\" encoding=\"UTF-8\"?> <soap-env:Envelope xmlns:soap-env=\"http://schemas.xmlsoap.org/soap/envelope/\"><soap-env:Header><eb:MessageHeader xmlns:eb=\"http://www.ebxml.org/namespaces/messageHeader\" eb:version=\"1.0\" soap-env:mustUnderstand=\"1\"><eb:Fr…"
}
```

---

<!-- BUG-12 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67889 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67889 · evidence: evidence/BUG-12/ (70 files) · cases: ATP-MST-PM-013, ATP-MST-SR-002, ATP-MST-SR-003, ATP-MST-SR-004, ATP-MST-SR-009, ATP-MST-SR-011, ATP-MST-SR-013, ATP-MST-SR-014, ATP-MST-SR-016, ATP-MST-SR-017, ATP-MST-AV-073, ATP-MST-PS-001, ATP-MST-PS-004, ATP-MST-PS-005, ATP-MST-PS-006, ATP-MST-PS-007, ATP-MST-PS-008, ATP-MST-PS-009 -->

Bug Report
Title: [SabreAtpco][V2][SeatMap] – SeatMap returns 409 OperationNotSupported 'SabreAtpco does not exists' for every offer

Description
In SabreAtpco V2, the SeatMap endpoint rejects every offer with HTTP 409 OperationNotSupported "SabreAtpco does not exists", even after Availability, SelectAvailability, FareConfirm and AddPassengerDetails succeed. As a result, consumers cannot display or select seats, and seatsAvailable from Availability cannot be reconciled with the real cabin.

Linked master test cases (18): ATP-MST-PM-013 (SB-PM-INF-SEAT), ATP-MST-SR-002 (GAL-AV-SR-01), ATP-MST-SR-003 (GAL-AV-SR-02), ATP-MST-SR-004 (GAL-AV-SR-03), ATP-MST-SR-009 (GAL-AV-SR-08), ATP-MST-SR-011 (GAL-AV-SR-10), ATP-MST-SR-013 (GAL-AV-SR-12), ATP-MST-SR-014 (GAL-AV-SR-13), ATP-MST-SR-016 (GAL-AV-SR-15a), ATP-MST-SR-017 (GAL-AV-SR-15b), ATP-MST-AV-073 (GAL-AV-ID-02), ATP-MST-PS-001 (TC-E2E-002), ATP-MST-PS-004 (TC-PAX-011), ATP-MST-PS-005 (TC-SEAT-001), ATP-MST-PS-006 (TC-SEAT-002), ATP-MST-PS-007 (TC-SEAT-003), ATP-MST-PS-008 (TC-SEAT-004), ATP-MST-PS-009 (TC-SEAT-007).
Severity: 2 - High · Priority: 1 · Parent: User Story 67726.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 63a1e635-0711-4443-8f54-e37688c355d3) with body: CAI-DXB 2026-12-16, passengers 1 ADT, supplier SabreAtpco, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: a647657d-524d-4629-a342-e64393b1c46f) with body: availabilityId + responseId 2ae0956d-7915-4784-9117-f76c719704dd from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 8d9b3cf1-4db1-4baf-a41f-6c971954450a) with body: ResponseId 2ae0956d-7915-4784-9117-f76c719704dd, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 6a35f11d-0ff7-4afe-86e6-c251d694b576) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 1 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 876af78d-8038-413c-bef1-ea9a562686bb) with body: ResponseId b7f42c07-9612-4614-ac19-32970eae4f6a (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 409.
6. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: a8935fb6-af49-48ec-88eb-439994dc5f35) with body: CAI-DXB 2026-12-16, passengers 2 ADT + 1 CHD, supplier SabreAtpco, credentialsSelector EGY → HTTP 200.
7. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: db33c5de-5746-4a6d-868b-9fe57acb94d1) with body: availabilityId + responseId 3caee960-c5cc-4f6d-8760-51d5196f63c0 from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
8. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 3ac23869-a2b5-4c69-9678-e773b3e7e63a) with body: ResponseId 3caee960-c5cc-4f6d-8760-51d5196f63c0, selectedOfferId = SelectAvailability offerId → HTTP 200.
9. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: abe040fa-a13f-45e6-aea3-bec230f43aed) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
10. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 49d3d28d-f740-4c50-851c-5e0ca4a015e4) with body: ResponseId 70352b41-ba0f-4966-ba3c-b2007e5e3d60 (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 409.
11. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 13228847-433c-4912-bba8-bb14f23840e9) with body: CAI-DXB 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreAtpco, credentialsSelector EGY → HTTP 200.
12. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 77ae3381-1437-4b42-b3b3-cdfe8f86e4a4) with body: availabilityId + responseId 16301cec-bbc6-46b7-8f5d-6294ed6c4cd8 from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
13. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: d8339639-d01b-4cde-8cd2-46e09170abd1) with body: ResponseId 16301cec-bbc6-46b7-8f5d-6294ed6c4cd8, selectedOfferId = SelectAvailability offerId → HTTP 200.
14. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 34a91f9e-5f13-4ba6-862c-14058ea3f541) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
15. Observe: Lap-infant seat rule and seat counts vs party size could not be verified: SeatMap returned 409 OperationNotSupported 'SabreAtpco does not exists' in 6 passenger-mix chains.

Actual Result
Lap-infant seat rule and seat counts vs party size could not be verified: SeatMap returned 409 OperationNotSupported 'SabreAtpco does not exists' in 6 passenger-mix chains.

Expected Result
HTTP 200 with the seat map for the selected SabreAtpco offer, with selectable seats ≥ the seatsAvailable advertised in Availability.

Affected Supplier / Version
- Supplier: SabreAtpco
- Version: V2

Affected Endpoint
- SeatMap (api/v2/SeatMap/Seat)

Correlation ID / Trace ID
- PM_01_SEAT: CorrelationId 876af78d-8038-413c-bef1-ea9a562686bb (echoed in correlationid header) · TransactionId 876af78d-8038-413c-bef1-ea9a562686bb · HTTP 409 · 2026-11-17T14:59:47.594Z
- PM_02_SEAT: CorrelationId 49d3d28d-f740-4c50-851c-5e0ca4a015e4 (echoed in correlationid header) · TransactionId 49d3d28d-f740-4c50-851c-5e0ca4a015e4 · HTTP 409 · 2026-11-17T14:59:52.103Z
- PM_03_SEAT: CorrelationId 8db9765b-6a50-4765-8b3a-6d399a704b23 (echoed in correlationid header) · TransactionId 8db9765b-6a50-4765-8b3a-6d399a704b23 · HTTP 409 · 2026-11-17T14:59:55.828Z
- SR1_SEAT: CorrelationId ceb1c239-13de-405a-aeea-3e07e993aeec (echoed in correlationid header) · TransactionId ceb1c239-13de-405a-aeea-3e07e993aeec · HTTP 409 · 2026-11-17T14:28:23.432Z
- SR2_SEAT: CorrelationId 5f0f459d-4930-4064-ae20-755ac342e864 (echoed in correlationid header) · TransactionId 5f0f459d-4930-4064-ae20-755ac342e864 · HTTP 409 · 2026-11-17T14:28:23.436Z
- SR3_SEAT: CorrelationId f6ad667e-0543-4784-9fde-dc255d220031 (echoed in correlationid header) · TransactionId f6ad667e-0543-4784-9fde-dc255d220031 · HTTP 409 · 2026-11-17T14:28:23.177Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreAtpco",
  "credentialsSelector": "EGY",
  "ResponseId": "b7f42c07-9612-4614-ac19-32970eae4f6a",
  "SelectedOfferId": "b87baea3-3c37-4298-98ee-f4ba620c6742&lMCBpFBheDGaAZOlQWhtZWSgpkhhc3Nhbtb/HJDwgAEBoTCak6VBaG1lZKCmSGFzc2FuokVH1…(481 chars)"
}
```

Response Payload (Evidence)
```json
{
  "Status": 409,
  "TransactionId": "876af78d-8038-413c-bef1-ea9a562686bb",
  "ErrorCode": "OperationNotSupported",
  "ErrorMessage": "This action is not currently supported by the selected supplier.",
  "Context": [
    {
      "Name": "OperationNotSupported",
      "Value": "SabreAtpco does not exists"
    }
  ]
}
```

---

<!-- BUG-13 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67890 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67890 · evidence: evidence/BUG-13/ (34 files) · cases: ATP-MST-PM-002, ATP-MST-PM-004, ATP-MST-PM-005, ATP-MST-SR-015 -->

Bug Report
Title: [SabreAtpco][V2][Availability] – Availability offers booking classes with fewer seats than the seated party

Description
In SabreAtpco V2, Availability returns booking classes whose seatsAvailable is lower than the number of seated passengers searched (e.g. MS901 class T with 1 seat for a 2-seat party; 143 such classes in the run). This results in consumers offering classes that cannot be booked for the whole party.

Linked master test cases (4): ATP-MST-PM-002 (SB-PM-02), ATP-MST-PM-004 (SB-PM-04), ATP-MST-PM-005 (SB-PM-05), ATP-MST-SR-015 (GAL-AV-SR-14).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 67726.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: a8935fb6-af49-48ec-88eb-439994dc5f35) with body: CAI-DXB 2026-12-16, passengers 2 ADT + 1 CHD, supplier SabreAtpco, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: db33c5de-5746-4a6d-868b-9fe57acb94d1) with body: availabilityId + responseId 3caee960-c5cc-4f6d-8760-51d5196f63c0 from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 3ac23869-a2b5-4c69-9678-e773b3e7e63a) with body: ResponseId 3caee960-c5cc-4f6d-8760-51d5196f63c0, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: abe040fa-a13f-45e6-aea3-bec230f43aed) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 49d3d28d-f740-4c50-851c-5e0ca4a015e4) with body: ResponseId 70352b41-ba0f-4966-ba3c-b2007e5e3d60 (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 409.
6. Observe: 2 ADT + 1 CHD, CAI DXB 2026-12-16 EK926: Availability 200 → Select 200 → FareConfirm 200 [ADT 60032+5402.8=65434.8×2, CHD 45011+5402.8=50413.8×1 → 181283.4 EGP] – per-type base+tax=total and Σ(type×count)=offer total → AddPax HTTP 200 (270 ms) → SeatMap HTTP 409 OperationNotSupported 'SabreAtpco does not exists' (219 ms) – infant seat rule could not be verified. Availability offers 1 classes with fewer seats than the 3 seated passengers (e.g. MK9927 F=2)

Actual Result
2 ADT + 1 CHD, CAI DXB 2026-12-16 EK926: Availability 200 → Select 200 → FareConfirm 200 [ADT 60032+5402.8=65434.8×2, CHD 45011+5402.8=50413.8×1 → 181283.4 EGP] – per-type base+tax=total and Σ(type×count)=offer total → AddPax HTTP 200 (270 ms) → SeatMap HTTP 409 OperationNotSupported 'SabreAtpco does not exists' (219 ms) – infant seat rule could not be verified. Availability offers 1 classes with fewer seats than the 3 seated passengers (e.g. MK9927 F=2)

Expected Result
Classes with 0 < seatsAvailable < (ADT + CHD) are filtered out.

Affected Supplier / Version
- Supplier: SabreAtpco
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- PM_02_AV: CorrelationId a8935fb6-af49-48ec-88eb-439994dc5f35 (echoed in correlationid header) · responseId 3caee960-c5cc-4f6d-8760-51d5196f63c0 · availabilityId 1cc183e7-8712-4220-9a72-e398be83937b&x81j0gA… · HTTP 200 · 2026-11-17T14:59:49.825Z
- PM_02_SEL: CorrelationId db33c5de-5746-4a6d-868b-9fe57acb94d1 (echoed in correlationid header) · responseId 3caee960-c5cc-4f6d-8760-51d5196f63c0 · HTTP 200 · 2026-11-17T14:59:50.317Z
- PM_02_FC: CorrelationId 3ac23869-a2b5-4c69-9678-e773b3e7e63a (echoed in correlationid header) · responseId 70352b41-ba0f-4966-ba3c-b2007e5e3d60 · HTTP 200 · 2026-11-17T14:59:51.612Z
- PM_04_SEAT: CorrelationId 69c65459-0d71-4a1e-88d2-ecb0ce11da1b (echoed in correlationid header) · TransactionId 69c65459-0d71-4a1e-88d2-ecb0ce11da1b · HTTP 409 · 2026-11-17T14:59:59.825Z
- PM_05_SEAT: CorrelationId da997a5f-eeb5-4f23-bb84-ac66c774c8db (echoed in correlationid header) · TransactionId da997a5f-eeb5-4f23-bb84-ac66c774c8db · HTTP 409 · 2026-11-17T15:00:04.461Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreAtpco",
  "credentialsSelector": "EGY",
  "ResponseId": "70352b41-ba0f-4966-ba3c-b2007e5e3d60",
  "SelectedOfferId": "c5c8653a-5809-4707-ad1b-e66d2edc84b7&lMCDpFBheDGaAZOlQWhtZWSgpkhhc3Nhbtb/HJDwgAEBoTCak6VBaG1lZKCmSGFzc2FuokVH1…(745 chars)"
}
```

Response Payload (Evidence)
```json
{
  "Status": 409,
  "TransactionId": "49d3d28d-f740-4c50-851c-5e0ca4a015e4",
  "ErrorCode": "OperationNotSupported",
  "ErrorMessage": "This action is not currently supported by the selected supplier.",
  "Context": [
    {
      "Name": "OperationNotSupported",
      "Value": "SabreAtpco does not exists"
    }
  ]
}
```

---

<!-- BUG-14 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67891 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67891 · evidence: evidence/BUG-14/ (14 files) · cases: ATP-MST-SF-017, ATP-MST-SF-018, ATP-MST-SF-020 -->

Bug Report
Title: [SabreAtpco][V2][SelectAvailability] – SelectAvailability accepts unknown journey/segment ids and a bookingClassId from another journey

Description
In SabreAtpco V2, SelectAvailability returns HTTP 200 with an offerId when bookingClassIds contains an unknown journeyRefId, an unknown segmentRefId, or a bookingClassId that belongs to a different journey. This results in offers that do not match the flights the consumer selected in Availability.

Linked master test cases (3): ATP-MST-SF-017 (TC-SELECTAVAIL-NEG-09), ATP-MST-SF-018 (TC-SELECTAVAIL-NEG-10), ATP-MST-SF-020 (TC-SELECTAVAIL-NEG-12).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 67726.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: dbcbb618-9b09-4d16-b778-ca870ba190cc) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreAtpco, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 1aa46da9-418c-44b9-b7a6-6ca589f1365e) with body: availabilityId + responseId a174ba0a-dc81-4e47-9e1c-381e06bb9d01 from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
3. Observe: unknown journeyRefId → HTTP 200 (525 ms). ISSUES: unknown journeyRefId: accepted with HTTP 200 although the input is invalid

Actual Result
unknown journeyRefId → HTTP 200 (525 ms). ISSUES: unknown journeyRefId: accepted with HTTP 200 although the input is invalid

Expected Result
HTTP 400 naming the invalid journeyRefId / segmentRefId / bookingClassId.

Affected Supplier / Version
- Supplier: SabreAtpco
- Version: V2

Affected Endpoint
- SelectAvailability (api/V2/FlightSearch/SelectAvailability)

Correlation ID / Trace ID
- SEL_NEG_09_1: CorrelationId 1aa46da9-418c-44b9-b7a6-6ca589f1365e (echoed in correlationid header) · responseId a174ba0a-dc81-4e47-9e1c-381e06bb9d01 · HTTP 200 · 2026-11-17T14:29:24.518Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreAtpco",
  "credentialsSelector": "EGY",
  "availabilityId": "85f37fe6-4656-4bfa-b4fb-5fe505ae40a2&x89j0gAAANzwT5fZJDg1ZjM3ZmU2LTQ2NTYtNGJmYS1iNGZiLTVmZTUwNWFlNDBhMgHDkZOjQ…(317 chars)",
  "responseId": "a174ba0a-dc81-4e47-9e1c-381e06bb9d01",
  "bookingClassIds": {
    "UNKNOWNJOURNEY==": {
      "P1-S0": [
        "P1-B4&x7Zj0gAAALfxapnZJDg1ZjM3ZmU2LTQ2NTYtNGJmYS1iNGZiLTVmZTUwNWFlNDBhMtkkYTE3NGJhMGEtZGM4MS00ZTQ3LTllMWMtMzgx…(254 chars)"
      ]
    }
  }
}
```

Response Payload (Evidence)
```json
{
  "responseId": "a174ba0a-dc81-4e47-9e1c-381e06bb9d01",
  "supplier": "SabreAtpco",
  "offerId": "71ce5324-2b9b-4076-83ca-0e39f6226599&lMCRlsDW/2sh4DijQ0FJo0pFRJGawKFZzQKh1v9rIeA41v9rIgzAo0NBSaNKRUSiTVOiTVPAkJKTwKNBRFQCk8CjSU5GAZKTwKNBRFQCk8CjSU5GAQ=="
}
```
