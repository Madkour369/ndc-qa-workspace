# Amadeus V2 – Consolidated Bug Reports for Azure DevOps (parent User Story 64106)

Generated 2026-11-17T09:20:57.595Z from the live run on Common Interface staging (https://ndc-integration-stg-ne-9.azurewebsites.net/). 17 bugs; each groups every FAIL / DEFECT / BLOCKED master test case with the same root cause. API key redacted; raw Sabre SOAP trimmed.

---

<!-- BUG-01 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67561 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67561 · evidence: evidence/BUG-01/ (12 files) · cases: AMA-MST-CS-002 -->

Bug Report
Title: [Amadeus][V2][FareConfirm] – Codeshare operating flight number replaced by the marketing number at FareConfirm (AA6930 op BA117 → BA6930)

Description
In Amadeus V2, Availability correctly returns codeshare AA6930 as operated by BA117, but FareConfirm returns the operating flight as BA6930, combining the operating carrier with the marketing flight number. This results in a non-existent operating flight being shown at pricing and carried into the booking.

Linked master test cases (1): AMA-MST-CS-002 (GAL-AV-CS-02).
Severity: 2 - High · Priority: 1 · Parent: User Story 64106.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 1889cbce-b1e5-456b-a775-435e25054add) with body: LHR-JFK 2026-12-14, passengers 1 ADT, supplier Amadeus, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 6c88c858-6a1e-4713-a3c1-bb84d6c6d42d) with body: availabilityId + responseId 8f21dc39-0613-4780-9943-5e195232e529 from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 044fa554-b36b-4d8a-a368-0e4d55158035) with body: ResponseId 8f21dc39-0613-4780-9943-5e195232e529, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 380ba6ae-6493-4e0f-9748-5ff16d6c21e4) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 1 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: a31392d8-82d8-46d2-860b-9149032118b0) with body: ResponseId 98a59936-1796-4899-8473-f09ae8b7cb55 (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 409.
6. Observe: Availability: AA6930 operated by BA117. FareConfirm: operatingCarrierCode/operatingFlightNumber = BA6930. The marketing flight number replaces the real operating number.

Actual Result
Availability: AA6930 operated by BA117. FareConfirm: operatingCarrierCode/operatingFlightNumber = BA6930. The marketing flight number replaces the real operating number.

Expected Result
FareConfirm keeps operatingCarrierCode/operatingFlightNumber = BA/117 as returned by Availability.

Affected Supplier / Version
- Supplier: Amadeus
- Version: V2

Affected Endpoint
- FareConfirm (api/v2/FlightSearch/FareConfirm)

Correlation ID / Trace ID
- CS1_FC: CorrelationId 044fa554-b36b-4d8a-a368-0e4d55158035 (echoed in correlationid header) · responseId 98a59936-1796-4899-8473-f09ae8b7cb55 · HTTP 200 · 2026-11-17T09:02:48.347Z
- AV_OW_LHR-JFK: CorrelationId 1889cbce-b1e5-456b-a775-435e25054add (echoed in correlationid header) · responseId 8f21dc39-0613-4780-9943-5e195232e529 · availabilityId 2d1a6ef6-f5f4-4329-9804-c4438bad82c4&x3Bj0gA… · HTTP 200 · 2026-11-17T09:00:59.951Z
- CS1_SEL: CorrelationId 6c88c858-6a1e-4713-a3c1-bb84d6c6d42d (echoed in correlationid header) · responseId 8f21dc39-0613-4780-9943-5e195232e529 · HTTP 200 · 2026-11-17T09:02:22.465Z

Request Payload (Evidence)
```json
{
  "supplier": "Amadeus",
  "credentialsSelector": "EGY",
  "ResponseId": "8f21dc39-0613-4780-9943-5e195232e529",
  "selectedOfferId": "113d8fedc13c4cf79f77c02a5f51d5ad&x5dj0gAAAJT0B5yRkgEBwJGRl5WmMTQxMjI2pDA4MjAMAPBnMTEyMMCSk6NMSFLAoTWTo0pGS8ChO…(241 chars)"
}
```

Response Payload (Evidence)
```json
{
  "responseId": "98a59936-1796-4899-8473-f09ae8b7cb55",
  "supplier": "Amadeus",
  "journeys": {
    "6da58728-d3f9-4e50-be95-1e11ef1da876": {
      "origin": "LHR",
      "destination": "JFK",
      "numberOfStops": 0,
      "segmentRefIds": [
        "LHR-JFK-6930-141226"
      ]
    }
  },
  "flightSegments": {
    "LHR-JFK-6930-141226": {
      "origin": "LHR",
      "destination": "JFK",
      "departureDateTime": "2026-12-14T08:20:00",
      "arrivalDateTime": "2026-12-14T11:20:00",
      "departureTerminal": "5",
      "arrivalTerminal": "8",
      "flightTime": 180,
      "operatingCarrierCode": "BA",
      "operatingFlightNumber": "6930",
      "marketingCarrierCode": "AA",
      "marketingFlightNumber": "6930",
      "equipment": "777"
    }
  },
  "priceClasses": {
    "WNN0C5S4-ADT": {
      "priceClassName": "WNN0C5S4",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "14DEC26LON AA NYC2873.24NUC2873.24END ROE0.75594",
        "NON-REFUNDABLE",
        "…8 more"
      ]
    }
  },
  "baggageDetails": {
    "2- units(bags)": {
      "carryOnBaggage": null,
      "checkInBaggage": "2  units(bags)"
    }
  },
  "selectedOffer": {
    "offerId": "e8e0a7fc-b233-47fc-8adb-f656c8f6a0f3&nYGhMZGZlKYxNDEyMjakMDgyMKYxNDEyMjakMTEyMJGjTEhSkaNKRkuSokFBokJBkqQ2OTMwo…(209 chars)",
    "offerJourneys": [
      "6da58728-d3f9-4e50-be95-1e11ef1da876"
    ],
    "passengerFareBreakdown": [
      {
        "paxTotalAmount": {
          "amount": 200726,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 46157,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 154569,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "AC",
            "amount": "{…}"
          },
          {
            "code": "VB",
            "amount": "{…}"
          },
          "…5 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "LHR-JFK-6930-141226",
            "priceClassRefId": "WNN0C5S4-ADT",
            "baggageDetailsRefId": "2- units(bags)",
            "cabinCode": "Economy",
            "rbd": "W"
          }
        ],
        "discount": null
      }
    ],
    "priceDetails": {
      "totalAmount": {
        "amount": 200726,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 46157,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 154569,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "AC",
          "amount": {
            "amount": 1566,
            "currency": "EGP"
          }
        },
        {
          "code": "VB",
          "amount": {
            "amount": 21350,
            "currency": "EGP"
          }
        },
        "…5 more"
      ],
      "discount": null
    },
    "refundability": "UnKnown",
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

<!-- BUG-02 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67562 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67562 · evidence: evidence/BUG-02/ (12 files) · cases: AMA-MST-MC-011, AMA-MST-MC-029, AMA-MST-AV-046, AMA-MST-AV-050, AMA-MST-AV-055 -->

Bug Report
Title: [Amadeus][V2][Availability] – Departure dates beyond the booking window return 409 A08 'CHECK DATE' instead of a validation error

Description
In Amadeus V2, Availability searches with a departure date beyond the GDS window (+364/+365 days, a +360-day return, 9999-12-31) are sent to Amadeus and fail with HTTP 409 code A08 "CHECK DATE". This results in an unclassified supplier error instead of a clear validation message that consumers can show to the user.

Linked master test cases (5): AMA-MST-MC-011 (TC-AVAIL-EDGE-23), AMA-MST-MC-029 (GAL-AV-MC-29), AMA-MST-AV-046 (TC-AVAIL-BND-02), AMA-MST-AV-050 (TC-AVAIL-EDGE-01), AMA-MST-AV-055 (TC-AVAIL-EDGE-06).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64106.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 96471486-aa26-49f8-872b-7bae6c467d66) with body: CAI-JED 2027-11-16, passengers 2 ADT + 1 INF, supplier Amadeus, credentialsSelector EGY → HTTP 409.
2. Observe: RT return +360 days (2027-12-11) → HTTP 409 A08 'CHECK DATE' (5882 ms). ISSUES: RT return +360 days (2027-12-11): HTTP 409 A08 'CHECK DATE' (5882 ms) instead of a specific 4xx validation error

Actual Result
RT return +360 days (2027-12-11) → HTTP 409 A08 'CHECK DATE' (5882 ms). ISSUES: RT return +360 days (2027-12-11): HTTP 409 A08 'CHECK DATE' (5882 ms) instead of a specific 4xx validation error

Expected Result
HTTP 400 'Departure date must be within the bookable window (≈ 330 days)' validated before calling the supplier.

Affected Supplier / Version
- Supplier: Amadeus
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_EDGE_23_1: CorrelationId 4f563576-49ba-4064-ae5d-1c0e50b056e7 (echoed in correlationid header) · TransactionId 4f563576-49ba-4064-ae5d-1c0e50b056e7 · HTTP 409 · 2026-11-17T09:04:18.294Z
- AV_EDGE_far_future_400d: CorrelationId cd8ae7b8-f1b9-4f44-9ac1-9a2e012634ec (echoed in correlationid header) · TransactionId cd8ae7b8-f1b9-4f44-9ac1-9a2e012634ec · HTTP 409 · 2026-11-17T09:01:28.031Z
- AV_BND_02_1: CorrelationId 96471486-aa26-49f8-872b-7bae6c467d66 (echoed in correlationid header) · TransactionId 96471486-aa26-49f8-872b-7bae6c467d66 · HTTP 409 · 2026-11-17T09:03:43.361Z
- AV_EDGE_01_4: CorrelationId 814c026a-8acb-4df5-9756-f3c12a12820c (echoed in correlationid header) · TransactionId 814c026a-8acb-4df5-9756-f3c12a12820c · HTTP 409 · 2026-11-17T09:03:48.945Z
- AV_EDGE_06_1: CorrelationId 7d9c43fe-ba6c-4af1-9920-60aa62e1b940 (echoed in correlationid header) · TransactionId 7d9c43fe-ba6c-4af1-9920-60aa62e1b940 · HTTP 409 · 2026-11-17T09:03:55.338Z
- AV_EDGE_06_2: CorrelationId 0ac166dc-f12b-4304-88bc-a3d65c59c7b2 (echoed in correlationid header) · TransactionId 0ac166dc-f12b-4304-88bc-a3d65c59c7b2 · HTTP 400 · 2026-11-17T09:03:51.154Z

Request Payload (Evidence)
```json
{
  "supplier": "Amadeus",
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
  "isDebug": true
}
```

Response Payload (Evidence)
```json
{
  "Status": 409,
  "TransactionId": "96471486-aa26-49f8-872b-7bae6c467d66",
  "ErrorCode": "A08",
  "ErrorMessage": "A08",
  "Context": [
    {
      "Name": "A08",
      "Value": "CHECK DATE"
    }
  ]
}
```

---

<!-- BUG-03 · Severity 4 - Low · Priority 3 · Azure DevOps Bug #67564 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67564 · evidence: evidence/BUG-03/ (4 files) · cases: AMA-MST-AV-033 -->

Bug Report
Title: [Amadeus][V2][Availability] – Lower-case airport codes are echoed un-normalised in originDestinations

Description
In Amadeus V2, a search with origin "cai" and destination "jed" succeeds, but originDestinations[0] echoes "cai"/"jed" while journeys and segments use "CAI"/"JED". This results in consumers failing to match the origin-destination block to its journeys by airport code.

Linked master test cases (1): AMA-MST-AV-033 (TC-AVAIL-NEG-15).
Severity: 4 - Low · Priority: 3 · Parent: User Story 64106.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: c4896240-812c-4775-89bd-cee4e6a6d6ec) with body: cai-jed 2026-12-16, passengers 2 ADT + 1 INF, supplier Amadeus, credentialsSelector EGY → HTTP 200.
2. Observe: HTTP 200 [cai-jed:10] (6754 ms); originDestinations[0] echoed as 'cai-jed' while journeys/segments use upper case.

Actual Result
HTTP 200 [cai-jed:10] (6754 ms); originDestinations[0] echoed as 'cai-jed' while journeys/segments use upper case.

Expected Result
Airport codes normalised to upper case everywhere in the response.

Affected Supplier / Version
- Supplier: Amadeus
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_NEG_15_1: CorrelationId c4896240-812c-4775-89bd-cee4e6a6d6ec (echoed in correlationid header) · responseId 15d59726-79eb-46e0-9196-3eb4af923923 · availabilityId c82d9e2e-36d3-4399-893e-70606df5f35c&x3Vj0gA… · HTTP 200 · 2026-11-17T09:03:41.460Z

Request Payload (Evidence)
```json
{
  "supplier": "Amadeus",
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
  "availabilityId": "c82d9e2e-36d3-4399-893e-70606df5f35c&x3Vj0gAAAG7wX5rZJGM4MmQ5ZTJlLTM2ZDMtNDM5OS04OTNlLTcwNjA2ZGY1ZjM1Y8ABw8CRk…(197 chars)",
  "responseId": "15d59726-79eb-46e0-9196-3eb4af923923",
  "supplier": "Amadeus",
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
    },
    "P1-J9": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S9"
      ]
    }
  },
  "flightSegments": {
    "P1-S0": {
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
    "P1-S1": {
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
    "P1-S2": {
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
    },
    "P1-S3": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T01:25:00",
      "arrivalDateTime": "2026-12-16T04:30:00",
      "departureTerminal": "S",
      "arrivalTerminal": "N",
      "flightTime": 125,
      "operatingCarrierCode": "SM",
      "operatingFlightNumber": "471",
      "marketingCarrierCode": "SM",
      "marketingFlightNumber": "471",
      "equipment": "320"
    },
    "P1-S4": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T02:30:00",
      "arrivalDateTime": "2026-12-16T05:40:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "665",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "665",
      "equipment": "738"
    },
    "P1-S5": {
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
    "P1-S6": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T03:35:00",
      "arrivalDateTime": "2026-12-16T06:45:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "308",
      "marketingCarrierCode": "MH",
      "marketingFlightNumber": "4795",
      "equipment": "330"
    },
    "P1-S7": {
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
    "P1-S8": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T06:05:00",
      "arrivalDateTime": "2026-12-16T09:10:00",
      "departureTerminal": "S",
      "arrivalTerminal": "N",
      "flightTime": 125,
      "operatingCarrierCode": "SM",
      "operatingFlightNumber": "475",
      "marketingCarrierCode": "SM",
      "marketingFlightNumber": "475",
      "equipment": "320"
    },
    "P1-S9": {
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
        "…8 more"
      ]
    }
  ],
  "hasMoreResults": true,
  "supplierRequest": "<soapenv:Envelope xmlns:sec=\"http://xml.amadeus.com/2010/06/Security_v1\" xmlns:typ=\"http://xml.amadeus.com/201…(2944 chars)",
  "supplierResponse": "<?xml version=\"1.0\" encoding=\"UTF-8\"?><soapenv:Envelope xmlns:soapenv=\"http://schemas.xmlsoap.org/soap/envelop…(40199 chars)"
}
```

---

<!-- BUG-04 · Severity 4 - Low · Priority 3 · Azure DevOps Bug #67565 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67565 · evidence: evidence/BUG-04/ (4 files) · cases: AMA-MST-AV-028 -->

Bug Report
Title: [Amadeus][V2][Availability] – Passenger count sent as a string is accepted

Description
In Amadeus V2, Availability accepts passengers[].count sent as the string "2" and runs the search. This results in lenient contract handling that hides client integration errors.

Linked master test cases (1): AMA-MST-AV-028 (TC-AVAIL-NEG-10).
Severity: 4 - Low · Priority: 3 · Parent: User Story 64106.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: b2cf8091-029b-44c0-b24c-3e8f636b2c58) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Amadeus, credentialsSelector EGY → HTTP 200.
2. Observe: count '2' (string) → HTTP 200 [CAI-JED:10] (6832 ms). ISSUES: count '2' (string): accepted with HTTP 200 although the input is invalid

Actual Result
count '2' (string) → HTTP 200 [CAI-JED:10] (6832 ms). ISSUES: count '2' (string): accepted with HTTP 200 although the input is invalid

Expected Result
HTTP 400 'count must be an integer'.

Affected Supplier / Version
- Supplier: Amadeus
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_NEG_10_1: CorrelationId b2cf8091-029b-44c0-b24c-3e8f636b2c58 (echoed in correlationid header) · responseId ed417e21-a541-40bf-bbb1-84d7de49c59f · availabilityId e8b0e57a-d678-4a0d-b250-94cbc096ce88&x3Zj0gA… · HTTP 200 · 2026-11-17T09:03:41.176Z

Request Payload (Evidence)
```json
{
  "supplier": "Amadeus",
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
  "availabilityId": "e8b0e57a-d678-4a0d-b250-94cbc096ce88&x3Zj0gAAAG/wYJrZJGU4YjBlNTdhLWQ2NzgtNGEwZC1iMjUwLTk0Y2JjMDk2Y2U4OMABw8CRk…(201 chars)",
  "responseId": "ed417e21-a541-40bf-bbb1-84d7de49c59f",
  "supplier": "Amadeus",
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
    },
    "P1-J9": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S9"
      ]
    }
  },
  "flightSegments": {
    "P1-S0": {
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
    "P1-S1": {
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
    "P1-S2": {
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
    },
    "P1-S3": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T01:25:00",
      "arrivalDateTime": "2026-12-16T04:30:00",
      "departureTerminal": "S",
      "arrivalTerminal": "N",
      "flightTime": 125,
      "operatingCarrierCode": "SM",
      "operatingFlightNumber": "471",
      "marketingCarrierCode": "SM",
      "marketingFlightNumber": "471",
      "equipment": "320"
    },
    "P1-S4": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T02:30:00",
      "arrivalDateTime": "2026-12-16T05:40:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "665",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "665",
      "equipment": "738"
    },
    "P1-S5": {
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
    "P1-S6": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T03:35:00",
      "arrivalDateTime": "2026-12-16T06:45:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "308",
      "marketingCarrierCode": "MH",
      "marketingFlightNumber": "4795",
      "equipment": "330"
    },
    "P1-S7": {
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
    "P1-S8": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T06:05:00",
      "arrivalDateTime": "2026-12-16T09:10:00",
      "departureTerminal": "S",
      "arrivalTerminal": "N",
      "flightTime": 125,
      "operatingCarrierCode": "SM",
      "operatingFlightNumber": "475",
      "marketingCarrierCode": "SM",
      "marketingFlightNumber": "475",
      "equipment": "320"
    },
    "P1-S9": {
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
        "…8 more"
      ]
    }
  ],
  "hasMoreResults": true,
  "supplierRequest": "<soapenv:Envelope xmlns:sec=\"http://xml.amadeus.com/2010/06/Security_v1\" xmlns:typ=\"http://xml.amadeus.com/201…(2944 chars)",
  "supplierResponse": "<?xml version=\"1.0\" encoding=\"UTF-8\"?><soapenv:Envelope xmlns:soapenv=\"http://schemas.xmlsoap.org/soap/envelop…(40199 chars)"
}
```

---

<!-- BUG-05 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67566 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67566 · evidence: evidence/BUG-05/ (32 files) · cases: AMA-MST-SR-003, AMA-MST-SR-004, AMA-MST-SR-011, AMA-MST-SR-012, AMA-MST-CS-007, AMA-MST-PG-007, AMA-MST-PG-022 -->

Bug Report
Title: [Amadeus][V2][FareConfirm] – FareConfirm and next-page calls fail with 409 '93|Session|Illogical conversation' under concurrent use

Description
In Amadeus V2, FareConfirm and Availability next-page calls intermittently fail with HTTP 409 NDC-INT-UNC-Z9999 "93|Session|Illogical conversation" when several searches run at the same time. This indicates the stateful Amadeus session is shared or reused out of order, causing valid offers to fail pricing and paging to break for concurrent users.

Linked master test cases (7): AMA-MST-SR-003 (GAL-AV-SR-02), AMA-MST-SR-004 (GAL-AV-SR-03), AMA-MST-SR-011 (GAL-AV-SR-10), AMA-MST-SR-012 (GAL-AV-SR-11), AMA-MST-CS-007 (GAL-AV-CS-07), AMA-MST-PG-007 (TC-NEXTAVAIL-VAL-05), AMA-MST-PG-022 (TC-NEXTAVAIL-SEC-02).
Severity: 2 - High · Priority: 1 · Parent: User Story 64106.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 11386580-90ba-454c-886e-0c67684d6392) with body: CAI-JED 2026-12-10, passengers 1 ADT, supplier Amadeus, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: f4be6343-2a47-4bb1-8c49-f24e56de8f9b) with body: availabilityId + responseId 345e0b12-0dab-4d14-b581-5999d7b9d922 from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: f3e078c9-8c64-47a5-8b63-ee85c9daf852) with body: ResponseId 345e0b12-0dab-4d14-b581-5999d7b9d922, selectedOfferId = SelectAvailability offerId → HTTP 409.
4. Observe: ResponseId (Pascal) → HTTP 409 NDC-INT-UNC-Z9999 ' 93|Session|Illogical conversation' (12803 ms). ISSUES: ResponseId (Pascal): raw supplier/internal payload in the error body

Actual Result
ResponseId (Pascal) → HTTP 409 NDC-INT-UNC-Z9999 ' 93|Session|Illogical conversation' (12803 ms). ISSUES: ResponseId (Pascal): raw supplier/internal payload in the error body

Expected Result
Each request uses its own (or correctly sequenced) Amadeus session; valid offers price successfully regardless of parallel traffic.

Affected Supplier / Version
- Supplier: Amadeus
- Version: V2

Affected Endpoint
- FareConfirm (api/v2/FlightSearch/FareConfirm)

Correlation ID / Trace ID
- AV_OW_CAI-JED: CorrelationId 11386580-90ba-454c-886e-0c67684d6392 (echoed in correlationid header) · responseId 345e0b12-0dab-4d14-b581-5999d7b9d922 · availabilityId 76e5821f-9b20-4767-9193-6a8917b2d245&x29j0gA… · HTTP 200 · 2026-11-17T09:01:05.431Z
- SR2_SEL: CorrelationId f4be6343-2a47-4bb1-8c49-f24e56de8f9b (echoed in correlationid header) · responseId 345e0b12-0dab-4d14-b581-5999d7b9d922 · HTTP 200 · 2026-11-17T09:01:40.842Z
- SR2_FC: CorrelationId f3e078c9-8c64-47a5-8b63-ee85c9daf852 (echoed in correlationid header) · TransactionId f3e078c9-8c64-47a5-8b63-ee85c9daf852 · HTTP 409 · 2026-11-17T09:01:45.306Z
- SR3_FC: CorrelationId 3d73c806-74e9-4cd9-a833-c5c01f207466 (echoed in correlationid header) · TransactionId 3d73c806-74e9-4cd9-a833-c5c01f207466 · HTTP 409 · 2026-11-17T09:01:45.374Z
- SR10_FC: CorrelationId f69f55f4-8d26-47f4-b873-174b9d784586 (echoed in correlationid header) · TransactionId f69f55f4-8d26-47f4-b873-174b9d784586 · HTTP 409 · 2026-11-17T09:02:22.108Z
- SR11_FC: CorrelationId c9a4e9dc-2475-4efc-8571-f9b325ccad33 (echoed in correlationid header) · TransactionId c9a4e9dc-2475-4efc-8571-f9b325ccad33 · HTTP 409 · 2026-11-17T09:02:22.029Z

Request Payload (Evidence)
```json
{
  "supplier": "Amadeus",
  "credentialsSelector": "EGY",
  "ResponseId": "345e0b12-0dab-4d14-b581-5999d7b9d922",
  "selectedOfferId": "b1415a4226084c6f92259d5f1945b8ef&x5Jj0gAAAJD1B5yRkgEBwJGRl5WmMTAxMjI2pDAxMDUMAPBiNDE1wJKTo0NBScChU5OjSkVEwKExo…(233 chars)"
}
```

Response Payload (Evidence)
```json
{
  "Status": 409,
  "TransactionId": "f3e078c9-8c64-47a5-8b63-ee85c9daf852",
  "ErrorCode": "NDC-INT-UNC-Z9999",
  "ErrorMessage": "NDC-INT-UNC-Z9999",
  "Context": [
    {
      "Name": "soap:Client",
      "Value": " 93|Session|Illogical conversation"
    }
  ],
  "OriginalSupplierRequest": "<raw Galileo SOAP, 3803 chars> <soapenv:Envelope xmlns:sec=\"http://xml.amadeus.com/2010/06/Security_v1\" xmlns:typ=\"http://xml.amadeus.com/2010/06/Types_v1\" xmlns:iat=\"http://www.iata.org/IATA/2007/00/IATA2010.1\" xmlns:app=\"http://xml.amadeus.com/2010/06/AppMdw_CommonTypes_v3\" xmlns:link=\"ht…",
  "OriginalSupplierResponse": "<raw Galileo SOAP, 1032 chars> <?xml version=\"1.0\" encoding=\"UTF-8\"?><soap:Envelope xmlns:soap=\"http://schemas.xmlsoap.org/soap/envelope/\" xmlns:awsse=\"http://xml.amadeus.com/2010/06/Session_v3\" xmlns:wsa=\"http://www.w3.org/2005/08/addressing\"><soap:Header><wsa:To>http://www.w3.org/2005/08/…"
}
```

---

<!-- BUG-06 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67567 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67567 · evidence: evidence/BUG-06/ (8 files) · cases: AMA-MST-CN-001, AMA-MST-CN-002, AMA-MST-PT-014 -->

Bug Report
Title: [Amadeus][V2][Availability] – Connecting journeys return flightTime 0 on every segment

Description
In Amadeus V2, the Availability response returns flightTime = 0 on every segment of a connecting journey, while direct flights carry a real duration. This results in missing segment and total travel times in search results, preventing consumers from displaying or sorting connecting itineraries by duration.

Linked master test cases (3): AMA-MST-CN-001 (TC_016), AMA-MST-CN-002 (GAL-AV-CN-01), AMA-MST-PT-014 (GAL-AV-PT-08).
Severity: 2 - High · Priority: 1 · Parent: User Story 64106.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: d32ed4ab-2ea9-425b-aaf5-29685281a3b4) with body: CAI-JFK 2026-12-13, passengers 1 ADT, supplier Amadeus, credentialsSelector EGY → HTTP 200.
2. Observe: 11 overnight segments (arrival on the next local day), e.g. 3U7244 LGW-IST 2026-12-20T17:25:00 → 2026-12-21T00:15:00 (0 min); TG9296 LGW-IST 2026-12-20T17:25:00 → 2026-12-21T00:15:00 (0 min); AA50 DFW-LHR 2026-12-14T15:45:00 → 2026-12-15T06:50:00 (545 min). Local times keep the correct calendar day; flightTime positive. Times carry no UTC offset.

Actual Result
11 overnight segments (arrival on the next local day), e.g. 3U7244 LGW-IST 2026-12-20T17:25:00 → 2026-12-21T00:15:00 (0 min); TG9296 LGW-IST 2026-12-20T17:25:00 → 2026-12-21T00:15:00 (0 min); AA50 DFW-LHR 2026-12-14T15:45:00 → 2026-12-15T06:50:00 (545 min). Local times keep the correct calendar day; flightTime positive. Times carry no UTC offset.

Expected Result
Each segment carries its own block time (e.g. CAI-CDG ≈ 290 min) and the journey duration can be derived consistently.

Affected Supplier / Version
- Supplier: Amadeus
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_OW_CAI-JFK: CorrelationId d32ed4ab-2ea9-425b-aaf5-29685281a3b4 (echoed in correlationid header) · responseId 148587b4-b100-41f3-8644-f770d817ae4f · availabilityId f144b662-bc47-46c9-932e-8f15c76d1298&x3Fj0gA… · HTTP 200 · 2026-11-17T09:01:10.533Z

Request Payload (Evidence)
```json
{
  "supplier": "Amadeus",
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
  "isDebug": true
}
```

Response Payload (Evidence)
```json
{
  "availabilityId": "f144b662-bc47-46c9-932e-8f15c76d1298&x3Fj0gAAAGrwW5rZJGYxNDRiNjYyLWJjNDctNDZjOS05MzJlLThmMTVjNzZkMTI5OMABw8CRk…(193 chars)",
  "responseId": "148587b4-b100-41f3-8644-f770d817ae4f",
  "supplier": "Amadeus",
  "pageNumber": 1,
  "journeys": {
    "P1-J0": {
      "origin": "CAI",
      "destination": "JFK",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S0"
      ]
    },
    "P1-J1": {
      "origin": "CAI",
      "destination": "JFK",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S1",
        "P1-S2"
      ]
    },
    "P1-J2": {
      "origin": "CAI",
      "destination": "JFK",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S3",
        "P1-S4"
      ]
    },
    "P1-J3": {
      "origin": "CAI",
      "destination": "JFK",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S5",
        "P1-S6"
      ]
    },
    "P1-J4": {
      "origin": "CAI",
      "destination": "JFK",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S7",
        "P1-S8"
      ]
    }
  },
  "flightSegments": {
    "P1-S0": {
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
    "P1-S1": {
      "origin": "CAI",
      "destination": "CDG",
      "departureDateTime": "2026-12-13T09:35:00",
      "arrivalDateTime": "2026-12-13T13:25:00",
      "departureTerminal": "3",
      "arrivalTerminal": "1",
      "flightTime": 0,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "799",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "799",
      "equipment": "359"
    },
    "P1-S2": {
      "origin": "CDG",
      "destination": "JFK",
      "departureDateTime": "2026-12-13T15:00:00",
      "arrivalDateTime": "2026-12-13T17:00:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 0,
      "operatingCarrierCode": "6X",
      "operatingFlightNumber": "9813",
      "marketingCarrierCode": "6X",
      "marketingFlightNumber": "9813",
      "equipment": "320"
    },
    "P1-S3": {
      "origin": "CAI",
      "destination": "LHR",
      "departureDateTime": "2026-12-13T05:20:00",
      "arrivalDateTime": "2026-12-13T08:40:00",
      "departureTerminal": "3",
      "arrivalTerminal": "2",
      "flightTime": 0,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "783",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "783",
      "equipment": "32N"
    },
    "P1-S4": {
      "origin": "LHR",
      "destination": "JFK",
      "departureDateTime": "2026-12-13T10:25:00",
      "arrivalDateTime": "2026-12-13T12:55:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 0,
      "operatingCarrierCode": "6X",
      "operatingFlightNumber": "1318",
      "marketingCarrierCode": "6X",
      "marketingFlightNumber": "1318",
      "equipment": "744"
    },
    "P1-S5": {
      "origin": "CAI",
      "destination": "LHR",
      "departureDateTime": "2026-12-13T05:20:00",
      "arrivalDateTime": "2026-12-13T08:40:00",
      "departureTerminal": "3",
      "arrivalTerminal": "2",
      "flightTime": 0,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "783",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "783",
      "equipment": "32N"
    },
    "P1-S6": {
      "origin": "LHR",
      "destination": "JFK",
      "departureDateTime": "2026-12-13T10:25:00",
      "arrivalDateTime": "2026-12-13T12:55:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 0,
      "operatingCarrierCode": "6X",
      "operatingFlightNumber": "1317",
      "marketingCarrierCode": "6X",
      "marketingFlightNumber": "1317",
      "equipment": "744"
    },
    "P1-S7": {
      "origin": "CAI",
      "destination": "LHR",
      "departureDateTime": "2026-12-13T05:20:00",
      "arrivalDateTime": "2026-12-13T08:40:00",
      "departureTerminal": "3",
      "arrivalTerminal": "2",
      "flightTime": 0,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "783",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "783",
      "equipment": "32N"
    },
    "P1-S8": {
      "origin": "LHR",
      "destination": "JFK",
      "departureDateTime": "2026-12-13T10:25:00",
      "arrivalDateTime": "2026-12-13T12:55:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 0,
      "operatingCarrierCode": "6X",
      "operatingFlightNumber": "1316",
      "marketingCarrierCode": "6X",
      "marketingFlightNumber": "1316",
      "equipment": "744"
    }
  },
  "originDestinations": [
    {
      "origin": "CAI",
      "destination": "JFK",
      "departureDate": "2026-12-13T00:00:00Z",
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
            "{…}",
            "{…}"
          ]
        },
        "…3 more"
      ]
    }
  ],
  "hasMoreResults": true,
  "supplierRequest": "<soapenv:Envelope xmlns:sec=\"http://xml.amadeus.com/2010/06/Security_v1\" xmlns:typ=\"http://xml.amadeus.com/201…(2944 chars)",
  "supplierResponse": "<?xml version=\"1.0\" encoding=\"UTF-8\"?><soapenv:Envelope xmlns:soapenv=\"http://schemas.xmlsoap.org/soap/envelop…(33367 chars)"
}
```

---

<!-- BUG-07 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67568 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67568 · evidence: evidence/BUG-07/ (8 files) · cases: AMA-MST-AV-051 -->

Bug Report
Title: [Amadeus][V2][Availability] – Search date with a time-zone offset returns flights for the previous day

Description
In Amadeus V2, a searchCriteria date sent with an offset (e.g. "2026-12-16T00:00:00+02:00") is converted to UTC and searched as 2026-12-15, so all returned flights depart one day earlier than requested. This results in consumers in non-UTC time zones receiving results for the wrong travel date.

Linked master test cases (1): AMA-MST-AV-051 (TC-AVAIL-EDGE-02).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64106.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: b2506ce4-f914-46dc-affe-ff53ac0c1e5c) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Amadeus, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ff8721bf-d4ad-4b8b-87df-f4bd61d97671) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Amadeus, credentialsSelector EGY → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 9f2a35da-9179-4227-9641-fa541e02250f) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Amadeus, credentialsSelector EGY → HTTP 200.
4. Observe: T23:59:59Z → HTTP 200 [CAI-JED:10] (5262 ms); +02:00 → HTTP 200 [CAI-JED:10] (6395 ms); -05:00 → HTTP 200 [CAI-JED:10] (4392 ms) | departure days: T23:59:59Z=2026-12-16; +02:00=2026-12-15; -05:00=2026-12-16

Actual Result
T23:59:59Z → HTTP 200 [CAI-JED:10] (5262 ms); +02:00 → HTTP 200 [CAI-JED:10] (6395 ms); -05:00 → HTTP 200 [CAI-JED:10] (4392 ms) | departure days: T23:59:59Z=2026-12-16; +02:00=2026-12-15; -05:00=2026-12-16

Expected Result
The calendar day of the requested date is preserved (flights depart on 2026-12-16).

Affected Supplier / Version
- Supplier: Amadeus
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_EDGE_02_1: CorrelationId ff8721bf-d4ad-4b8b-87df-f4bd61d97671 (echoed in correlationid header) · responseId aec0295b-aa61-408a-8573-5c3db86176ea · availabilityId 9c488e2e-4f61-42f4-b86f-1be849287539&x3Zj0gA… · HTTP 200 · 2026-11-17T09:03:53.301Z
- AV_EDGE_02_2: CorrelationId 9f2a35da-9179-4227-9641-fa541e02250f (echoed in correlationid header) · responseId de0a443e-c7af-4786-939e-42df2e7b4206 · availabilityId 78b8b67c-870b-4b6f-8a2a-a9f013ae4664&x3Zj0gA… · HTTP 200 · 2026-11-17T09:03:54.888Z
- AV_EDGE_02_3: CorrelationId b2506ce4-f914-46dc-affe-ff53ac0c1e5c (echoed in correlationid header) · responseId 0e17e8a2-4b70-4a1a-b48a-1f115494a82d · availabilityId 7d6d92ce-1efc-4fdd-b7ca-df5d6947c9fc&x3dj0gA… · HTTP 200 · 2026-11-17T09:03:53.015Z

Request Payload (Evidence)
```json
{
  "supplier": "Amadeus",
  "credentialsSelector": "EGY",
  "searchCriteria": [
    {
      "origin": "CAI",
      "destination": "JED",
      "date": "2026-12-16T00:00:00+02:00"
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
  "availabilityId": "78b8b67c-870b-4b6f-8a2a-a9f013ae4664&x3Zj0gAAAG/wYJrZJDc4YjhiNjdjLTg3MGItNGI2Zi04YTJhLWE5ZjAxM2FlNDY2NMABw8CRk…(201 chars)",
  "responseId": "de0a443e-c7af-4786-939e-42df2e7b4206",
  "supplier": "Amadeus",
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
    },
    "P1-J9": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "P1-S9"
      ]
    }
  },
  "flightSegments": {
    "P1-S0": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-15T01:00:00",
      "arrivalDateTime": "2026-12-15T04:10:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "386",
      "marketingCarrierCode": "MH",
      "marketingFlightNumber": "4770",
      "equipment": "330"
    },
    "P1-S1": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-15T01:00:00",
      "arrivalDateTime": "2026-12-15T04:10:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "386",
      "marketingCarrierCode": "SV",
      "marketingFlightNumber": "386",
      "equipment": "330"
    },
    "P1-S2": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-15T01:05:00",
      "arrivalDateTime": "2026-12-15T04:15:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "673",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "673",
      "equipment": "738"
    },
    "P1-S3": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-15T01:25:00",
      "arrivalDateTime": "2026-12-15T04:30:00",
      "departureTerminal": "S",
      "arrivalTerminal": "N",
      "flightTime": 125,
      "operatingCarrierCode": "SM",
      "operatingFlightNumber": "471",
      "marketingCarrierCode": "SM",
      "marketingFlightNumber": "471",
      "equipment": "320"
    },
    "P1-S4": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-15T02:30:00",
      "arrivalDateTime": "2026-12-15T05:40:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "665",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "665",
      "equipment": "738"
    },
    "P1-S5": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-15T03:35:00",
      "arrivalDateTime": "2026-12-15T06:45:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "308",
      "marketingCarrierCode": "GA",
      "marketingFlightNumber": "9664",
      "equipment": "330"
    },
    "P1-S6": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-15T03:35:00",
      "arrivalDateTime": "2026-12-15T06:45:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "308",
      "marketingCarrierCode": "MH",
      "marketingFlightNumber": "4795",
      "equipment": "330"
    },
    "P1-S7": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-15T03:35:00",
      "arrivalDateTime": "2026-12-15T06:45:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "308",
      "marketingCarrierCode": "SV",
      "marketingFlightNumber": "308",
      "equipment": "330"
    },
    "P1-S8": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-15T06:05:00",
      "arrivalDateTime": "2026-12-15T09:10:00",
      "departureTerminal": "S",
      "arrivalTerminal": "N",
      "flightTime": 125,
      "operatingCarrierCode": "SM",
      "operatingFlightNumber": "475",
      "marketingCarrierCode": "SM",
      "marketingFlightNumber": "475",
      "equipment": "320"
    },
    "P1-S9": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-15T06:10:00",
      "arrivalDateTime": "2026-12-15T09:20:00",
      "departureTerminal": "2",
      "arrivalTerminal": "1",
      "flightTime": 130,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "382",
      "marketingCarrierCode": "SV",
      "marketingFlightNumber": "382",
      "equipment": "330"
    }
  },
  "originDestinations": [
    {
      "origin": "CAI",
      "destination": "JED",
      "departureDate": "2026-12-15T00:00:00+00:00",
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
  "supplierRequest": "<soapenv:Envelope xmlns:sec=\"http://xml.amadeus.com/2010/06/Security_v1\" xmlns:typ=\"http://xml.amadeus.com/201…(2944 chars)",
  "supplierResponse": "<?xml version=\"1.0\" encoding=\"UTF-8\"?><soapenv:Envelope xmlns:soapenv=\"http://schemas.xmlsoap.org/soap/envelop…(40199 chars)"
}
```

---

<!-- BUG-08 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67569 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67569 · evidence: evidence/BUG-08/ (32 files) · cases: AMA-MST-SR-002, AMA-MST-SR-005, AMA-MST-SR-006, AMA-MST-SR-008, AMA-MST-SR-010, AMA-MST-CS-003, AMA-MST-CS-005, AMA-MST-CS-006, AMA-MST-CS-008, AMA-MST-CN-006, AMA-MST-PT-004, AMA-MST-SF-030, AMA-MST-SF-041, AMA-MST-SF-049 -->

Bug Report
Title: [Amadeus][V2][FareConfirm] – FareConfirm rejects offers returned by Availability with 409 NDC-INT-BYP-A0001 '911 EC'

Description
In Amadeus V2, many offers returned by Availability and accepted by SelectAvailability (e.g. MH4795/MH4770 F, MS901 T, AF6752 R, connecting MS799+6X9813) fail at FareConfirm with HTTP 409 NDC-INT-BYP-A0001 and only "911 / EC" as context. This results in consumers selecting flights that can never be priced, with no meaningful error to act on.

Linked master test cases (14): AMA-MST-SR-002 (GAL-AV-SR-01), AMA-MST-SR-005 (GAL-AV-SR-04), AMA-MST-SR-006 (GAL-AV-SR-05), AMA-MST-SR-008 (GAL-AV-SR-07), AMA-MST-SR-010 (GAL-AV-SR-09), AMA-MST-CS-003 (GAL-AV-CS-03), AMA-MST-CS-005 (GAL-AV-CS-05), AMA-MST-CS-006 (GAL-AV-CS-06), AMA-MST-CS-008 (GAL-AV-CS-08), AMA-MST-CN-006 (GAL-AV-CN-05), AMA-MST-PT-004 (TC-FC-003), AMA-MST-SF-030 (TC-FARECONFIRM-INT-01), AMA-MST-SF-041 (FLOW-V2-GALAVAIL-01), AMA-MST-SF-049 (TC-SELECTAVAIL-EDGE-08).
Severity: 2 - High · Priority: 1 · Parent: User Story 64106.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 11386580-90ba-454c-886e-0c67684d6392) with body: CAI-JED 2026-12-10, passengers 1 ADT, supplier Amadeus, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 8bfed1fb-f169-471b-84bf-9a5120fd9945) with body: availabilityId + responseId 345e0b12-0dab-4d14-b581-5999d7b9d922 from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ac6dad29-6765-4b51-9537-97e4b7e8381a) with body: ResponseId 345e0b12-0dab-4d14-b581-5999d7b9d922, selectedOfferId = SelectAvailability offerId → HTTP 409.
4. Observe: MH4770 out / MS644 back → HTTP 409 NDC-INT-BYP-A0001 'EC' (2510 ms). ISSUES: MH4770 out / MS644 back: raw supplier/internal payload in the error body

Actual Result
MH4770 out / MS644 back → HTTP 409 NDC-INT-BYP-A0001 'EC' (2510 ms). ISSUES: MH4770 out / MS644 back: raw supplier/internal payload in the error body

Expected Result
Availability returns only priceable offers for the credentials, and FareConfirm errors carry a classified code and readable message.

Affected Supplier / Version
- Supplier: Amadeus
- Version: V2

Affected Endpoint
- FareConfirm (api/v2/FlightSearch/FareConfirm)

Correlation ID / Trace ID
- AV_OW_CAI-JED: CorrelationId 11386580-90ba-454c-886e-0c67684d6392 (echoed in correlationid header) · responseId 345e0b12-0dab-4d14-b581-5999d7b9d922 · availabilityId 76e5821f-9b20-4767-9193-6a8917b2d245&x29j0gA… · HTTP 200 · 2026-11-17T09:01:05.431Z
- SR1_SEL: CorrelationId 8bfed1fb-f169-471b-84bf-9a5120fd9945 (echoed in correlationid header) · responseId 345e0b12-0dab-4d14-b581-5999d7b9d922 · HTTP 200 · 2026-11-17T09:01:40.732Z
- SR1_FC: CorrelationId ac6dad29-6765-4b51-9537-97e4b7e8381a (echoed in correlationid header) · TransactionId ac6dad29-6765-4b51-9537-97e4b7e8381a · HTTP 409 · 2026-11-17T09:01:45.314Z
- SR4_FC: CorrelationId 9b72d908-43a8-4123-9541-d58c5dafff87 (echoed in correlationid header) · TransactionId 9b72d908-43a8-4123-9541-d58c5dafff87 · HTTP 409 · 2026-11-17T09:01:50.551Z
- SR5_FC: CorrelationId 581ee13d-dda4-4c90-8bca-62035451d63c (echoed in correlationid header) · TransactionId 581ee13d-dda4-4c90-8bca-62035451d63c · HTTP 409 · 2026-11-17T09:01:50.682Z
- SR7_FC: CorrelationId bc8c5afc-3642-46f4-98e2-7c84c1f052d5 (echoed in correlationid header) · TransactionId bc8c5afc-3642-46f4-98e2-7c84c1f052d5 · HTTP 409 · 2026-11-17T09:01:56.328Z

Request Payload (Evidence)
```json
{
  "supplier": "Amadeus",
  "credentialsSelector": "EGY",
  "ResponseId": "345e0b12-0dab-4d14-b581-5999d7b9d922",
  "selectedOfferId": "3bcb8b17df1d42f29fda771474680173&x5Vj0gAAAJP1B5yRkgEBwJGRl5WmMTAxMjI2pDAzMzUMAPBlNjQ1wJKTo0NBScChMpOjSkVEwKExp…(237 chars)"
}
```

Response Payload (Evidence)
```json
{
  "Status": 409,
  "TransactionId": "ac6dad29-6765-4b51-9537-97e4b7e8381a",
  "ErrorCode": "NDC-INT-BYP-A0001",
  "ErrorMessage": "The requested flight or class is no longer available.",
  "Context": [
    {
      "Name": "911",
      "Value": "EC"
    }
  ],
  "OriginalSupplierRequest": "<raw Galileo SOAP, 3856 chars> <soapenv:Envelope xmlns:sec=\"http://xml.amadeus.com/2010/06/Security_v1\" xmlns:typ=\"http://xml.amadeus.com/2010/06/Types_v1\" xmlns:iat=\"http://www.iata.org/IATA/2007/00/IATA2010.1\" xmlns:app=\"http://xml.amadeus.com/2010/06/AppMdw_CommonTypes_v3\" xmlns:link=\"ht…",
  "OriginalSupplierResponse": "<raw Galileo SOAP, 1705 chars> <?xml version=\"1.0\" encoding=\"UTF-8\"?><soapenv:Envelope xmlns:soapenv=\"http://schemas.xmlsoap.org/soap/envelope/\" xmlns:awsse=\"http://xml.amadeus.com/2010/06/Session_v3\" xmlns:wsa=\"http://www.w3.org/2005/08/addressing\"><soapenv:Header><wsa:To>http://www.w3.org…"
}
```

---

<!-- BUG-09 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67570 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67570 · evidence: evidence/BUG-09/ (8 files) · cases: AMA-MST-PT-013 -->

Bug Report
Title: [Amadeus][V2][FareConfirm] – FareConfirm flightTime ignores time zones and differs from Availability

Description
In Amadeus V2, FareConfirm recalculates flightTime from local departure/arrival clock times without applying time zones, so it differs from Availability (e.g. MS665 CAI-JED 130 min in Availability vs 190 min in FareConfirm; AA6930 LHR-JFK 480 vs 180). This results in wrong flight durations being shown at pricing and carried into the booking.

Linked master test cases (1): AMA-MST-PT-013 (GAL-AV-PT-07).
Severity: 2 - High · Priority: 1 · Parent: User Story 64106.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 11386580-90ba-454c-886e-0c67684d6392) with body: CAI-JED 2026-12-10, passengers 1 ADT, supplier Amadeus, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 7edd3305-8d8b-4b94-9764-efeae7c9722d) with body: availabilityId + responseId 345e0b12-0dab-4d14-b581-5999d7b9d922 from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 1654555f-cd11-4465-938d-5897d6684c64) with body: ResponseId 345e0b12-0dab-4d14-b581-5999d7b9d922, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Observe: SR6: MS665: flightTime Availability 130 vs FareConfirm 190; SR8: MS651: flightTime Availability 150 vs FareConfirm 210; SR12: SV308: flightTime Availability 130 vs FareConfirm 190; SR13: SM475: flightTime Availability 125 vs FareConfirm 185; CS1: AA6930: flightTime Availability 480 vs FareConfirm 180; PR1: EK926: flightTime Availability 200 vs FareConfirm 320; PR1: EK929: flightTime Availability 255 vs FareConfirm 135; PR2: EK926: flightTime Availability 200 vs FareConfirm 320; PR2: EY711: flightTime Availability 245 vs FareConfirm 125; PR3: EK926: flightTime Availability 200 vs FareConfirm 32

Actual Result
SR6: MS665: flightTime Availability 130 vs FareConfirm 190; SR8: MS651: flightTime Availability 150 vs FareConfirm 210; SR12: SV308: flightTime Availability 130 vs FareConfirm 190; SR13: SM475: flightTime Availability 125 vs FareConfirm 185; CS1: AA6930: flightTime Availability 480 vs FareConfirm 180; PR1: EK926: flightTime Availability 200 vs FareConfirm 320; PR1: EK929: flightTime Availability 255 vs FareConfirm 135; PR2: EK926: flightTime Availability 200 vs FareConfirm 320; PR2: EY711: flightTime Availability 245 vs FareConfirm 125; PR3: EK926: flightTime Availability 200 vs FareConfirm 320; PR3: EK801: flightTime Availability 190 vs FareConfirm 130

Expected Result
flightTime in FareConfirm equals the Availability value (true elapsed time, time-zone aware).

Affected Supplier / Version
- Supplier: Amadeus
- Version: V2

Affected Endpoint
- FareConfirm (api/v2/FlightSearch/FareConfirm)

Correlation ID / Trace ID
- AV_OW_CAI-JED: CorrelationId 11386580-90ba-454c-886e-0c67684d6392 (echoed in correlationid header) · responseId 345e0b12-0dab-4d14-b581-5999d7b9d922 · availabilityId 76e5821f-9b20-4767-9193-6a8917b2d245&x29j0gA… · HTTP 200 · 2026-11-17T09:01:05.431Z
- SR6_SEL: CorrelationId 7edd3305-8d8b-4b94-9764-efeae7c9722d (echoed in correlationid header) · responseId 345e0b12-0dab-4d14-b581-5999d7b9d922 · HTTP 200 · 2026-11-17T09:01:45.672Z
- SR6_FC: CorrelationId 1654555f-cd11-4465-938d-5897d6684c64 (echoed in correlationid header) · responseId 5d2d858d-1704-496f-b07e-2c29527fe7c9 · HTTP 200 · 2026-11-17T09:01:58.352Z

Request Payload (Evidence)
```json
{
  "supplier": "Amadeus",
  "credentialsSelector": "EGY",
  "ResponseId": "345e0b12-0dab-4d14-b581-5999d7b9d922",
  "selectedOfferId": "efe3d37e17734125bd7f0148944549e9&x5Jj0gAAAJD1B5yRkgEBwJGRl5WmMTAxMjI2pDAyMzAMAPBiNTQwwJKTo0NBScChU5OjSkVEwKExo…(233 chars)"
}
```

Response Payload (Evidence)
```json
{
  "responseId": "5d2d858d-1704-496f-b07e-2c29527fe7c9",
  "supplier": "Amadeus",
  "journeys": {
    "5093b3ec-d45a-4ede-b44c-61f41703a114": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "CAI-JED-665-101226"
      ]
    }
  },
  "flightSegments": {
    "CAI-JED-665-101226": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-10T02:30:00",
      "arrivalDateTime": "2026-12-10T05:40:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 190,
      "operatingCarrierCode": null,
      "operatingFlightNumber": "665",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "665",
      "equipment": "738"
    }
  },
  "priceClasses": {
    "ZREEGO-ADT": {
      "priceClassName": "ZREEGO",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "10DEC26CAI MS JED M/IT END",
        "PENALTY APPLIES",
        "…6 more"
      ]
    }
  },
  "baggageDetails": {
    "2- units(bags)": {
      "carryOnBaggage": null,
      "checkInBaggage": "2  units(bags)"
    }
  },
  "selectedOffer": {
    "offerId": "06da2ee7-05a4-4823-ba45-46fc79c7ead1&nYGhMZGZlKYxMDEyMjakMDIzMKYxMDEyMjakMDU0MJGjQ0FJkaNKRUSSok1TwJKjNjY1oVqRo…(205 chars)",
    "offerJourneys": [
      "5093b3ec-d45a-4ede-b44c-61f41703a114"
    ],
    "passengerFareBreakdown": [
      {
        "paxTotalAmount": {
          "amount": 18612,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 11655,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 6957,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "AC",
            "amount": "{…}"
          },
          {
            "code": "AD",
            "amount": "{…}"
          },
          "…13 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "CAI-JED-665-101226",
            "priceClassRefId": "ZREEGO-ADT",
            "baggageDetailsRefId": "2- units(bags)",
            "cabinCode": "Business",
            "rbd": "Z"
          }
        ],
        "discount": null
      }
    ],
    "priceDetails": {
      "totalAmount": {
        "amount": 18612,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 11655,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 6957,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "AC",
          "amount": {
            "amount": 1083,
            "currency": "EGP"
          }
        },
        {
          "code": "AD",
          "amount": {
            "amount": 1158,
            "currency": "EGP"
          }
        },
        "…13 more"
      ],
      "discount": null
    },
    "refundability": "UnKnown",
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

<!-- BUG-10 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67571 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67571 · evidence: evidence/BUG-10/ (24 files) · cases: AMA-MST-HR-001, AMA-MST-HR-003 -->

Bug Report
Title: [Amadeus][V2][FareConfirm] – FareConfirm returns operatingCarrierCode null for flights that Availability maps correctly

Description
In Amadeus V2, FareConfirm returns operatingCarrierCode = null on priced segments (e.g. MS673, MS665, SV308, EK926) although Availability and the held booking show the operating carrier. This results in the operating airline disappearing at the pricing step, so consumers cannot show who operates the flight before booking.

Linked master test cases (2): AMA-MST-HR-001 (TC-E2E-001), AMA-MST-HR-003 (TC-HOLD-007).
Severity: 2 - High · Priority: 1 · Parent: User Story 64106.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 72cd5cad-daf5-4780-8760-1da490cc3af8) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Amadeus, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 703d58f1-f75b-4b34-9baf-ae5e2d4a27b2) with body: availabilityId + responseId 4cc0c964-0f11-40f0-bb2e-5a9886b2f3ff from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: d34dc13e-2c7a-414b-8339-528c2c8d2dec) with body: ResponseId 4cc0c964-0f11-40f0-bb2e-5a9886b2f3ff, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 9993d533-2ffd-40e7-a903-39ffcd9a10d0) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightBooking/Hold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 1e898185-1e94-4b7d-b2a1-b63a60a791ee) with body: fareConfirmResponseId + SeatMap offerId, passengersSelectedSeats {} → HTTP 200.
6. Observe: One-way CAI-JED 2 ADT + 1 INF MS673: Availability → Select → FareConfirm → AddPax → (SeatMap HTTP 409 OperationNotSupported 'Amadeus does not exists' (274 ms)) → Hold 7PI9Z2 → CancelAfterHold HTTP 409 OperationNotSupported 'Amadeus does not exists' (542 ms) → Retrieve after cancel HTTP 200 (2603 ms) status OnHold. Carry-over differences: MS673 op FC null673 vs Hold MS673.

Actual Result
One-way CAI-JED 2 ADT + 1 INF MS673: Availability → Select → FareConfirm → AddPax → (SeatMap HTTP 409 OperationNotSupported 'Amadeus does not exists' (274 ms)) → Hold 7PI9Z2 → CancelAfterHold HTTP 409 OperationNotSupported 'Amadeus does not exists' (542 ms) → Retrieve after cancel HTTP 200 (2603 ms) status OnHold. Carry-over differences: MS673 op FC null673 vs Hold MS673.

Expected Result
operatingCarrierCode and operatingFlightNumber in FareConfirm equal the Availability values.

Affected Supplier / Version
- Supplier: Amadeus
- Version: V2

Affected Endpoint
- FareConfirm (api/v2/FlightSearch/FareConfirm)

Correlation ID / Trace ID
- HF_CANCEL: CorrelationId b3a0347d-78ea-4ada-b630-66301853a97f (echoed in correlationid header) · TransactionId b3a0347d-78ea-4ada-b630-66301853a97f · HTTP 409 · 2026-11-17T09:06:54.861Z
- HF_FC: CorrelationId d34dc13e-2c7a-414b-8339-528c2c8d2dec (echoed in correlationid header) · responseId d53c9016-15c2-4991-8dec-9c97a51b8f91 · HTTP 200 · 2026-11-17T09:06:15.174Z
- HF_HOLD: CorrelationId 1e898185-1e94-4b7d-b2a1-b63a60a791ee (echoed in correlationid header) · HTTP 200 · 2026-11-17T09:06:54.316Z

Request Payload (Evidence)
```json
{
  "supplier": "Amadeus",
  "credentialsSelector": "EGY",
  "ResponseId": "4cc0c964-0f11-40f0-bb2e-5a9886b2f3ff",
  "selectedOfferId": "c6cdc45a08124ba0be80a8e308e2003f&x5Zj0gAAAJT1CpySkgECkgMBwJGRl5WmMTYxMjI2pDAxMDUMAPBjNDE1wJKTo0NBScChU5OjSkVEw…(237 chars)"
}
```

Response Payload (Evidence)
```json
{
  "responseId": "d53c9016-15c2-4991-8dec-9c97a51b8f91",
  "supplier": "Amadeus",
  "journeys": {
    "1db12ad3-545d-4c51-9e45-6f2daaf841d9": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 0,
      "segmentRefIds": [
        "CAI-JED-673-161226"
      ]
    }
  },
  "flightSegments": {
    "CAI-JED-673-161226": {
      "origin": "CAI",
      "destination": "JED",
      "departureDateTime": "2026-12-16T01:05:00",
      "arrivalDateTime": "2026-12-16T04:15:00",
      "departureTerminal": "S",
      "arrivalTerminal": "1",
      "flightTime": 190,
      "operatingCarrierCode": null,
      "operatingFlightNumber": "673",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "673",
      "equipment": "738"
    }
  },
  "priceClasses": {
    "YRSEGO-ADT": {
      "priceClassName": "YRSEGO",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "16DEC26CAI MS JED398.52NUC398.52END ROE52.426",
        "PENALTY APPLIES",
        "…5 more"
      ]
    },
    "YRSEGO-INF": {
      "priceClassName": "YRSEGO",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "16DEC26CAI MS JED39.85NUC39.85END ROE52.426",
        "PENALTY APPLIES",
        "…5 more"
      ]
    }
  },
  "baggageDetails": {
    "1- units(bags)": {
      "carryOnBaggage": null,
      "checkInBaggage": "1  units(bags)"
    },
    "2- units(bags)": {
      "carryOnBaggage": null,
      "checkInBaggage": "2  units(bags)"
    }
  },
  "selectedOffer": {
    "offerId": "35c8a909-705b-499a-8f8d-d98b9ac87a44&nYGhMZGZlKYxNjEyMjakMDEwNaYxNjEyMjakMDQxNZGjQ0FJkaNKRUSSok1TwJKjNjczoVmRo…(225 chars)",
    "offerJourneys": [
      "1db12ad3-545d-4c51-9e45-6f2daaf841d9"
    ],
    "passengerFareBreakdown": [
      {
        "paxTotalAmount": {
          "amount": 28046,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 7153,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 20893,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "AC",
            "amount": "{…}"
          },
          {
            "code": "AD",
            "amount": "{…}"
          },
          "…13 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "CAI-JED-673-161226",
            "priceClassRefId": "YRSEGO-ADT",
            "baggageDetailsRefId": "2- units(bags)",
            "cabinCode": "Economy",
            "rbd": "Y"
          }
        ],
        "discount": null
      },
      {
        "paxTotalAmount": {
          "amount": 5904,
          "currency": "EGP"
        },
        "passengerTypeCode": "INF",
        "paxTotalTaxAmount": {
          "amount": 3814,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 2090,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "AC",
            "amount": "{…}"
          },
          {
            "code": "AD",
            "amount": "{…}"
          },
          "…11 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "CAI-JED-673-161226",
            "priceClassRefId": "YRSEGO-INF",
            "baggageDetailsRefId": "1- units(bags)",
            "cabinCode": "Economy",
            "rbd": "Y"
          }
        ],
        "discount": null
      }
    ],
    "priceDetails": {
      "totalAmount": {
        "amount": 61996,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 18120,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 43876,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "AC",
          "amount": {
            "amount": 1800,
            "currency": "EGP"
          }
        },
        {
          "code": "AD",
          "amount": {
            "amount": 3474,
            "currency": "EGP"
          }
        },
        "…13 more"
      ],
      "discount": null
    },
    "refundability": "UnKnown",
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

<!-- BUG-11 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67572 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67572 · evidence: evidence/BUG-11/ (16 files) · cases: AMA-MST-SF-037, AMA-MST-SF-038 -->

Bug Report
Title: [Amadeus][V2][FareConfirm] – FareConfirm prices an offer without ResponseId or with a ResponseId from another search

Description
In Amadeus V2, FareConfirm returns HTTP 200 and prices the offer when ResponseId is omitted or belongs to a different Availability search than selectedOfferId. This results in pricing that is not bound to the consumer's search session, so an offer can be confirmed against the wrong search context.

Linked master test cases (2): AMA-MST-SF-037 (TC-FARECONFIRM-NEG-03), AMA-MST-SF-038 (TC-FARECONFIRM-NEG-04).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64106.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: c58fbadd-ddff-4d5c-a846-cd46b124a4ce) with body: CAI-DXB 2026-12-16, passengers 2 ADT + 1 INF, supplier Amadeus, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 65a31fc3-b44b-41da-9f13-5f100181f510) with body: CAI-DXB 2026-12-16, passengers 2 ADT + 1 INF, supplier Amadeus, credentialsSelector EGY → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 7653c617-e224-4df5-9191-624db1a5e31e) with body: availabilityId + responseId 1283c1f5-6bbf-400c-bef4-b7673b31e975 from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: e50b79d1-4a57-463a-bdd2-48972fab3577) with body: ResponseId 568c120d-92f3-4fc5-8157-df554787e585, selectedOfferId = SelectAvailability offerId → HTTP 200.
5. Observe: ResponseId of search A + offerId of search B → HTTP 200 (3484 ms) – priced anyway.

Actual Result
ResponseId of search A + offerId of search B → HTTP 200 (3484 ms) – priced anyway.

Expected Result
HTTP 400 'ResponseId is required' / 'ResponseId does not match the selected offer'.

Affected Supplier / Version
- Supplier: Amadeus
- Version: V2

Affected Endpoint
- FareConfirm (api/v2/FlightSearch/FareConfirm)

Correlation ID / Trace ID
- S_FC_AV_B: CorrelationId 65a31fc3-b44b-41da-9f13-5f100181f510 (echoed in correlationid header) · responseId 1283c1f5-6bbf-400c-bef4-b7673b31e975 · availabilityId 53df0cbd-5e53-4d20-8bf7-d366f0210dc2&x3dj0gA… · HTTP 200 · 2026-11-17T09:15:10.359Z
- S_FC_SEL_B: CorrelationId 7653c617-e224-4df5-9191-624db1a5e31e (echoed in correlationid header) · responseId 1283c1f5-6bbf-400c-bef4-b7673b31e975 · HTTP 200 · 2026-11-17T09:15:10.501Z
- S_FC_NEG_03: CorrelationId e50b79d1-4a57-463a-bdd2-48972fab3577 (echoed in correlationid header) · responseId c3cc8295-f597-4229-9322-75884f407421 · HTTP 200 · 2026-11-17T09:15:13.987Z

Request Payload (Evidence)
```json
{
  "supplier": "Amadeus",
  "credentialsSelector": "EGY",
  "ResponseId": "568c120d-92f3-4fc5-8157-df554787e585",
  "selectedOfferId": "df88d5d48df446529444a105ec6f5ce6&x5dj0gAAAJX1CpySkgECkgMBwJGRl5WmMTYxMjI2pDAwNTAMAPBkNjEwwJKTo0NBScChMpOjRFhCw…(241 chars)"
}
```

Response Payload (Evidence)
```json
{
  "responseId": "c3cc8295-f597-4229-9322-75884f407421",
  "supplier": "Amadeus",
  "journeys": {
    "3a194ebc-1e27-4dc7-a990-cb0d9016220b": {
      "origin": "CAI",
      "destination": "DXB",
      "numberOfStops": 0,
      "segmentRefIds": [
        "CAI-DXB-926-161226"
      ]
    }
  },
  "flightSegments": {
    "CAI-DXB-926-161226": {
      "origin": "CAI",
      "destination": "DXB",
      "departureDateTime": "2026-12-16T00:50:00",
      "arrivalDateTime": "2026-12-16T06:10:00",
      "departureTerminal": "2",
      "arrivalTerminal": "3",
      "flightTime": 320,
      "operatingCarrierCode": null,
      "operatingFlightNumber": "926",
      "marketingCarrierCode": "EK",
      "marketingFlightNumber": "926",
      "equipment": "388"
    }
  },
  "priceClasses": {
    "YOOWFEG1-ADT": {
      "priceClassName": "YOOWFEG1",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "16DEC26CAI EK DXB Q42.88 1072.00NUC1114.88END ROE1.00",
        "PENALTY APPLIES",
        "…7 more"
      ]
    },
    "YOOWFEG1IN-INF": {
      "priceClassName": "YOOWFEG1IN",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "16DEC26CAI EK DXB Q4.28 107.20NUC111.48END ROE1.00",
        "PENALTY APPLIES",
        "…7 more"
      ]
    }
  },
  "baggageDetails": {
    "1- units(bags)": {
      "carryOnBaggage": null,
      "checkInBaggage": "1  units(bags)"
    },
    "2- units(bags)": {
      "carryOnBaggage": null,
      "checkInBaggage": "2  units(bags)"
    }
  },
  "selectedOffer": {
    "offerId": "702e95e3-6e17-4bd9-ac18-13c4ca88447b&nYGhMZGZlKYxNjEyMjakMDA1MKYxNjEyMjakMDYxMJGjQ0FJkaNEWEKSokVLwJKjOTI2oVmRo…(225 chars)",
    "offerJourneys": [
      "3a194ebc-1e27-4dc7-a990-cb0d9016220b"
    ],
    "passengerFareBreakdown": [
      {
        "paxTotalAmount": {
          "amount": 64895.8,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 4863.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 60032,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "AC",
            "amount": "{…}"
          },
          {
            "code": "TR",
            "amount": "{…}"
          },
          "…10 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "CAI-DXB-926-161226",
            "priceClassRefId": "YOOWFEG1-ADT",
            "baggageDetailsRefId": "2- units(bags)",
            "cabinCode": "Economy",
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
            "code": "TR",
            "amount": "{…}"
          },
          {
            "code": "GO",
            "amount": "{…}"
          },
          "…7 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "CAI-DXB-926-161226",
            "priceClassRefId": "YOOWFEG1IN-INF",
            "baggageDetailsRefId": "1- units(bags)",
            "cabinCode": "Economy",
            "rbd": "Y"
          }
        ],
        "discount": null
      }
    ],
    "priceDetails": {
      "totalAmount": {
        "amount": 137704.4,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 11663.4,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 126041,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "AC",
          "amount": {
            "amount": 5492,
            "currency": "EGP"
          }
        },
        {
          "code": "TR",
          "amount": {
            "amount": 450,
            "currency": "EGP"
          }
        },
        "…10 more"
      ],
      "discount": null
    },
    "refundability": "UnKnown",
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

<!-- BUG-12 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67573 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67573 · evidence: evidence/BUG-12/ (4 files) · cases: AMA-MST-AV-032 -->

Bug Report
Title: [Amadeus][V2][Availability] – Unknown airport codes are accepted and return 200 with pageNumber 0 and no originDestinations

Description
In Amadeus V2, an Availability search with an unknown airport code (XXX, ZZZ) is not validated and returns HTTP 200 with pageNumber 0 and an empty originDestinations array. This results in consumers showing "no flights" for a typo instead of an input error, and receiving a response shape that differs from a normal first page.

Linked master test cases (1): AMA-MST-AV-032 (TC-AVAIL-NEG-14).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64106.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 6057ebe7-81db-4f5d-aaf8-4a97b53fe926) with body: XXX-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Amadeus, credentialsSelector EGY → HTTP 200.
2. Observe: origin XXX → HTTP 200 (4899 ms). ISSUES: origin XXX: accepted with HTTP 200 although the input is invalid

Actual Result
origin XXX → HTTP 200 (4899 ms). ISSUES: origin XXX: accepted with HTTP 200 although the input is invalid

Expected Result
HTTP 400 'Invalid origin airport code'; valid routes without inventory return pageNumber 1 with one empty entry per searched leg.

Affected Supplier / Version
- Supplier: Amadeus
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_NEG_14_1: CorrelationId 6057ebe7-81db-4f5d-aaf8-4a97b53fe926 (echoed in correlationid header) · responseId 33221c2b-aabd-4966-aec0-4da9004bb568 · availabilityId 5539cdac-8aae-48b1-a0e8-b70b057d03b5… · HTTP 200 · 2026-11-17T09:03:39.582Z

Request Payload (Evidence)
```json
{
  "supplier": "Amadeus",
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
  "availabilityId": "5539cdac-8aae-48b1-a0e8-b70b057d03b5",
  "responseId": "33221c2b-aabd-4966-aec0-4da9004bb568",
  "supplier": "Amadeus",
  "pageNumber": 0,
  "journeys": {},
  "flightSegments": {},
  "originDestinations": [],
  "hasMoreResults": false
}
```

---

<!-- BUG-13 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67574 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67574 · evidence: evidence/BUG-13/ (8 files) · cases: AMA-MST-PG-018 -->

Bug Report
Title: [Amadeus][V2][Availability (next page)] – Next-page call accepts an availabilityId from one search with a responseId from another

Description
In Amadeus V2, a next-page Availability request that combines the availabilityId of search A with the responseId of search B returns HTTP 200 with results. This results in paging that is not bound to its search session, so consumers can receive pages from the wrong search.

Linked master test cases (1): AMA-MST-PG-018 (TC-NEXTAVAIL-NEG-10).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64106.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 2f11b587-cf37-4b73-ac16-306a44e7a3f0) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Amadeus, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 72cd5cad-daf5-4780-8760-1da490cc3af8) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Amadeus, credentialsSelector EGY → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: b0120e47-71c6-4d6f-97fd-21e5cc8299b8) with body: next page with availabilityId + responseId from the previous page → HTTP 200.
4. Observe: availabilityId A + responseId B → HTTP 200 [CAI-JED:5] (10862 ms). ISSUES: availabilityId A + responseId B: accepted with HTTP 200 although the input is invalid

Actual Result
availabilityId A + responseId B → HTTP 200 [CAI-JED:5] (10862 ms). ISSUES: availabilityId A + responseId B: accepted with HTTP 200 although the input is invalid

Expected Result
HTTP 400/404 'responseId does not belong to availabilityId'.

Affected Supplier / Version
- Supplier: Amadeus
- Version: V2

Affected Endpoint
- Availability (next page) (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- NX_NEG_10_1: CorrelationId b0120e47-71c6-4d6f-97fd-21e5cc8299b8 (echoed in correlationid header) · responseId 470f59a3-62a7-4de3-8cbc-b8b251f588ea · availabilityId 848f8abb-73a7-48c6-9447-08459f514c30&x3Zj0gA… · HTTP 200 · 2026-11-17T09:05:23.606Z

Request Payload (Evidence)
```json
{
  "supplier": "Amadeus",
  "credentialsSelector": "EGY",
  "availabilityId": "848f8abb-73a7-48c6-9447-08459f514c30&x3Zj0gAAAG/wYJrZJDg0OGY4YWJiLTczYTctNDhjNi05NDQ3LTA4NDU5ZjUxNGMzMMABw8CRk…(201 chars)",
  "responseId": "8e3e19e0-29e0-4d95-b55b-5c8710639004",
  "isDebug": true
}
```

Response Payload (Evidence)
```json
{
  "availabilityId": "848f8abb-73a7-48c6-9447-08459f514c30&x3Zj0gAAAG/wYJrZJDg0OGY4YWJiLTczYTctNDhjNi05NDQ3LTA4NDU5ZjUxNGMzMMACw8CRk…(201 chars)",
  "responseId": "470f59a3-62a7-4de3-8cbc-b8b251f588ea",
  "supplier": "Amadeus",
  "pageNumber": 2,
  "journeys": {
    "P2-J0": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P2-S0",
        "P2-S1"
      ]
    },
    "P2-J1": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P2-S2",
        "P2-S3"
      ]
    },
    "P2-J2": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P2-S4",
        "P2-S5"
      ]
    },
    "P2-J3": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P2-S6",
        "P2-S7"
      ]
    },
    "P2-J4": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P2-S8",
        "P2-S9"
      ]
    }
  },
  "flightSegments": {
    "P2-S0": {
      "origin": "CAI",
      "destination": "AMM",
      "departureDateTime": "2026-12-16T06:40:00",
      "arrivalDateTime": "2026-12-16T09:00:00",
      "departureTerminal": "3",
      "arrivalTerminal": null,
      "flightTime": 0,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "719",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "719",
      "equipment": "738"
    },
    "P2-S1": {
      "origin": "AMM",
      "destination": "JED",
      "departureDateTime": "2026-12-16T10:50:00",
      "arrivalDateTime": "2026-12-16T13:00:00",
      "departureTerminal": null,
      "arrivalTerminal": "1",
      "flightTime": 0,
      "operatingCarrierCode": "RJ",
      "operatingFlightNumber": "702",
      "marketingCarrierCode": "RJ",
      "marketingFlightNumber": "702",
      "equipment": "32N"
    },
    "P2-S2": {
      "origin": "CAI",
      "destination": "MED",
      "departureDateTime": "2026-12-16T22:35:00",
      "arrivalDateTime": "2026-12-17T01:20:00",
      "departureTerminal": "S",
      "arrivalTerminal": null,
      "flightTime": 0,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "675",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "675",
      "equipment": "330"
    },
    "P2-S3": {
      "origin": "MED",
      "destination": "JED",
      "departureDateTime": "2026-12-17T03:45:00",
      "arrivalDateTime": "2026-12-17T04:55:00",
      "departureTerminal": null,
      "arrivalTerminal": "1",
      "flightTime": 0,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "1421",
      "marketingCarrierCode": "MH",
      "marketingFlightNumber": "4787",
      "equipment": "330"
    },
    "P2-S4": {
      "origin": "CAI",
      "destination": "MED",
      "departureDateTime": "2026-12-16T22:35:00",
      "arrivalDateTime": "2026-12-17T01:20:00",
      "departureTerminal": "S",
      "arrivalTerminal": null,
      "flightTime": 0,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "675",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "675",
      "equipment": "330"
    },
    "P2-S5": {
      "origin": "MED",
      "destination": "JED",
      "departureDateTime": "2026-12-17T03:45:00",
      "arrivalDateTime": "2026-12-17T04:55:00",
      "departureTerminal": null,
      "arrivalTerminal": "1",
      "flightTime": 0,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "1421",
      "marketingCarrierCode": "SV",
      "marketingFlightNumber": "1421",
      "equipment": "330"
    },
    "P2-S6": {
      "origin": "CAI",
      "destination": "TUU",
      "departureDateTime": "2026-12-16T23:40:00",
      "arrivalDateTime": "2026-12-17T02:05:00",
      "departureTerminal": "3",
      "arrivalTerminal": null,
      "flightTime": 0,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "811",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "811",
      "equipment": "738"
    },
    "P2-S7": {
      "origin": "TUU",
      "destination": "JED",
      "departureDateTime": "2026-12-17T04:20:00",
      "arrivalDateTime": "2026-12-17T06:00:00",
      "departureTerminal": null,
      "arrivalTerminal": "1",
      "flightTime": 0,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "1548",
      "marketingCarrierCode": "MH",
      "marketingFlightNumber": "4815",
      "equipment": "321"
    },
    "P2-S8": {
      "origin": "CAI",
      "destination": "TUU",
      "departureDateTime": "2026-12-16T23:40:00",
      "arrivalDateTime": "2026-12-17T02:05:00",
      "departureTerminal": "3",
      "arrivalTerminal": null,
      "flightTime": 0,
      "operatingCarrierCode": "MS",
      "operatingFlightNumber": "811",
      "marketingCarrierCode": "MS",
      "marketingFlightNumber": "811",
      "equipment": "738"
    },
    "P2-S9": {
      "origin": "TUU",
      "destination": "JED",
      "departureDateTime": "2026-12-17T04:20:00",
      "arrivalDateTime": "2026-12-17T06:00:00",
      "departureTerminal": null,
      "arrivalTerminal": "1",
      "flightTime": 0,
      "operatingCarrierCode": "SV",
      "operatingFlightNumber": "1548",
      "marketingCarrierCode": "SV",
      "marketingFlightNumber": "1548",
      "equipment": "321"
    }
  },
  "originDestinations": [
    {
      "origin": "CAI",
      "destination": "JED",
      "departureDate": "2026-12-16T00:00:00Z",
      "journeys": [
        {
          "journeyRefId": "P2-J0",
          "segments": [
            "{…}",
            "{…}"
          ]
        },
        {
          "journeyRefId": "P2-J1",
          "segments": [
            "{…}",
            "{…}"
          ]
        },
        "…3 more"
      ]
    }
  ],
  "hasMoreResults": true,
  "supplierRequest": "<soapenv:Envelope xmlns:sec=\"http://xml.amadeus.com/2010/06/Security_v1\" xmlns:typ=\"http://xml.amadeus.com/201…(1485 chars)",
  "supplierResponse": "<?xml version=\"1.0\" encoding=\"UTF-8\"?><soapenv:Envelope xmlns:soapenv=\"http://schemas.xmlsoap.org/soap/envelop…(35539 chars)"
}
```

---

<!-- BUG-14 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67575 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67575 · evidence: evidence/BUG-14/ (70 files) · cases: AMA-MST-PM-013, AMA-MST-SR-007, AMA-MST-SR-009, AMA-MST-SR-013, AMA-MST-SR-014, AMA-MST-SR-016, AMA-MST-SR-017, AMA-MST-CS-004, AMA-MST-AV-073, AMA-MST-PS-001, AMA-MST-PS-004, AMA-MST-PS-005, AMA-MST-PS-006, AMA-MST-PS-007, AMA-MST-PS-008, AMA-MST-PS-009 -->

Bug Report
Title: [Amadeus][V2][SeatMap] – SeatMap returns 409 OperationNotSupported 'Amadeus does not exists' for every offer

Description
In Amadeus V2, the SeatMap endpoint rejects every offer with HTTP 409 OperationNotSupported "Amadeus does not exists", even after Availability, SelectAvailability, FareConfirm and AddPassengerDetails succeed. As a result, consumers cannot display or select seats, and seatsAvailable from Availability cannot be reconciled with the real cabin.

Linked master test cases (16): AMA-MST-PM-013 (SB-PM-INF-SEAT), AMA-MST-SR-007 (GAL-AV-SR-06), AMA-MST-SR-009 (GAL-AV-SR-08), AMA-MST-SR-013 (GAL-AV-SR-12), AMA-MST-SR-014 (GAL-AV-SR-13), AMA-MST-SR-016 (GAL-AV-SR-15a), AMA-MST-SR-017 (GAL-AV-SR-15b), AMA-MST-CS-004 (GAL-AV-CS-04), AMA-MST-AV-073 (GAL-AV-ID-02), AMA-MST-PS-001 (TC-E2E-002), AMA-MST-PS-004 (TC-PAX-011), AMA-MST-PS-005 (TC-SEAT-001), AMA-MST-PS-006 (TC-SEAT-002), AMA-MST-PS-007 (TC-SEAT-003), AMA-MST-PS-008 (TC-SEAT-004), AMA-MST-PS-009 (TC-SEAT-007).
Severity: 2 - High · Priority: 1 · Parent: User Story 64106.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: d9b587c4-9540-429c-85db-40e849f1b4ed) with body: CAI-DXB 2026-12-16, passengers 1 ADT, supplier Amadeus, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: df8ef173-112c-4494-aa3e-99df4c6158a9) with body: availabilityId + responseId ff23911c-e4dc-4a5e-ac53-73159e047ce6 from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 942d0b76-9ae9-46e7-9d67-e97e9fb04a13) with body: ResponseId ff23911c-e4dc-4a5e-ac53-73159e047ce6, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 31e0d40e-3ea1-49fe-b0bb-a009e1cbe983) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 1 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 696760aa-fa25-4d45-a935-b94f1ac24ef9) with body: ResponseId 6ecae651-83e7-4bc5-81b2-a372302549ac (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 409.
6. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 6f2cb01f-be24-432d-accf-ae200f8d8d4a) with body: CAI-DXB 2026-12-16, passengers 2 ADT + 1 CHD, supplier Amadeus, credentialsSelector EGY → HTTP 200.
7. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: da90f15d-1b9e-4d08-bd74-0e176b15f370) with body: availabilityId + responseId b06eae11-3c53-4694-81b2-d1705416534e from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
8. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 07a05b24-3a96-40b4-b9b7-364edf84e86e) with body: ResponseId b06eae11-3c53-4694-81b2-d1705416534e, selectedOfferId = SelectAvailability offerId → HTTP 200.
9. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: e8c862a2-d545-411d-85fb-2f01b2919534) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
10. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 3f336933-f3ec-440c-b45c-93d0952074a8) with body: ResponseId 7370fb9a-fe1e-4840-bb32-f09ba5ddcaf3 (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 409.
11. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 9f565819-d505-4c96-af50-3e5595ac74ca) with body: CAI-DXB 2026-12-16, passengers 2 ADT + 1 INF, supplier Amadeus, credentialsSelector EGY → HTTP 200.
12. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: d1585e49-8926-40cd-9ab0-7a3dbc9edc85) with body: availabilityId + responseId 1a66c30d-be9e-4c70-8705-53715e89f40d from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
13. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ec164f4c-6b4f-4be3-b8dc-3909b5612d1b) with body: ResponseId 1a66c30d-be9e-4c70-8705-53715e89f40d, selectedOfferId = SelectAvailability offerId → HTTP 200.
14. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 08e7dd50-d29a-426f-897d-be9d54ec273e) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
15. Observe: Lap-infant seat rule and seat counts vs party size could not be verified: SeatMap returned 409 OperationNotSupported 'Amadeus does not exists' in all 6 passenger-mix chains.

Actual Result
Lap-infant seat rule and seat counts vs party size could not be verified: SeatMap returned 409 OperationNotSupported 'Amadeus does not exists' in all 6 passenger-mix chains.

Expected Result
HTTP 200 with the Amadeus seat map for the selected offer, with selectable seats ≥ the seatsAvailable advertised in Availability.

Affected Supplier / Version
- Supplier: Amadeus
- Version: V2

Affected Endpoint
- SeatMap (api/v2/SeatMap/Seat)

Correlation ID / Trace ID
- PM_01_SEAT: CorrelationId 696760aa-fa25-4d45-a935-b94f1ac24ef9 (echoed in correlationid header) · TransactionId 696760aa-fa25-4d45-a935-b94f1ac24ef9 · HTTP 409 · 2026-11-17T09:07:10.825Z
- PM_02_SEAT: CorrelationId 3f336933-f3ec-440c-b45c-93d0952074a8 (echoed in correlationid header) · TransactionId 3f336933-f3ec-440c-b45c-93d0952074a8 · HTTP 409 · 2026-11-17T09:07:27.016Z
- PM_03_SEAT: CorrelationId 5fd04604-e972-437d-bc60-c207ba811910 (echoed in correlationid header) · TransactionId 5fd04604-e972-437d-bc60-c207ba811910 · HTTP 409 · 2026-11-17T09:07:39.938Z
- SR6_SEAT: CorrelationId 7e3895fb-0523-4bc3-af68-7c2bedb7ea37 (echoed in correlationid header) · TransactionId 7e3895fb-0523-4bc3-af68-7c2bedb7ea37 · HTTP 409 · 2026-11-17T09:02:03.685Z
- SR8_SEAT: CorrelationId eb650bc6-3774-42a5-89e3-c3ea8f79e0cf (echoed in correlationid header) · TransactionId eb650bc6-3774-42a5-89e3-c3ea8f79e0cf · HTTP 409 · 2026-11-17T09:02:03.608Z
- SR12_SEAT: CorrelationId 390a1799-1173-4602-aa5e-33349c9938b1 (echoed in correlationid header) · TransactionId 390a1799-1173-4602-aa5e-33349c9938b1 · HTTP 409 · 2026-11-17T09:02:38.355Z

Request Payload (Evidence)
```json
{
  "supplier": "Amadeus",
  "credentialsSelector": "EGY",
  "ResponseId": "6ecae651-83e7-4bc5-81b2-a372302549ac",
  "SelectedOfferId": "e36369be-f8dc-4b57-9098-db9f1d261ee9&lMCBpFBheDGaAZOlQWhtZWSgpkhhc3Nhbtb/HJDwgAEBoTCak6VBaG1lZKCmSGFzc2FuokVH1…(441 chars)"
}
```

Response Payload (Evidence)
```json
{
  "Status": 409,
  "TransactionId": "696760aa-fa25-4d45-a935-b94f1ac24ef9",
  "ErrorCode": "OperationNotSupported",
  "ErrorMessage": "This action is not currently supported by the selected supplier.",
  "Context": [
    {
      "Name": "OperationNotSupported",
      "Value": "Amadeus does not exists"
    }
  ]
}
```

---

<!-- BUG-15 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67576 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67576 · evidence: evidence/BUG-15/ (6 files) · cases: AMA-MST-SEC-006 -->

Bug Report
Title: [Amadeus][V2][SelectAvailability] – SelectAvailability accepts Availability ids created under another credentialsSelector

Description
In Amadeus V2, SelectAvailability returns HTTP 200 when the availabilityId/responseId were created with credentialsSelector EGY but the request sends UAE. This results in offers being built outside the credential scope of the original search.

Linked master test cases (1): AMA-MST-SEC-006 (TC-SELECTAVAIL-SEC-02).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64106.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 72cd5cad-daf5-4780-8760-1da490cc3af8) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Amadeus, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: fb21d467-5d8d-4cc1-b839-becea5f73d2f) with body: availabilityId + responseId 4cc0c964-0f11-40f0-bb2e-5a9886b2f3ff from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
3. Observe: EGY ids + credentialsSelector UAE → HTTP 200 (987 ms). ISSUES: EGY ids + credentialsSelector UAE: accepted with HTTP 200 although the input is invalid

Actual Result
EGY ids + credentialsSelector UAE → HTTP 200 (987 ms). ISSUES: EGY ids + credentialsSelector UAE: accepted with HTTP 200 although the input is invalid

Expected Result
HTTP 400 'credentialsSelector does not match the availability session'.

Affected Supplier / Version
- Supplier: Amadeus
- Version: V2

Affected Endpoint
- SelectAvailability (api/V2/FlightSearch/SelectAvailability)

Correlation ID / Trace ID
- SEL_SEC_02_1: CorrelationId fb21d467-5d8d-4cc1-b839-becea5f73d2f (echoed in correlationid header) · responseId 4cc0c964-0f11-40f0-bb2e-5a9886b2f3ff · HTTP 200 · 2026-11-17T09:05:39.056Z

Request Payload (Evidence)
```json
{
  "supplier": "Amadeus",
  "credentialsSelector": "UAE",
  "availabilityId": "848f8abb-73a7-48c6-9447-08459f514c30&x3Zj0gAAAG/wYJrZJDg0OGY4YWJiLTczYTctNDhjNi05NDQ3LTA4NDU5ZjUxNGMzMMABw8CRk…(201 chars)",
  "responseId": "4cc0c964-0f11-40f0-bb2e-5a9886b2f3ff",
  "bookingClassIds": {
    "P1-J0": {
      "P1-S0": "P1-B5&x9Jj0gAAANjyKJvZJDg0OGY4YWJiLTczYTctNDhjNi05NDQ3LTA4NDU5ZjUxNGMzMMDAAgABkZEAgaVQMS1KMJUHAEAAwMCRCgBAUzCR…(290 chars)"
    }
  }
}
```

Response Payload (Evidence)
```json
{
  "responseId": "4cc0c964-0f11-40f0-bb2e-5a9886b2f3ff",
  "supplier": "Amadeus",
  "offerId": "a2c256f957e44c3c96bb6dd9e42176f3&x5lj0gAAAJf1CpySkgECkgMBwJGRl5WmMTYxMjI2pDAxMDAMAPBmNDEwwJKTo0NBScChMpOjSkVEw…(241 chars)"
}
```

---

<!-- BUG-16 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67577 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67577 · evidence: evidence/BUG-16/ (14 files) · cases: AMA-MST-SF-017, AMA-MST-SF-018, AMA-MST-SF-020 -->

Bug Report
Title: [Amadeus][V2][SelectAvailability] – SelectAvailability accepts unknown journey/segment ids and a bookingClassId from another journey

Description
In Amadeus V2, SelectAvailability returns HTTP 200 with an offerId when bookingClassIds contains an unknown journeyRefId, an unknown segmentRefId, or a bookingClassId that belongs to a different journey. This results in offers that do not match the flights the consumer selected in Availability.

Linked master test cases (3): AMA-MST-SF-017 (TC-SELECTAVAIL-NEG-09), AMA-MST-SF-018 (TC-SELECTAVAIL-NEG-10), AMA-MST-SF-020 (TC-SELECTAVAIL-NEG-12).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64106.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 72cd5cad-daf5-4780-8760-1da490cc3af8) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier Amadeus, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 70324e83-6409-4415-8432-69babb676c68) with body: availabilityId + responseId 4cc0c964-0f11-40f0-bb2e-5a9886b2f3ff from the Availability response, bookingClassIds for 1 journey(s) → HTTP 200.
3. Observe: unknown journeyRefId → HTTP 200 (748 ms). ISSUES: unknown journeyRefId: accepted with HTTP 200 although the input is invalid

Actual Result
unknown journeyRefId → HTTP 200 (748 ms). ISSUES: unknown journeyRefId: accepted with HTTP 200 although the input is invalid

Expected Result
HTTP 400 naming the invalid journeyRefId / segmentRefId / bookingClassId.

Affected Supplier / Version
- Supplier: Amadeus
- Version: V2

Affected Endpoint
- SelectAvailability (api/V2/FlightSearch/SelectAvailability)

Correlation ID / Trace ID
- SEL_NEG_09_1: CorrelationId 70324e83-6409-4415-8432-69babb676c68 (echoed in correlationid header) · responseId 4cc0c964-0f11-40f0-bb2e-5a9886b2f3ff · HTTP 200 · 2026-11-17T09:05:37.840Z

Request Payload (Evidence)
```json
{
  "supplier": "Amadeus",
  "credentialsSelector": "EGY",
  "availabilityId": "848f8abb-73a7-48c6-9447-08459f514c30&x3Zj0gAAAG/wYJrZJDg0OGY4YWJiLTczYTctNDhjNi05NDQ3LTA4NDU5ZjUxNGMzMMABw8CRk…(201 chars)",
  "responseId": "4cc0c964-0f11-40f0-bb2e-5a9886b2f3ff",
  "bookingClassIds": {
    "UNKNOWNJOURNEY==": {
      "P1-S0": "P1-B5&x9Jj0gAAANjyKJvZJDg0OGY4YWJiLTczYTctNDhjNi05NDQ3LTA4NDU5ZjUxNGMzMMDAAgABkZEAgaVQMS1KMJUHAEAAwMCRCgBAUzCR…(290 chars)"
    }
  }
}
```

Response Payload (Evidence)
```json
{
  "responseId": "4cc0c964-0f11-40f0-bb2e-5a9886b2f3ff",
  "supplier": "Amadeus",
  "offerId": "a227575d61214abf8f95274672a6d96d&x5lj0gAAAJf1CpySkgECkgMBwJGRl5WmMTYxMjI2pDAxMDAMAPBmNDEwwJKTo0NBScChMpOjSkVEw…(241 chars)"
}
```

---

<!-- BUG-17 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67578 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67578 · evidence: evidence/BUG-17/ (6 files) · cases: AMA-MST-AV-077 -->

Bug Report
Title: [Amadeus][V2][Availability] – Intermittent supplier failure is returned as 200 with no flights (round trip LHR-JFK)

Description
In Amadeus V2, a round-trip Availability search (LHR-JFK 14 Dec / JFK-LHR 21 Dec) intermittently returns HTTP 200 with pageNumber 0, no originDestinations and no supplier payload, while the same search minutes later returns 11 journeys. This results in consumers being told no flights exist when the supplier call actually failed.

Linked master test cases (1): AMA-MST-AV-077 (SB-SILENT-EMPTY).
Severity: 2 - High · Priority: 1 · Parent: User Story 64106.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: a2c3a703-eb5f-404c-a560-b2e25b8888cb) with body: LHR-JFK 2026-12-14 / JFK-LHR 2026-12-21, passengers 1 ADT, supplier Amadeus, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-9.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 171b62db-9f8d-4a8d-b5d6-0b575683e64f) with body: LHR-JFK 2026-12-14 / JFK-LHR 2026-12-21, passengers 1 ADT, supplier Amadeus, credentialsSelector EGY → HTTP 200.
3. Observe: Round trip LHR-JFK 2026-12-14 / JFK-LHR 2026-12-21 (1 ADT, isDebug true) returned HTTP 200 with pageNumber 0, originDestinations [] and no supplierRequest/supplierResponse, while the identical search a few minutes later returned 5 + 6 journeys. The supplier failure is swallowed and reported as 'no flights'.

Actual Result
Round trip LHR-JFK 2026-12-14 / JFK-LHR 2026-12-21 (1 ADT, isDebug true) returned HTTP 200 with pageNumber 0, originDestinations [] and no supplierRequest/supplierResponse, while the identical search a few minutes later returned 5 + 6 journeys. The supplier failure is swallowed and reported as 'no flights'.

Expected Result
A supplier failure is surfaced as a classified error (or retried); an empty 200 only when Amadeus really returns no flights.

Affected Supplier / Version
- Supplier: Amadeus
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_RT_LHR-JFK: CorrelationId a2c3a703-eb5f-404c-a560-b2e25b8888cb (echoed in correlationid header) · responseId 7c3a2bf5-eb24-4fdb-86e9-2d54bc7c465e · availabilityId a5ee3539-3a22-4afd-8334-b103af73f734… · HTTP 200 · 2026-11-17T09:01:22.990Z
- RT_LHR_JFK_RECHECK: CorrelationId 171b62db-9f8d-4a8d-b5d6-0b575683e64f (echoed in correlationid header) · responseId 1cb66a52-02d8-4832-9fd1-8f1b4ad74cdf · availabilityId 8771e84a-eb24-460d-8cf2-2446a8ad11a5&x39j0gA… · HTTP 200 · 2026-11-17T09:09:50.797Z

Request Payload (Evidence)
```json
{
  "supplier": "Amadeus",
  "credentialsSelector": "EGY",
  "searchCriteria": [
    {
      "origin": "LHR",
      "destination": "JFK",
      "date": "2026-12-14T00:00:00Z"
    },
    {
      "origin": "JFK",
      "destination": "LHR",
      "date": "2026-12-21T00:00:00Z"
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
  "availabilityId": "a5ee3539-3a22-4afd-8334-b103af73f734",
  "responseId": "7c3a2bf5-eb24-4fdb-86e9-2d54bc7c465e",
  "supplier": "Amadeus",
  "pageNumber": 0,
  "journeys": {},
  "flightSegments": {},
  "originDestinations": [],
  "hasMoreResults": false
}
```
