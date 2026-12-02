# SabreNDC V2 – Consolidated Bug Reports for Azure DevOps (parent User Story 64107)

Generated 2026-11-16T15:22:41.114Z from the live run on Common Interface staging (https://ndc-integration-stg-ne-7.azurewebsites.net/). 26 bugs; each groups every FAIL / DEFECT / BLOCKED master test case with the same root cause. API key redacted; raw Sabre SOAP trimmed.

---

<!-- BUG-01 · Severity 1 - Critical · Priority 1 · Azure DevOps Bug #67488 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67488 · evidence: evidence/BUG-01/ (55 files) · cases: SAB-MST-HR-007, SAB-MST-HR-008, SAB-MST-HR-009, SAB-MST-HR-021 -->

Bug Report
Title: [SabreNDC][V2][CancelAfterHold] – CancelAfterHold cancels a held SabreNDC order even when the bookingToken is wrong

Description
CancelAfterHold was sent for held order OIDLKX with the correct pnr/gdsPNR but a random bookingToken (GUID + '&wrong'). The API returned HTTP 200 {"cancelled":true,"message":"Held Order Is Cancelled"} and Sabre really cancelled the order – every later call with the correct token gets 409 '060177 Order canceled'. The bookingToken (proof of ownership) is not validated. Impact (security): anyone who knows a 6-character order id can cancel another customer's held booking. The same defect exists for Galileo (#67444). 4 test case(s).

Linked master test cases (4): SAB-MST-HR-007 (TC-FLOW-V2-GALBOOK-15), SAB-MST-HR-008 (TC-FLOW-V2-GALBOOK-16), SAB-MST-HR-009 (TC-E2E-001), SAB-MST-HR-021 (TC-CAN-001).
Severity: 1 - Critical · Priority: 1 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 6eaa3a8a-69ca-4b9f-8bec-9c5d6d04ba34) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: b7da2c7f-b1d7-42dd-ae08-a4e2e99c566e) with body: availabilityId + responseId 5155b7a2-296f-4635-acff-e9104041a0db from the Availability response, bookingClassIds for 1 journey(s) with RBD ?/? → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: a5fe6daf-8ce8-48cd-a54f-a478df9cb1cf) with body: ResponseId 7a947042-9944-46dc-8d93-e7834c92ca6b, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 80574cf8-cc90-41d0-9ce1-29fd40a0b482) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightBooking/Hold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: d604c265-1253-4b93-b953-21960b646702) with body: fareConfirmResponseId + SeatMap offerId, passengersSelectedSeats {} → HTTP 200.
6. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightBooking/CancelAfterHold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 47b4fd37-0ce0-487c-9e47-0b36fdcae917) with body: supplier SabreNDC, CredentialsSelector EGY, pnr OIDLKX, gdsPNR OIDLKX, bookingToken df5b1122-ec6c-4078-b27a-… → HTTP 200.
7. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightBooking/CancelAfterHold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 477dd1ca-af20-4eb9-924f-122ac6b110b9) with body: supplier SabreNDC, CredentialsSelector EGY, pnr OIDLKX, gdsPNR OIDLKX, bookingToken (omitted)… → HTTP 409.
8. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightBooking/Retrieve (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 84b7c2ae-6f59-4747-99e5-f697ed37db82) with body: supplier SabreNDC, CredentialsSelector EGY, pnr OIDLKX, gdsPNR OIDLKX, bookingToken 1SXXXCBR9SHHY…, SurName Khal → HTTP 200.
9. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightBooking/CancelAfterHold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: bd728d66-d9f8-45f6-9f20-56a2d43dcc56) with body: supplier SabreNDC, CredentialsSelector EGY, pnr OIDLKX, gdsPNR OIDLKX, bookingToken 1SXXXCBR9SHHY… → HTTP 409.
10. Observe: CancelAfterHold for held order OIDLKX with a random bookingToken (GUID + '&wrong') returned HTTP 200 {"cancelled":true,"message":"Held Order Is Cancelled"}; every later cancel with the correct token returns 409 '060177 Order canceled'. Cancel with a wrong bookingToken → HTTP 200 (5127 ms); Cancel without bookingToken → HTTP 409 NDC-INT-UNC-Z9999 'Order canceled' (1627 ms); repeat Cancel after a successful cancel → HTTP 409 NDC-INT-UNC-Z9999 'Order canceled' (1374 ms)

Actual Result
CancelAfterHold for held order OIDLKX with a random bookingToken (GUID + '&wrong') returned HTTP 200 {"cancelled":true,"message":"Held Order Is Cancelled"}; every later cancel with the correct token returns 409 '060177 Order canceled'. Cancel with a wrong bookingToken → HTTP 200 (5127 ms); Cancel without bookingToken → HTTP 409 NDC-INT-UNC-Z9999 'Order canceled' (1627 ms); repeat Cancel after a successful cancel → HTTP 409 NDC-INT-UNC-Z9999 'Order canceled' (1374 ms)

Expected Result
HTTP 401/403/400 'Invalid booking token' when the token does not belong to the order; the hold stays OnHold.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- CancelAfterHold (api/v2/FlightBooking/CancelAfterHold)

Correlation ID / Trace ID
- GB15_WRONG_TOKEN: CorrelationId 47b4fd37-0ce0-487c-9e47-0b36fdcae917 (echoed in correlationid header) · HTTP 200 · 2026-11-16T15:12:32.743Z
- GB15_MISSING_TOKEN: CorrelationId 477dd1ca-af20-4eb9-924f-122ac6b110b9 (echoed in correlationid header) · TransactionId 477dd1ca-af20-4eb9-924f-122ac6b110b9 · HTTP 409 · 2026-11-16T15:12:34.371Z
- GB15_RET_AFTER_WRONG: CorrelationId 84b7c2ae-6f59-4747-99e5-f697ed37db82 (echoed in correlationid header) · HTTP 200 · 2026-11-16T15:12:35.807Z
- HF_CANCEL: CorrelationId 401141c3-0062-48c0-b3b3-c5eacdf44144 (echoed in correlationid header) · TransactionId 401141c3-0062-48c0-b3b3-c5eacdf44144 · HTTP 409 · 2026-11-16T15:12:37.102Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
  "CredentialsSelector": "EGY",
  "pnr": "OIDLKX",
  "gdsPNR": "OIDLKX",
  "bookingToken": "df5b1122-ec6c-4078-b27a-9a6f6e81a6e0&wrong"
}
```

Response Payload (Evidence)
```json
{
  "cancelled": true,
  "message": "Held Order Is Cancelled",
  "passengersCancelledAncillaries": null
}
```

---

<!-- BUG-02 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67489 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67489 · evidence: evidence/BUG-02/ (13 files) · cases: SAB-MST-HR-020 -->

Bug Report
Title: [SabreNDC][V2][Retrieve] – Retrieve returns the full SabreNDC booking even when SurName does not match

Description
Retrieve for held order OIDLKX with the correct pnr/gdsPNR/bookingToken but SurName 'Wrongname' returns HTTP 200 with the full booking (passengers list, documents). The surname check is not enforced. The same defect exists for Galileo (#67447). 1 test case(s).

Linked master test cases (1): SAB-MST-HR-020 (TC-RET-005).
Severity: 2 - High · Priority: 1 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 6eaa3a8a-69ca-4b9f-8bec-9c5d6d04ba34) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: b7da2c7f-b1d7-42dd-ae08-a4e2e99c566e) with body: availabilityId + responseId 5155b7a2-296f-4635-acff-e9104041a0db from the Availability response, bookingClassIds for 1 journey(s) with RBD ?/? → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: a5fe6daf-8ce8-48cd-a54f-a478df9cb1cf) with body: ResponseId 7a947042-9944-46dc-8d93-e7834c92ca6b, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 80574cf8-cc90-41d0-9ce1-29fd40a0b482) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightBooking/Hold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: d604c265-1253-4b93-b953-21960b646702) with body: fareConfirmResponseId + SeatMap offerId, passengersSelectedSeats {} → HTTP 200.
6. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightBooking/Retrieve (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 638f860f-8cca-4fae-8d3b-5a5b5bf552f2) with body: supplier SabreNDC, CredentialsSelector EGY, pnr OIDLKX, gdsPNR OIDLKX, bookingToken 1SXXXCBR9SHHY…, SurName Wrongname → HTTP 200.
7. Observe: Retrieve with surname 'Wrongname' → HTTP 200 (2472 ms). ISSUES: Retrieve with surname 'Wrongname': accepted with HTTP 200 although the input is invalid

Actual Result
Retrieve with surname 'Wrongname' → HTTP 200 (2472 ms). ISSUES: Retrieve with surname 'Wrongname': accepted with HTTP 200 although the input is invalid

Expected Result
HTTP 404/403 when SurName does not match a passenger on the booking.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- Retrieve (api/v2/FlightBooking/Retrieve)

Correlation ID / Trace ID
- RET_005: CorrelationId 638f860f-8cca-4fae-8d3b-5a5b5bf552f2 (echoed in correlationid header) · HTTP 200 · 2026-11-16T15:12:13.559Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
  "CredentialsSelector": "EGY",
  "pnr": "OIDLKX",
  "gdsPNR": "OIDLKX",
  "bookingToken": "1SXXXCBR9SHHY",
  "SurName": "Wrongname"
}
```

Response Payload (Evidence)
```json
{
  "fareType": "Published",
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": "2026-11-21T21:59:00+02:00",
  "bookingStatus": "OnHold",
  "pcc": ***masked***,
  "supplier": "SabreNdc",
  "pnr": "OIDLKX",
  "gdsPNR": "OIDLKX",
  "bookingToken": "1SXXXCBR9SHHY",
  "voidCapability": "None",
  "creationDate": "2026-11-16T00:00:00",
  "tickets": {},
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "…": "10 more keys"
}
```

---

<!-- BUG-03 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67490 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67490 · evidence: evidence/BUG-03/ (11 files) · cases: SAB-MST-HR-016 -->

Bug Report
Title: [SabreNDC][V2][Hold] – Replaying Hold with an already-used offer creates a second held SabreNDC order

Description
After Hold created order OIDLKX, sending the identical Hold request again (same fareConfirmResponseId and SelectedOfferId) returned HTTP 200 and created a second order PUJEKW for the same passengers and flights. Offers are not single-use; duplicate submissions create duplicate holds. (PUJEKW was cancelled immediately during the run.) 1 test case(s).

Linked master test cases (1): SAB-MST-HR-016 (TC-HOLD-009).
Severity: 2 - High · Priority: 1 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 6eaa3a8a-69ca-4b9f-8bec-9c5d6d04ba34) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: b7da2c7f-b1d7-42dd-ae08-a4e2e99c566e) with body: availabilityId + responseId 5155b7a2-296f-4635-acff-e9104041a0db from the Availability response, bookingClassIds for 1 journey(s) with RBD ?/? → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: a5fe6daf-8ce8-48cd-a54f-a478df9cb1cf) with body: ResponseId 7a947042-9944-46dc-8d93-e7834c92ca6b, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 80574cf8-cc90-41d0-9ce1-29fd40a0b482) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightBooking/Hold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: f0c124a1-c193-4779-ba0a-1d0b4a884d9d) with body: fareConfirmResponseId + SeatMap offerId, passengersSelectedSeats {} → HTTP 200.
6. Observe: replay Hold with the used offer → HTTP 200 (9070 ms). ISSUES: replay Hold with the used offer: accepted with HTTP 200 although the input is invalid

Actual Result
replay Hold with the used offer → HTTP 200 (9070 ms). ISSUES: replay Hold with the used offer: accepted with HTTP 200 although the input is invalid

Expected Result
A second Hold with a consumed offer is rejected (409/422 'Offer already used') or returns the existing order (idempotent).

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- Hold (api/v2/FlightBooking/Hold)

Correlation ID / Trace ID
- HOLD_009: CorrelationId f0c124a1-c193-4779-ba0a-1d0b4a884d9d (echoed in correlationid header) · HTTP 200 · 2026-11-16T15:12:22.630Z

Request Payload (Evidence)
```json
{
  "fareConfirmResponseId": "7a947042-9944-46dc-8d93-e7834c92ca6b",
  "SelectedOfferId": "f01121ec-aece-451d-bc59-9f84329ab432&lMCDpFBheDGaAZOnbW9oYW1lZKCkS2hhbNb/IhY4gAEBoTCak6dtb2hhbWVkoKRLaGFsokVH1…(1017 chars)",
  "supplier": "SabreNDC",
  "credentialsSelector": "EGY"
}
```

Response Payload (Evidence)
```json
{
  "supplier": "SabreNdc",
  "pnr": "PUJEKW",
  "gdsPNR": "PUJEKW",
  "bookingToken": "1SXXXCBE2834K",
  "voidCapability": "None",
  "holdExpirationDate": "2026-11-21T21:59:00+02:00",
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "journeys": {
    "34931FB8-1007-4372-9E56-357178533DF3": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "SEG4",
        "SEG5"
      ]
    }
  },
  "flightSegments": {
    "SEG4": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T02:15:00",
      "arrivalDateTime": "2026-12-16T06:20:00",
      "departureTerminal": "2",
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1310",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "SEG5": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T07:25:00",
      "arrivalDateTime": "2026-12-16T10:05:00",
      "departureTerminal": null,
      "arrivalTerminal": "1",
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1190",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1190",
      "equipment": "788"
    }
  },
  "priceClasses": {
    "F85A4E77-F231-4E00-8885-B7B98B6B58F5": {
      "priceClassName": "ECONOMY CLASSIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": []
    }
  },
  "baggageDetails": {
    "0": {
      "carryOnBaggage": "",
      "checkInBaggage": "Pieces: 1; Applicable party: Traveler"
    },
    "1": {
      "carryOnBaggage": "",
      "checkInBaggage": "Pieces: 2; Applicable party: Traveler"
    }
  },
  "passengersList": {
    "Passenger1": {
      "title": "MR",
      "name": {
        "first": "mohamed",
        "middle": "",
        "last": "Khal"
      },
      "birthDate": "1988-02-15T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "ADT",
      "contactRefId": "3F87D0F4-E271-4FBC-A941-69E78F9568A9",
      "travelDocument": {
        "name": {
          "first": "mohamed",
          "middle": "",
          "last": "Khal"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00",
        "issuanceDate": "2023-10-01T00:00:00",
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
      "age": null
    },
    "Passenger2": {
      "title": "MRS",
      "name": {
        "first": "Ahmed",
        "middle": "",
        "last": "Hassan"
      },
      "birthDate": "1988-03-15T00:00:00",
      "gender": "Female",
      "passengerTypeCode": "ADT",
      "contactRefId": "3F87D0F4-E271-4FBC-A941-69E78F9568A9",
      "travelDocument": {
        "name": {
          "first": "Ahmed",
          "middle": "",
          "last": "Hassan"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00",
        "issuanceDate": "2023-10-01T00:00:00",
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
      "age": null
    },
    "Passenger3": {
      "title": "MR",
      "name": {
        "first": "Youssef",
        "middle": "",
        "last": "Nabil"
      },
      "birthDate": "2026-01-10T00:00:00",
      "gender": "Male",
      "passengerTypeCode": "INF",
      "contactRefId": "3F87D0F4-E271-4FBC-A941-69E78F9568A9",
      "travelDocument": {
        "name": {
          "first": "Youssef",
          "middle": "",
          "last": "Nabil"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00",
        "issuanceDate": "2023-10-01T00:00:00",
        "documentNumber": "A12345613",
        "documentType": "Passport",
        "gender": "Male",
        "birthCountry": "EG",
        "birthDate": "2026-01-10T00:00:00",
        "issuanceCountryCode": "EG"
      },
      "parentPaxRefId": "Passenger1",
      "nationality": "EG",
      "residentCountry": "EG",
      "age": null
    }
  },
  "contacts": {
    "3F87D0F4-E271-4FBC-A941-69E78F9568A9": {
      "email": "qa.galileo@example.com",
      "phone": {
        "type": "Home",
        "countryDialingCode": "20",
        "phoneNumber": "0121574236"
      },
      "address": null
    }
  },
  "…": "4 more keys"
}
```

---

<!-- BUG-04 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67491 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67491 · evidence: evidence/BUG-04/ (21 files) · cases: SAB-MST-SR-003, SAB-MST-SR-004, SAB-MST-SR-005, SAB-MST-SR-006, SAB-MST-SR-008, SAB-MST-SR-009, SAB-MST-CS-002, SAB-MST-CS-003, SAB-MST-CS-004, SAB-MST-CS-005, SAB-MST-CS-006, SAB-MST-CS-007, SAB-MST-CS-008 -->

Bug Report
Title: [SabreNDC][V2][SelectAvailability] – Availability returns itineraries that SelectAvailability cannot price (409 'NO FARE FOUND' / 'Airlines not authorized')

Description
Journeys returned by Availability – notably QR-marketed codeshares operated by BA/IB/AA on LHR-JFK, DXB-LHR combinations and multi-city DXB-JED – fail at SelectAvailability with HTTP 409 NDC-INT-UNC-Z9999 'Supplier QR: NO FARE FOUND FOR REQUESTED ITINERARY' plus AIRLINE_DISABLED 'Airlines not authorized: JL, FI, LO, DL, …'. Availability does not filter inventory the EGY Sabre credentials cannot sell. Impact: customers can pick flights that can never be priced; codeshare and seat checks are blocked. 13 test case(s).

Linked master test cases (13): SAB-MST-SR-003 (GAL-AV-SR-02), SAB-MST-SR-004 (GAL-AV-SR-03), SAB-MST-SR-005 (GAL-AV-SR-04), SAB-MST-SR-006 (GAL-AV-SR-05), SAB-MST-SR-008 (GAL-AV-SR-07), SAB-MST-SR-009 (GAL-AV-SR-08), SAB-MST-CS-002 (GAL-AV-CS-02), SAB-MST-CS-003 (GAL-AV-CS-03), SAB-MST-CS-004 (GAL-AV-CS-04), SAB-MST-CS-005 (GAL-AV-CS-05), SAB-MST-CS-006 (GAL-AV-CS-06), SAB-MST-CS-007 (GAL-AV-CS-07), SAB-MST-CS-008 (GAL-AV-CS-08).
Severity: 2 - High · Priority: 1 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 7c520b78-20d8-4d56-a67b-0124c70cb13d) with body: LHR-JFK 2026-12-14, passengers 1 ADT, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 587b67cf-60d5-4d46-8a39-46d7c80b8fca) with body: availabilityId + responseId 3e33823e-2a16-45be-9c9b-5c4f7bbf2bea from the Availability response, bookingClassIds for 1 journey(s) with RBD ?/? → HTTP 409.
3. Observe: Chain stopped: SelectAvailability 409 NDC-INT-UNC-Z9999 [{"Name":"710","Value":"Supplier QR: NO FARE FOUND FOR REQUESTED ITINERARY"},{"Name":"AIRL

Actual Result
Chain stopped: SelectAvailability 409 NDC-INT-UNC-Z9999 [{"Name":"710","Value":"Supplier QR: NO FARE FOUND FOR REQUESTED ITINERARY"},{"Name":"AIRL

Expected Result
Availability only returns offers that can be priced with the active credentials (or flags them); SelectAvailability errors are classified (e.g. 422 NDC-INT-FARE-NOT-FOUND).

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- SelectAvailability (api/V2/FlightSearch/SelectAvailability)

Correlation ID / Trace ID
- AV_OW_LHR-JFK: CorrelationId 7c520b78-20d8-4d56-a67b-0124c70cb13d (echoed in correlationid header) · responseId 3e33823e-2a16-45be-9c9b-5c4f7bbf2bea · availabilityId 3fcc70f5-3f5b-4d86-aa02-8d7afe69d996&yApqY9I… · HTTP 200 · 2026-11-16T15:02:30.277Z
- SR2_SEL: CorrelationId 587b67cf-60d5-4d46-8a39-46d7c80b8fca (echoed in correlationid header) · TransactionId 587b67cf-60d5-4d46-8a39-46d7c80b8fca · HTTP 409 · 2026-11-16T15:05:54.484Z
- SR3_SEL: CorrelationId 84c608d0-b5c8-4a5a-aad8-5cdbd8bda93b (echoed in correlationid header) · TransactionId 84c608d0-b5c8-4a5a-aad8-5cdbd8bda93b · HTTP 409 · 2026-11-16T15:05:54.477Z
- SR4_SEL: CorrelationId cf912504-e566-40e0-96f2-4fbd3b7d9e5d (echoed in correlationid header) · TransactionId cf912504-e566-40e0-96f2-4fbd3b7d9e5d · HTTP 409 · 2026-11-16T15:05:56.442Z
- SR5_SEL: CorrelationId 034771a8-1549-4958-ac6a-18974e11fdbc (echoed in correlationid header) · TransactionId 034771a8-1549-4958-ac6a-18974e11fdbc · HTTP 409 · 2026-11-16T15:05:56.502Z
- SR7_SEL: CorrelationId b74055ac-a5b7-443a-bd1c-322f82189fe0 (echoed in correlationid header) · TransactionId b74055ac-a5b7-443a-bd1c-322f82189fe0 · HTTP 409 · 2026-11-16T15:05:58.826Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
  "credentialsSelector": "EGY",
  "availabilityId": "3fcc70f5-3f5b-4d86-aa02-8d7afe69d996&yApqY9IAAEtX8Emf2SQzZmNjNzBmNS0zZjViLTRkODYtYWEwMi04ZDdhZmU2OWQ5OTbAAcPAk…(3597 chars)",
  "responseId": "3e33823e-2a16-45be-9c9b-5c4f7bbf2bea",
  "bookingClassIds": {
    "P1-J2": {
      "P1-S4": [
        "P1-B62&x7tj0gAAAMLyKJzZJDNmY2M3MGY1LTNmNWItNGQ4Ni1hYTAyLThkN2FmZTY5ZDk5NsDAAQAAkZEAgaVQMS1KMpYHAKAAo0xIUqNKRku…(263 chars)"
      ],
      "P1-S5": [
        "P1-B81&x7tj0gAAAMLyKJzZJDNmY2M3MGY1LTNmNWItNGQ4Ni1hYTAyLThkN2FmZTY5ZDk5NsDAAQAAkZEAgaVQMS1KMpYHAKAAo0xIUqNKRku…(263 chars)"
      ]
    }
  }
}
```

Response Payload (Evidence)
```json
{
  "Status": 409,
  "TransactionId": "587b67cf-60d5-4d46-8a39-46d7c80b8fca",
  "ErrorCode": "NDC-INT-UNC-Z9999",
  "ErrorMessage": "NDC-INT-UNC-Z9999",
  "Context": [
    {
      "Name": "710",
      "Value": "Supplier QR: NO FARE FOUND FOR REQUESTED ITINERARY"
    },
    {
      "Name": "AIRLINE_DISABLED",
      "Value": "Airlines not authorized: JL, FI, LO, DL, JU, LX, BR, FZ, QF, SK, IB, KE, MH, SN, WS, SQ, KL, AC, WY, SV, OS, 4…(203 chars)"
    },
    {
      "Name": "NDCP.GEN",
      "Value": "NDC SOURCE IN USE"
    },
    {
      "Name": "ERR",
      "Value": "Error during Processing"
    }
  ]
}
```

---

<!-- BUG-05 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67492 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67492 · evidence: evidence/BUG-05/ (5 files) · cases: SAB-MST-SEC-005, SAB-MST-SEC-007 -->

Bug Report
Title: [SabreNDC][V2][Availability] – isDebug=true returns full raw Sabre SOAP (CPAId/PCC, ConversationId) to any API client

Description
isDebug is a client-controlled request flag: any consumer with an API key can set "isDebug": true and receive supplierRequest/supplierResponse – the complete Sabre SOAP envelopes (~60 KB per search) including the CPAId/PCC, ConversationId and message ids – and the same raw payloads in error bodies (OriginalSupplierRequest/Response). The wsse:BinarySecurityToken is masked (***), so no credential leak was found, but supplier configuration and internal traffic are exposed and responses are inflated. (Related to resolved #66132, which covered isDebug=false.) 2 test case(s).

Linked master test cases (2): SAB-MST-SEC-005 (TC-AVAIL-SEC-05), SAB-MST-SEC-007 (TC-AVAIL-SEC-07).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: e4ed69a3-d6d4-4d0c-bbd3-9847c2088a8d) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Observe: isDebug=true → HTTP 200 with supplierRequest/supplierResponse = complete raw Sabre SOAP (UsernameToken username, Organization/PCC EZ4K, ConversationId). Password and BinarySecurityToken are masked (***). The case expects no raw supplier messages to be exposed.

Actual Result
isDebug=true → HTTP 200 with supplierRequest/supplierResponse = complete raw Sabre SOAP (UsernameToken username, Organization/PCC EZ4K, ConversationId). Password and BinarySecurityToken are masked (***). The case expects no raw supplier messages to be exposed.

Expected Result
Debug payloads only for authorised/internal clients (e.g. a dedicated header or client allow-list), never by a plain request flag; client-facing errors contain only classified errorCode/errorMessage/TransactionId.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_SEC_05_1: CorrelationId e4ed69a3-d6d4-4d0c-bbd3-9847c2088a8d (echoed in correlationid header) · responseId be7ab8f2-3a92-4b99-8a07-9d76430763f6 · availabilityId e9476228-3f20-42dd-bb58-aab24ba180b4&yAfiY9I… · HTTP 200 · 2026-11-16T15:09:29.450Z
- AV_EDGE_03_1: CorrelationId e35e28f3-d927-438c-9006-0ad9eb2cc249 (echoed in correlationid header) · HTTP 400 · 2026-11-16T15:09:32.528Z
- AV_EDGE_03_2: CorrelationId 1b41d7f6-4a3b-43a0-b684-9e874bc483a7 (echoed in correlationid header) · HTTP 400 · 2026-11-16T15:09:32.708Z
- AV_EDGE_03_3: CorrelationId 4f9695fc-ba89-496d-9105-865576e127e7 (echoed in correlationid header) · HTTP 400 · 2026-11-16T15:09:32.863Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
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
  "availabilityId": "e9476228-3f20-42dd-bb58-aab24ba180b4&yAfiY9IAAEMC8E+f2SRlOTQ3NjIyOC0zZjIwLTQyZGQtYmI1OC1hYWIyNGJhMTgwYjTAAcPAk…(2733 chars)",
  "responseId": "be7ab8f2-3a92-4b99-8a07-9d76430763f6",
  "supplier": "SabreNdc",
  "pageNumber": 1,
  "journeys": {
    "P1-J0": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S0",
        "P1-S1"
      ]
    },
    "P1-J1": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S2",
        "P1-S3"
      ]
    },
    "P1-J2": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S4",
        "P1-S5"
      ]
    },
    "P1-J3": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S6",
        "P1-S7"
      ]
    },
    "P1-J4": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S8",
        "P1-S9"
      ]
    },
    "P1-J5": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S10",
        "P1-S11"
      ]
    }
  },
  "flightSegments": {
    "P1-S0": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T02:15:00",
      "arrivalDateTime": "2026-12-16T06:20:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "P1-S1": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T07:25:00",
      "arrivalDateTime": "2026-12-16T10:05:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1190",
      "equipment": "77W"
    },
    "P1-S2": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T13:05:00",
      "arrivalDateTime": "2026-12-16T17:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1304",
      "equipment": "77W"
    },
    "P1-S3": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T17:55:00",
      "arrivalDateTime": "2026-12-16T20:35:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1188",
      "equipment": "789"
    },
    "P1-S4": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T01:05:00",
      "arrivalDateTime": "2026-12-16T05:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1306",
      "equipment": "351"
    },
    "P1-S5": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T07:25:00",
      "arrivalDateTime": "2026-12-16T10:05:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1190",
      "equipment": "77W"
    },
    "P1-S6": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T02:15:00",
      "arrivalDateTime": "2026-12-16T06:20:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "P1-S7": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T12:30:00",
      "arrivalDateTime": "2026-12-16T15:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1192",
      "equipment": "77W"
    },
    "P1-S8": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T19:35:00",
      "arrivalDateTime": "2026-12-16T23:40:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1302",
      "equipment": "77W"
    },
    "P1-S9": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-17T01:00:00",
      "arrivalDateTime": "2026-12-17T03:40:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1184",
      "equipment": "788"
    },
    "P1-S10": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T02:15:00",
      "arrivalDateTime": "2026-12-16T06:20:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "P1-S11": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T12:50:00",
      "arrivalDateTime": "2026-12-16T15:30:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1248",
      "equipment": "788"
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
            "{…}",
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
        "…4 more"
      ]
    }
  ],
  "hasMoreResults": true,
  "supplierRequest": "<soap-env:Envelope xmlns:eb=\"http://www.ebxml.org/namespaces/messageHeader\" xmlns:wsse=\"http://schemas.xmlsoap…(3104 chars)",
  "supplierResponse": "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<soap-env:Envelope xmlns:soap-env=\"http://schemas.xmlsoap.org/soap/enve…(59428 chars)"
}
```

---

<!-- BUG-06 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67493 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67493 · evidence: evidence/BUG-06/ (23 files) · cases: SAB-MST-PS-001, SAB-MST-HR-019, SAB-MST-HR-022 -->

Bug Report
Title: [SabreNDC][V2][Retrieve] – Supplier errors returned as HTTP 409 with unclassified code NDC-INT-UNC-Z9999 (order not found / order canceled / no fare)

Description
Sabre business errors – 'Order not found: orderId=[ZZZZZ9]' (060004), 'Order canceled' (060177), 'NO FARE FOUND FOR REQUESTED ITINERARY' (710) – are returned as HTTP 409 with ErrorCode NDC-INT-UNC-Z9999 and ErrorMessage equal to the code; the meaning is only in Context. The same pattern is open for Galileo (#66468). 3 test case(s).

Linked master test cases (3): SAB-MST-PS-001 (TC-FLOW-V2-GALBOOK-08), SAB-MST-HR-019 (TC-RET-003), SAB-MST-HR-022 (TC-CAN-002).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightBooking/Retrieve (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 62b5bc6e-82b2-483c-b3cc-9aea0243ac65) with body: supplier SabreNDC, CredentialsSelector EGY, pnr ZZZZZ9, gdsPNR ZZZZZ9, bookingToken 1SXXXCBR9SHHY…, SurName Khal → HTTP 409.
2. Observe: SEAT_006: SeatMap with the FareConfirm offerId (AddPax skipped) → HTTP 409 OperationNotSupported 'SabreNdc does not exists' (257 ms). ISSUES: SeatMap with the FareConfirm offerId (AddPax skipped): HTTP 409 OperationNotSupported 'SabreNdc does not exists' (257 ms) instead of a specific 4xx validation error | ANC_BEFORE_PAX: GetAncillary with the FareConfirm offerId (AddPax skipped) → HTTP 409 OperationNotSupported 'SabreNdc does not exists' (207 ms). ISSUES: GetAncillary with the FareConfirm offerId (AddPax skipped): HTTP 409 OperationNotSupported 'SabreNdc does not exists' (207 ms) instead of 

Actual Result
SEAT_006: SeatMap with the FareConfirm offerId (AddPax skipped) → HTTP 409 OperationNotSupported 'SabreNdc does not exists' (257 ms). ISSUES: SeatMap with the FareConfirm offerId (AddPax skipped): HTTP 409 OperationNotSupported 'SabreNdc does not exists' (257 ms) instead of a specific 4xx validation error | ANC_BEFORE_PAX: GetAncillary with the FareConfirm offerId (AddPax skipped) → HTTP 409 OperationNotSupported 'SabreNdc does not exists' (207 ms). ISSUES: GetAncillary with the FareConfirm offerId (AddPax skipped): HTTP 409 OperationNotSupported 'SabreNdc does not exists' (207 ms) instead of a specific 4xx validation error

Expected Result
Specific status per cause (404 not found, 409/410 already cancelled with a classified code, 422 no fare) and a human-readable errorMessage.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- Retrieve (api/v2/FlightBooking/Retrieve)

Correlation ID / Trace ID
- SEAT_006_1: CorrelationId 9b03bb3a-eb45-4a3e-bf85-2a9dab36fe1f (echoed in correlationid header) · TransactionId 9b03bb3a-eb45-4a3e-bf85-2a9dab36fe1f · HTTP 409 · 2026-11-16T15:11:05.834Z
- ANC_BEFORE_PAX_1: CorrelationId a9a7693c-d8fd-4114-9f95-2185301d8e0c (echoed in correlationid header) · TransactionId a9a7693c-d8fd-4114-9f95-2185301d8e0c · HTTP 409 · 2026-11-16T15:11:06.043Z
- RET_003: CorrelationId 62b5bc6e-82b2-483c-b3cc-9aea0243ac65 (echoed in correlationid header) · TransactionId 62b5bc6e-82b2-483c-b3cc-9aea0243ac65 · HTTP 409 · 2026-11-16T15:12:12.828Z
- CAN_002: CorrelationId bd728d66-d9f8-45f6-9f20-56a2d43dcc56 (echoed in correlationid header) · TransactionId bd728d66-d9f8-45f6-9f20-56a2d43dcc56 · HTTP 409 · 2026-11-16T15:12:38.477Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
  "CredentialsSelector": "EGY",
  "pnr": "ZZZZZ9",
  "gdsPNR": "ZZZZZ9",
  "bookingToken": "1SXXXCBR9SHHY",
  "SurName": "Khal"
}
```

Response Payload (Evidence)
```json
{
  "Status": 409,
  "TransactionId": "62b5bc6e-82b2-483c-b3cc-9aea0243ac65",
  "ErrorCode": "NDC-INT-UNC-Z9999",
  "ErrorMessage": "NDC-INT-UNC-Z9999",
  "Context": [
    {
      "Name": "060004",
      "Value": "Order not found: orderId=[ZZZZZ9]"
    }
  ]
}
```

---

<!-- BUG-07 · Severity 4 - Low · Priority 3 · Azure DevOps Bug #67494 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67494 · evidence: evidence/BUG-07/ (3 files) · cases: SAB-MST-AV-033 -->

Bug Report
Title: [SabreNDC][V2][Availability] – Lower-case airport codes are accepted but echoed un-normalised in originDestinations

Description
origin='cai', destination='jed' is accepted and searched, but originDestinations[0].origin/destination echo 'cai'/'jed' while journeys and segments use 'CAI'/'JED'. Clients that match the OD by code fail to correlate. 1 test case(s).

Linked master test cases (1): SAB-MST-AV-033 (TC-AVAIL-NEG-15).
Severity: 4 - Low · Priority: 3 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 7d422509-a468-4c5a-b76c-879fd80f80ae) with body: cai-jed 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Observe: HTTP 200 [cai-jed:6] (4169 ms); originDestinations[0] echoed as 'cai-jed' while journeys/segments use upper case.

Actual Result
HTTP 200 [cai-jed:6] (4169 ms); originDestinations[0] echoed as 'cai-jed' while journeys/segments use upper case.

Expected Result
Codes normalised to upper case everywhere in the response (or the request rejected with 400).

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_NEG_15_1: CorrelationId 7d422509-a468-4c5a-b76c-879fd80f80ae (echoed in correlationid header) · responseId 788339e5-189a-4d59-96aa-9adb53adf9bc · availabilityId 98bb11a1-ca11-452d-9c32-173187659dc5&yAfiY9I… · HTTP 200 · 2026-11-16T15:09:26.135Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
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
  "availabilityId": "98bb11a1-ca11-452d-9c32-173187659dc5&yAfiY9IAAEMC8E+f2SQ5OGJiMTFhMS1jYTExLTQ1MmQtOWMzMi0xNzMxODc2NTlkYzXAAcPAk…(2733 chars)",
  "responseId": "788339e5-189a-4d59-96aa-9adb53adf9bc",
  "supplier": "SabreNdc",
  "pageNumber": 1,
  "journeys": {
    "P1-J0": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S0",
        "P1-S1"
      ]
    },
    "P1-J1": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S2",
        "P1-S3"
      ]
    },
    "P1-J2": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S4",
        "P1-S5"
      ]
    },
    "P1-J3": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S6",
        "P1-S7"
      ]
    },
    "P1-J4": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S8",
        "P1-S9"
      ]
    },
    "P1-J5": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S10",
        "P1-S11"
      ]
    }
  },
  "flightSegments": {
    "P1-S0": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T02:15:00",
      "arrivalDateTime": "2026-12-16T06:20:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "P1-S1": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T07:25:00",
      "arrivalDateTime": "2026-12-16T10:05:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1190",
      "equipment": "77W"
    },
    "P1-S2": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T13:05:00",
      "arrivalDateTime": "2026-12-16T17:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1304",
      "equipment": "77W"
    },
    "P1-S3": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T17:55:00",
      "arrivalDateTime": "2026-12-16T20:35:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1188",
      "equipment": "789"
    },
    "P1-S4": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T01:05:00",
      "arrivalDateTime": "2026-12-16T05:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1306",
      "equipment": "351"
    },
    "P1-S5": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T07:25:00",
      "arrivalDateTime": "2026-12-16T10:05:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1190",
      "equipment": "77W"
    },
    "P1-S6": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T02:15:00",
      "arrivalDateTime": "2026-12-16T06:20:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "P1-S7": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T12:30:00",
      "arrivalDateTime": "2026-12-16T15:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1192",
      "equipment": "77W"
    },
    "P1-S8": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T19:35:00",
      "arrivalDateTime": "2026-12-16T23:40:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1302",
      "equipment": "77W"
    },
    "P1-S9": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-17T01:00:00",
      "arrivalDateTime": "2026-12-17T03:40:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1184",
      "equipment": "788"
    },
    "P1-S10": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T02:15:00",
      "arrivalDateTime": "2026-12-16T06:20:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "P1-S11": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T12:50:00",
      "arrivalDateTime": "2026-12-16T15:30:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1248",
      "equipment": "788"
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
            "{…}",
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
        "…4 more"
      ]
    }
  ],
  "hasMoreResults": true,
  "supplierRequest": "<soap-env:Envelope xmlns:eb=\"http://www.ebxml.org/namespaces/messageHeader\" xmlns:wsse=\"http://schemas.xmlsoap…(3104 chars)",
  "supplierResponse": "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<soap-env:Envelope xmlns:soap-env=\"http://schemas.xmlsoap.org/soap/enve…(59428 chars)"
}
```

---

<!-- BUG-08 · Severity 4 - Low · Priority 3 · Azure DevOps Bug #67495 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67495 · evidence: evidence/BUG-08/ (9 files) · cases: SAB-MST-SEC-007 -->

Bug Report
Title: [SabreNDC][V2][Availability] – Validation errors expose internal .NET type names

Description
JSON-binding errors return messages such as 'The JSON value could not be converted to NDC.Integrations.Application.Dtos.Api.PassengerTypeCodes. Path: $.passengers[1].passengerTypeCode', revealing internal namespaces. 1 test case(s).

Linked master test cases (1): SAB-MST-SEC-007 (TC-AVAIL-SEC-07).
Severity: 4 - Low · Priority: 3 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: e35e28f3-d927-438c-9006-0ad9eb2cc249) with body: CAI-JED 2026-02-30, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 400.
2. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 1b41d7f6-4a3b-43a0-b684-9e874bc483a7) with body: CAI-JED 2026-13-01, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 400.
3. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 4f9695fc-ba89-496d-9105-865576e127e7) with body: CAI-JED 2026-00-10, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 400.
4. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ec92703b-50b4-48b7-9d7a-786688b46a9b) with body: CAI-JED 0000-00-00, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 400.
5. Observe: 51 of 218 error responses in this run expose internals: System. ×25, NDC.Integrations. ×28 (e.g. AV_EDGE_03_1 400, AV_EDGE_03_2 400, AV_EDGE_03_3 400, AV_EDGE_03_4 400). Raw Galileo SOAP request/response include TargetBranch / ProviderCode values.

Actual Result
51 of 218 error responses in this run expose internals: System. ×25, NDC.Integrations. ×28 (e.g. AV_EDGE_03_1 400, AV_EDGE_03_2 400, AV_EDGE_03_3 400, AV_EDGE_03_4 400). Raw Galileo SOAP request/response include TargetBranch / ProviderCode values.

Expected Result
Generic validation message naming the field and allowed values (e.g. 'passengerTypeCode must be one of ADT, CHD, INF').

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_EDGE_03_1: CorrelationId e35e28f3-d927-438c-9006-0ad9eb2cc249 (echoed in correlationid header) · HTTP 400 · 2026-11-16T15:09:32.528Z
- AV_EDGE_03_2: CorrelationId 1b41d7f6-4a3b-43a0-b684-9e874bc483a7 (echoed in correlationid header) · HTTP 400 · 2026-11-16T15:09:32.708Z
- AV_EDGE_03_3: CorrelationId 4f9695fc-ba89-496d-9105-865576e127e7 (echoed in correlationid header) · HTTP 400 · 2026-11-16T15:09:32.863Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
  "credentialsSelector": "EGY",
  "searchCriteria": [
    {
      "origin": "CAI",
      "destination": "JED",
      "date": "2026-02-30"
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
  "status": 400,
  "transactionId": "e35e28f3-d927-438c-9006-0ad9eb2cc249",
  "errorCode": "1001",
  "errorMessage": "Validation errors occurred. Please check your request.",
  "context": [
    {
      "name": "availabilityRequestDto",
      "value": "The availabilityRequestDto field is required."
    },
    {
      "name": "$.searchCriteria[0].date",
      "value": "The JSON value could not be converted to System.DateTime. Path: $.searchCriteria[0].date | LineNumber: 0 | BytePositionInLine: 124."
    }
  ],
  "originalSupplierRequest": null,
  "originalSupplierResponse": null
}
```

---

<!-- BUG-09 · Severity 4 - Low · Priority 3 · Azure DevOps Bug #67496 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67496 · evidence: evidence/BUG-09/ (3 files) · cases: SAB-MST-AV-028 -->

Bug Report
Title: [SabreNDC][V2][Availability] – Availability accepts passenger count sent as a string

Description
passengers[].count = "2" (string) is accepted and searched (HTTP 200) although the contract defines an integer. Lenient number handling hides client bugs. 1 test case(s).

Linked master test cases (1): SAB-MST-AV-028 (TC-AVAIL-NEG-10).
Severity: 4 - Low · Priority: 3 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 5d571ffa-fcbf-4d62-aaa8-9445d03fd076) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Observe: count '2' (string) → HTTP 200 [CAI-JED:6] (4072 ms). ISSUES: count '2' (string): accepted with HTTP 200 although the input is invalid

Actual Result
count '2' (string) → HTTP 200 [CAI-JED:6] (4072 ms). ISSUES: count '2' (string): accepted with HTTP 200 although the input is invalid

Expected Result
HTTP 400 'count must be an integer'.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_NEG_10_1: CorrelationId 5d571ffa-fcbf-4d62-aaa8-9445d03fd076 (echoed in correlationid header) · responseId 6aac61d1-9cda-4136-9607-dc08966ba0b3 · availabilityId faeb1208-24ae-41ec-b764-320e261d06d2&yAfiY9I… · HTTP 200 · 2026-11-16T15:09:24.814Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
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
  "availabilityId": "faeb1208-24ae-41ec-b764-320e261d06d2&yAfiY9IAAEMC8E+f2SRmYWViMTIwOC0yNGFlLTQxZWMtYjc2NC0zMjBlMjYxZDA2ZDLAAcPAk…(2733 chars)",
  "responseId": "6aac61d1-9cda-4136-9607-dc08966ba0b3",
  "supplier": "SabreNdc",
  "pageNumber": 1,
  "journeys": {
    "P1-J0": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S0",
        "P1-S1"
      ]
    },
    "P1-J1": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S2",
        "P1-S3"
      ]
    },
    "P1-J2": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S4",
        "P1-S5"
      ]
    },
    "P1-J3": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S6",
        "P1-S7"
      ]
    },
    "P1-J4": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S8",
        "P1-S9"
      ]
    },
    "P1-J5": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S10",
        "P1-S11"
      ]
    }
  },
  "flightSegments": {
    "P1-S0": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T02:15:00",
      "arrivalDateTime": "2026-12-16T06:20:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "P1-S1": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T07:25:00",
      "arrivalDateTime": "2026-12-16T10:05:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1190",
      "equipment": "77W"
    },
    "P1-S2": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T13:05:00",
      "arrivalDateTime": "2026-12-16T17:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1304",
      "equipment": "77W"
    },
    "P1-S3": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T17:55:00",
      "arrivalDateTime": "2026-12-16T20:35:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1188",
      "equipment": "789"
    },
    "P1-S4": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T01:05:00",
      "arrivalDateTime": "2026-12-16T05:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1306",
      "equipment": "351"
    },
    "P1-S5": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T07:25:00",
      "arrivalDateTime": "2026-12-16T10:05:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1190",
      "equipment": "77W"
    },
    "P1-S6": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T02:15:00",
      "arrivalDateTime": "2026-12-16T06:20:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "P1-S7": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T12:30:00",
      "arrivalDateTime": "2026-12-16T15:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1192",
      "equipment": "77W"
    },
    "P1-S8": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T19:35:00",
      "arrivalDateTime": "2026-12-16T23:40:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1302",
      "equipment": "77W"
    },
    "P1-S9": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-17T01:00:00",
      "arrivalDateTime": "2026-12-17T03:40:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1184",
      "equipment": "788"
    },
    "P1-S10": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T02:15:00",
      "arrivalDateTime": "2026-12-16T06:20:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "P1-S11": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T12:50:00",
      "arrivalDateTime": "2026-12-16T15:30:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1248",
      "equipment": "788"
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
            "{…}",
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
        "…4 more"
      ]
    }
  ],
  "hasMoreResults": true,
  "supplierRequest": "<soap-env:Envelope xmlns:eb=\"http://www.ebxml.org/namespaces/messageHeader\" xmlns:wsse=\"http://schemas.xmlsoap…(3104 chars)",
  "supplierResponse": "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<soap-env:Envelope xmlns:soap-env=\"http://schemas.xmlsoap.org/soap/enve…(59428 chars)"
}
```

---

<!-- BUG-10 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67497 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67497 · evidence: evidence/BUG-10/ (21 files) · cases: SAB-MST-PS-022, SAB-MST-HR-004 -->

Bug Report
Title: [SabreNDC][V2][GetAncillary] – GetAncillary returns 409 OperationNotSupported 'SabreNdc does not exists'

Description
GetAncillary for a SabreNDC offer (after AddPassengerDetails, and also before it) returns HTTP 409 with Context OperationNotSupported 'SabreNdc does not exists' – the supplier is not registered in the ancillary handler. Baggage/ancillary selection is impossible and Hold-with-baggage cannot be tested. 2 test case(s).

Linked master test cases (2): SAB-MST-PS-022 (TC-ANC-001), SAB-MST-HR-004 (TC-FLOW-V2-GALBOOK-11).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 6eaa3a8a-69ca-4b9f-8bec-9c5d6d04ba34) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: b7da2c7f-b1d7-42dd-ae08-a4e2e99c566e) with body: availabilityId + responseId 5155b7a2-296f-4635-acff-e9104041a0db from the Availability response, bookingClassIds for 1 journey(s) with RBD ?/? → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: a5fe6daf-8ce8-48cd-a54f-a478df9cb1cf) with body: ResponseId 7a947042-9944-46dc-8d93-e7834c92ca6b, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 80574cf8-cc90-41d0-9ce1-29fd40a0b482) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/Ancillary/GetAncillary (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: a6837031-e751-41a9-96d3-31f4fa07f8a3) with body: supplier, credentialsSelector, ResponseId, SelectedOfferId → HTTP 409.
6. Observe: GetAncillary after AddPassengerDetails → HTTP 409 OperationNotSupported 'SabreNdc does not exists' (HF_ANC).

Actual Result
GetAncillary after AddPassengerDetails → HTTP 409 OperationNotSupported 'SabreNdc does not exists' (HF_ANC).

Expected Result
HTTP 200 with SabreNDC ancillaries, or a documented 4xx 'not supported for supplier' plus capability flags in FareConfirm.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- GetAncillary (api/v2/Ancillary/GetAncillary)

Correlation ID / Trace ID
- HF_PAX: CorrelationId 80574cf8-cc90-41d0-9ce1-29fd40a0b482 (echoed in correlationid header) · responseId 3daa3bd5-1248-46c3-9980-36534a1f70f1 · HTTP 200 · 2026-11-16T15:11:38.670Z
- HF_ANC: CorrelationId a6837031-e751-41a9-96d3-31f4fa07f8a3 (echoed in correlationid header) · TransactionId a6837031-e751-41a9-96d3-31f4fa07f8a3 · HTTP 409 · 2026-11-16T15:11:38.844Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
  "credentialsSelector": "EGY",
  "ResponseId": "7a947042-9944-46dc-8d93-e7834c92ca6b",
  "SelectedOfferId": "f01121ec-aece-451d-bc59-9f84329ab432&lMCDpFBheDGaAZOnbW9oYW1lZKCkS2hhbNb/IhY4gAEBoTCak6dtb2hhbWVkoKRLaGFsokVH1…(1017 chars)"
}
```

Response Payload (Evidence)
```json
{
  "Status": 409,
  "TransactionId": "a6837031-e751-41a9-96d3-31f4fa07f8a3",
  "ErrorCode": "OperationNotSupported",
  "ErrorMessage": "This action is not currently supported by the selected supplier.",
  "Context": [
    {
      "Name": "OperationNotSupported",
      "Value": "SabreNdc does not exists"
    }
  ]
}
```

---

<!-- BUG-11 · Severity 2 - High · Priority 2 · Azure DevOps Bug #67498 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67498 · evidence: evidence/BUG-11/ (5 files) · cases: SAB-MST-AV-055 -->

Bug Report
Title: [SabreNDC][V2][Availability] – Availability returns HTTP 500 ServerError for departure date 9999-12-31

Description
An Availability request (SabreNDC/EGY, CAI-JED, 2 ADT + 1 INF, "isDebug": true) with searchCriteria[0].date = "9999-12-31T00:00:00Z" returns HTTP 500 ServerError – an unhandled exception (likely date arithmetic overflow when building the Sabre request window). 0001-01-01 is rejected correctly with 400 'Date is required.'. 1 test case(s).

Linked master test cases (1): SAB-MST-AV-055 (TC-AVAIL-EDGE-06).
Severity: 2 - High · Priority: 2 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 4b6f538b-b8bd-4718-b08a-96150b7b5d5d) with body: CAI-JED 0001-01-01, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 400.
2. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 7006da06-977e-4e9d-8f3c-0bf670d3f136) with body: CAI-JED 9999-12-31, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 500.
3. Observe: 9999-12-31 → HTTP 500 ServerError (1701 ms); 0001-01-01 → HTTP 400 NDC-INT-TEC-A0001 'Date is required.' (197 ms). ISSUES: 9999-12-31: HTTP 500 ServerError (1701 ms) server error/timeout

Actual Result
9999-12-31 → HTTP 500 ServerError (1701 ms); 0001-01-01 → HTTP 400 NDC-INT-TEC-A0001 'Date is required.' (197 ms). ISSUES: 9999-12-31: HTTP 500 ServerError (1701 ms) server error/timeout

Expected Result
HTTP 400 'Departure date is outside the bookable window' – never a 5xx.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_EDGE_06_1: CorrelationId 7006da06-977e-4e9d-8f3c-0bf670d3f136 (echoed in correlationid header) · TransactionId 7006da06-977e-4e9d-8f3c-0bf670d3f136 · HTTP 500 · 2026-11-16T15:09:35.745Z
- AV_EDGE_06_2: CorrelationId 4b6f538b-b8bd-4718-b08a-96150b7b5d5d (echoed in correlationid header) · TransactionId 4b6f538b-b8bd-4718-b08a-96150b7b5d5d · HTTP 400 · 2026-11-16T15:09:34.331Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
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
  "TransactionId": "7006da06-977e-4e9d-8f3c-0bf670d3f136",
  "ErrorCode": "ServerError",
  "ErrorMessage": "Unknown error occured. Please keep the transaction id as a reference.",
  "Context": []
}
```

---

<!-- BUG-12 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67499 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67499 · evidence: evidence/BUG-12/ (3 files) · cases: SAB-MST-DBG-002 -->

Bug Report
Title: [SabreNDC][V2][Availability] – isDebug=true exposes the Sabre login username (wsse:Username) and PCC in supplierRequest

Description
Availability responses requested with "isDebug": true contain supplierRequest with the Sabre UsernameToken: <wsse:Username>***masked***</wsse:Username> and <Organization>***masked***</Organization> in clear text (password and BinarySecurityToken are masked ***). Because isDebug is a plain client-side flag, any API consumer can harvest the Sabre username and PCC – half of the credential pair. 1 test case(s).

Linked master test cases (1): SAB-MST-DBG-002 (SB-DBG-02).
Severity: 2 - High · Priority: 1 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 5ff62925-cb9a-4e88-b3db-dd8623a58196) with body: CAI-JED 2026-12-10, passengers 1 ADT, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Observe: Debug payloads (supplierRequest) contain the Sabre wsse:UsernameToken with <wsse:Username>***masked***</wsse:Username> and <Organization>***masked***</Organization> in clear text; <wsse:Password> and wsse:BinarySecurityToken are masked (***). The username + PCC are half of the Sabre login and are returned to any client that sets isDebug=true.

Actual Result
Debug payloads (supplierRequest) contain the Sabre wsse:UsernameToken with <wsse:Username>***masked***</wsse:Username> and <Organization>***masked***</Organization> in clear text; <wsse:Password> and wsse:BinarySecurityToken are masked (***). The username + PCC are half of the Sabre login and are returned to any client that sets isDebug=true.

Expected Result
Usernames, PCC/organization and all wsse security elements are masked in debug payloads; debug output only for authorised internal clients.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_OW_CAI-JED: CorrelationId 5ff62925-cb9a-4e88-b3db-dd8623a58196 (echoed in correlationid header) · responseId c5e5b231-537c-4637-916c-f136c6243e6c · availabilityId bded929e-4bb9-4335-9ac6-c69c8c17fc68&yAfeY9I… · HTTP 200 · 2026-11-16T15:02:28.217Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
  "credentialsSelector": "EGY",
  "searchCriteria": [
    {
      "origin": "CAI",
      "destination": "JED",
      "date": "2026-12-10T00:00:00Z"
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
  "availabilityId": "bded929e-4bb9-4335-9ac6-c69c8c17fc68&yAfeY9IAAEL88Emf2SRiZGVkOTI5ZS00YmI5LTQzMzUtOWFjNi1jNjljOGMxN2ZjNjjAAcPAk…(2729 chars)",
  "responseId": "c5e5b231-537c-4637-916c-f136c6243e6c",
  "supplier": "SabreNdc",
  "pageNumber": 1,
  "journeys": {
    "P1-J0": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S0",
        "P1-S1"
      ]
    },
    "P1-J1": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S2",
        "P1-S3"
      ]
    },
    "P1-J2": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S4",
        "P1-S5"
      ]
    },
    "P1-J3": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S6",
        "P1-S7"
      ]
    },
    "P1-J4": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S8",
        "P1-S9"
      ]
    },
    "P1-J5": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S10",
        "P1-S11"
      ]
    }
  },
  "flightSegments": {
    "P1-S0": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-10T02:15:00",
      "arrivalDateTime": "2026-12-10T06:20:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "P1-S1": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-10T07:25:00",
      "arrivalDateTime": "2026-12-10T10:05:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1190",
      "equipment": "77W"
    },
    "P1-S2": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-10T02:15:00",
      "arrivalDateTime": "2026-12-10T06:20:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "P1-S3": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-10T08:20:00",
      "arrivalDateTime": "2026-12-10T11:00:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1192",
      "equipment": "788"
    },
    "P1-S4": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-10T13:05:00",
      "arrivalDateTime": "2026-12-10T17:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1304",
      "equipment": "77W"
    },
    "P1-S5": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-10T17:55:00",
      "arrivalDateTime": "2026-12-10T20:35:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1188",
      "equipment": "788"
    },
    "P1-S6": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-10T01:05:00",
      "arrivalDateTime": "2026-12-10T05:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1306",
      "equipment": "351"
    },
    "P1-S7": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-10T07:25:00",
      "arrivalDateTime": "2026-12-10T10:05:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1190",
      "equipment": "77W"
    },
    "P1-S8": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-10T01:05:00",
      "arrivalDateTime": "2026-12-10T05:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1306",
      "equipment": "351"
    },
    "P1-S9": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-10T08:20:00",
      "arrivalDateTime": "2026-12-10T11:00:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1192",
      "equipment": "788"
    },
    "P1-S10": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-10T19:35:00",
      "arrivalDateTime": "2026-12-10T23:40:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1302",
      "equipment": "789"
    },
    "P1-S11": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-11T01:00:00",
      "arrivalDateTime": "2026-12-11T03:40:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1184",
      "equipment": "788"
    }
  },
  "originDestinations": [
    {
      "origin": "CAI",
      "destination": "JED",
      "departureDate": "2026-12-10T00:00:00Z",
      "journeys": [
        {
          "journeyRefId": "P1-J0",
          "segments": [
            "{…}",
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
        "…4 more"
      ]
    }
  ],
  "hasMoreResults": true,
  "supplierRequest": "<soap-env:Envelope xmlns:eb=\"http://www.ebxml.org/namespaces/messageHeader\" xmlns:wsse=\"http://schemas.xmlsoap…(30894 chars)",
  "supplierResponse": "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<soap-env:Envelope xmlns:soap-env=\"http://schemas.xmlsoap.org/soap/enve…(76515 chars)"
}
```

---

<!-- BUG-13 · Severity 4 - Low · Priority 3 · Azure DevOps Bug #67500 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67500 · evidence: evidence/BUG-13/ (7 files) · cases: SAB-MST-MC-019, SAB-MST-MC-023, SAB-MST-AV-032 -->

Bug Report
Title: [SabreNDC][V2][Availability] – Empty or invalid-airport searches return 200 with pageNumber 0 and no originDestinations entry

Description
Searches with no inventory (HBE-LHR, HBE-ASW, origin-open-jaw CAI-LHR/LGW-HBE) and with an unknown airport code (ZZZ) return HTTP 200 with pageNumber 0, originDestinations [] and an availabilityId without the paging token. Unknown airports are not validated, and the empty shape differs from a normal first page. 3 test case(s).

Linked master test cases (3): SAB-MST-MC-019 (GAL-AV-MC-08), SAB-MST-MC-023 (GAL-AV-MC-12), SAB-MST-AV-032 (TC-AVAIL-NEG-14).
Severity: 4 - Low · Priority: 3 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 2feff18d-6a47-40a0-bf59-911690054bd3) with body: HBE-LHR 2026-12-17, passengers 1 ADT, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Observe: HTTP 200 (1094 ms); 0 journeys, 0 connecting, 0 codeshare segments – empty result returned with pageNumber 0 and originDestinations [] (no entry per searched leg).

Actual Result
HTTP 200 (1094 ms); 0 journeys, 0 connecting, 0 codeshare segments – empty result returned with pageNumber 0 and originDestinations [] (no entry per searched leg).

Expected Result
Unknown airport → HTTP 400; valid route without inventory → HTTP 200 with pageNumber 1 and one originDestinations entry per searchCriteria with empty journeys.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_OW_HBE-LHR: CorrelationId 2feff18d-6a47-40a0-bf59-911690054bd3 (echoed in correlationid header) · responseId 3f78563b-af74-47a6-9cef-787d8355c848 · availabilityId d7edfebc-f710-4877-a1e2-b74a3ec0fca8… · HTTP 200 · 2026-11-16T15:02:31.376Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
  "credentialsSelector": "EGY",
  "searchCriteria": [
    {
      "origin": "HBE",
      "destination": "LHR",
      "date": "2026-12-17T00:00:00Z"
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
  "availabilityId": "d7edfebc-f710-4877-a1e2-b74a3ec0fca8",
  "responseId": "3f78563b-af74-47a6-9cef-787d8355c848",
  "supplier": "SabreNdc",
  "pageNumber": 0,
  "journeys": {},
  "flightSegments": {},
  "originDestinations": [],
  "hasMoreResults": false
}
```

---

<!-- BUG-14 · Severity 1 - Critical · Priority 1 · Azure DevOps Bug #67501 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67501 · evidence: evidence/BUG-14/ (21 files) · cases: SAB-MST-PT-011, SAB-MST-PT-012 -->

Bug Report
Title: [SabreNDC][V2][FareConfirm] – FareConfirm prices a different booking class/cabin than selected (e.g. FIRST class F → ECONOMY class N/S)

Description
Offers selected in SelectAvailability with a specific bookingClassId (e.g. QR1310+QR1190 FIRST class F, or Y) are priced by FareConfirm in a different RBD and cabin – segmentDetails.rbd N/S and cabinCode ECONOMY. The selected class is not passed to (or not honoured by) the Sabre NDC OfferPrice/Shop request; the cheapest fare is returned instead. Impact: the customer sees and books a different cabin than the one chosen in Availability. 2 test case(s).

Linked master test cases (2): SAB-MST-PT-011 (GAL-AV-PT-05), SAB-MST-PT-012 (GAL-AV-PT-06).
Severity: 1 - Critical · Priority: 1 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 5ff62925-cb9a-4e88-b3db-dd8623a58196) with body: CAI-JED 2026-12-10, passengers 1 ADT, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 0f8b8326-53ba-4b31-80a6-ee96906b9bc7) with body: availabilityId + responseId c5e5b231-537c-4637-916c-f136c6243e6c from the Availability response, bookingClassIds for 1 journey(s) with RBD ?/? → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ff81a6b9-b44f-4c93-9169-2052104865d0) with body: ResponseId b61a18b9-c197-4661-98e1-c8e1e7fa4f56, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: fb2503a0-9b1c-41c7-9aa5-4728d6448ef0) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 1 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: ac660f9c-3b45-4d7d-b341-38a27f2e5b9f) with body: ResponseId b61a18b9-c197-4661-98e1-c8e1e7fa4f56 (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 409.
6. Observe: 40 segment(s) priced in a different RBD than selected: PR1 QR1310: FareConfirm rbd S != selected F; PR1 QR1006: FareConfirm rbd S != selected F; PR1 QR1023: FareConfirm rbd M != selected F; PR1 QR1301: FareConfirm rbd M != selected F; PR2 QR1310: FareConfirm rbd H != selected F; PR2 QR1006: FareConfirm rbd H != selected F

Actual Result
40 segment(s) priced in a different RBD than selected: PR1 QR1310: FareConfirm rbd S != selected F; PR1 QR1006: FareConfirm rbd S != selected F; PR1 QR1023: FareConfirm rbd M != selected F; PR1 QR1301: FareConfirm rbd M != selected F; PR2 QR1310: FareConfirm rbd H != selected F; PR2 QR1006: FareConfirm rbd H != selected F

Expected Result
FareConfirm prices exactly the booking class and cabin selected (rbd and cabinCode identical to Availability), or returns a classified error if that class is no longer available.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- FareConfirm (api/v2/FlightSearch/FareConfirm)

Correlation ID / Trace ID
- AV_OW_CAI-JED: CorrelationId 5ff62925-cb9a-4e88-b3db-dd8623a58196 (echoed in correlationid header) · responseId c5e5b231-537c-4637-916c-f136c6243e6c · availabilityId bded929e-4bb9-4335-9ac6-c69c8c17fc68&yAfeY9I… · HTTP 200 · 2026-11-16T15:02:28.217Z
- SR9_SEL: CorrelationId 0f8b8326-53ba-4b31-80a6-ee96906b9bc7 (echoed in correlationid header) · responseId b61a18b9-c197-4661-98e1-c8e1e7fa4f56 · HTTP 200 · 2026-11-16T15:06:01.160Z
- SR9_FC: CorrelationId ff81a6b9-b44f-4c93-9169-2052104865d0 (echoed in correlationid header) · responseId b61a18b9-c197-4661-98e1-c8e1e7fa4f56 · HTTP 200 · 2026-11-16T15:06:03.571Z
- SR9_SEAT: CorrelationId ac660f9c-3b45-4d7d-b341-38a27f2e5b9f (echoed in correlationid header) · TransactionId ac660f9c-3b45-4d7d-b341-38a27f2e5b9f · HTTP 409 · 2026-11-16T15:06:04.196Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
  "credentialsSelector": "EGY",
  "ResponseId": "b61a18b9-c197-4661-98e1-c8e1e7fa4f56",
  "selectedOfferId": "448da8b6-a7b1-4c62-b24a-4a7c28320a150&lMCRv2NlNWJiNGJmOTQ3OHE5NmZ3bXdqZWJuYnkwLTEzLTGVk8ABlpPAvGNlNWJiNGJmOTQ3…(2738 chars)"
}
```

Response Payload (Evidence)
```json
{
  "responseId": "b61a18b9-c197-4661-98e1-c8e1e7fa4f56",
  "supplier": "SabreNdc",
  "journeys": {
    "SEG4,SEG5": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "SEG4",
        "SEG5"
      ]
    }
  },
  "flightSegments": {
    "SEG4": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-10T02:15:00",
      "arrivalDateTime": "2026-12-10T06:20:00",
      "departureTerminal": "2",
      "arrivalTerminal": "",
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1310",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "SEG5": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-10T07:25:00",
      "arrivalDateTime": "2026-12-10T10:05:00",
      "departureTerminal": "",
      "arrivalTerminal": "1",
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1190",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1190",
      "equipment": "788"
    }
  },
  "priceClasses": {
    "CLASSIC": {
      "priceClassName": "ECONOMY CLASSIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "Earn Avios - 50% Avios accumulation",
        "Award and upgrade - Upgrade with Avios",
        "…7 more"
      ]
    }
  },
  "baggageDetails": {
    "0": {
      "carryOnBaggage": "",
      "checkInBaggage": "Pieces: 2"
    }
  },
  "selectedOffer": {
    "offerId": "ce5bb4bf9478mpzqlmwjeba0i3&lcC8Y2U1YmI0YmY5NDc4bXB6cWxtd2plYmEwaTMtMZG+Y2U1YmI0YmY5NDc4bXB6cWxtd2plYmEwaTMtMS0…(291 chars)",
    "offerJourneys": [
      "SEG4,SEG5"
    ],
    "passengerFareBreakdown": [
      {
        "paxTotalAmount": {
          "amount": 15908.8,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 10666.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 5242,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": "{…}"
          },
          {
            "code": "YR",
            "amount": "{…}"
          },
          "…15 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG4",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "0",
            "cabinCode": "ECONOMY",
            "rbd": "N"
          },
          {
            "segmentRefId": "SEG5",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "0",
            "cabinCode": "ECONOMY",
            "rbd": "N"
          }
        ],
        "discount": null
      }
    ],
    "priceDetails": {
      "totalAmount": {
        "amount": 15908.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 10666.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 5242,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 5349,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 1178,
            "currency": "EGP"
          }
        },
        "…15 more"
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

<!-- BUG-15 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67502 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67502 · evidence: evidence/BUG-15/ (17 files) · cases: SAB-MST-SF-037, SAB-MST-SF-038 -->

Bug Report
Title: [SabreNDC][V2][FareConfirm] – FareConfirm accepts a missing ResponseId or a ResponseId from another search

Description
FareConfirm returns HTTP 200 and prices the offer when ResponseId is omitted, or when it comes from a different availability search than selectedOfferId. Only selectedOfferId is used; ResponseId is not validated, so session binding is not enforced. 2 test case(s).

Linked master test cases (2): SAB-MST-SF-037 (TC-FARECONFIRM-NEG-03), SAB-MST-SF-038 (TC-FARECONFIRM-NEG-04).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 6eaa3a8a-69ca-4b9f-8bec-9c5d6d04ba34) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 0ededfad-8340-4059-9e87-be32b6d366c2) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: a72eb1b8-26b0-4ebd-9d47-1d6ba64be6f0) with body: availabilityId + responseId 5155b7a2-296f-4635-acff-e9104041a0db from the Availability response, bookingClassIds for 1 journey(s) with RBD ?/? → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 752c88ff-8aa2-41ce-af36-47158910e31f) with body: availabilityId + responseId 7b019949-d45d-451a-9c05-e011f8cdc7b0 from the Availability response, bookingClassIds for 1 journey(s) with RBD ?/? → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: a2f31b20-3c66-49f0-b1cc-08003a21ce66) with body: ResponseId d55c4886-f3ce-4ab3-97a6-1c0fbabb14fd, selectedOfferId = SelectAvailability offerId → HTTP 200.
6. Observe: ResponseId of search A + offerId of search B → HTTP 200 (2117 ms). ISSUES: ResponseId of search A + offerId of search B: accepted with HTTP 200 although the input is invalid

Actual Result
ResponseId of search A + offerId of search B → HTTP 200 (2117 ms). ISSUES: ResponseId of search A + offerId of search B: accepted with HTTP 200 although the input is invalid

Expected Result
HTTP 400 'ResponseId is required' / 'ResponseId does not match the selected offer'.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- FareConfirm (api/v2/FlightSearch/FareConfirm)

Correlation ID / Trace ID
- FC_NEG_03_SELB: CorrelationId 752c88ff-8aa2-41ce-af36-47158910e31f (echoed in correlationid header) · responseId 02af3d10-92e6-4b1c-b0aa-5448e2cc0298 · HTTP 200 · 2026-11-16T15:10:53.839Z
- FC_NEG_03: CorrelationId a2f31b20-3c66-49f0-b1cc-08003a21ce66 (echoed in correlationid header) · responseId d55c4886-f3ce-4ab3-97a6-1c0fbabb14fd · HTTP 200 · 2026-11-16T15:10:55.957Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
  "credentialsSelector": "EGY",
  "ResponseId": "d55c4886-f3ce-4ab3-97a6-1c0fbabb14fd",
  "selectedOfferId": "f3f4bed4-2f41-4e6e-9e9f-72751d6f38150&lMCRv2NlNWJiNGJmOTQ3OG1wenFsbXdqZWh4OGgwLTEzLTGVk8ABlpPAvGNlNWJiNGJmOTQ3…(2738 chars)"
}
```

Response Payload (Evidence)
```json
{
  "responseId": "d55c4886-f3ce-4ab3-97a6-1c0fbabb14fd",
  "supplier": "SabreNdc",
  "journeys": {
    "SEG4,SEG5": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "SEG4",
        "SEG5"
      ]
    }
  },
  "flightSegments": {
    "SEG4": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T02:15:00",
      "arrivalDateTime": "2026-12-16T06:20:00",
      "departureTerminal": "2",
      "arrivalTerminal": "",
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1310",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "SEG5": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T07:25:00",
      "arrivalDateTime": "2026-12-16T10:05:00",
      "departureTerminal": "",
      "arrivalTerminal": "1",
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1190",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1190",
      "equipment": "788"
    }
  },
  "priceClasses": {
    "CLASSIC": {
      "priceClassName": "ECONOMY CLASSIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "Earn Avios - 50% Avios accumulation",
        "Award and upgrade - Upgrade with Avios",
        "…7 more"
      ]
    }
  },
  "baggageDetails": {
    "0": {
      "carryOnBaggage": "",
      "checkInBaggage": "Pieces: 1"
    },
    "1": {
      "carryOnBaggage": "",
      "checkInBaggage": "Pieces: 2"
    }
  },
  "selectedOffer": {
    "offerId": "ce5bb4bf9478mpzqlmwjeh0dz5&lcC8Y2U1YmI0YmY5NDc4bXB6cWxtd2plaDBkejUtMZG+Y2U1YmI0YmY5NDc4bXB6cWxtd2plaDBkejUtMS0…(511 chars)",
    "offerJourneys": [
      "SEG4,SEG5"
    ],
    "passengerFareBreakdown": [
      {
        "paxTotalAmount": {
          "amount": 6161.8,
          "currency": "EGP"
        },
        "passengerTypeCode": "INF",
        "paxTotalTaxAmount": {
          "amount": 4288.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 1873,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": "{…}"
          },
          {
            "code": "YR",
            "amount": "{…}"
          },
          "…10 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG4",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "0",
            "cabinCode": "ECONOMY",
            "rbd": "N"
          },
          {
            "segmentRefId": "SEG5",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "0",
            "cabinCode": "ECONOMY",
            "rbd": "N"
          }
        ],
        "discount": null
      },
      {
        "paxTotalAmount": {
          "amount": 14036.8,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 10666.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 3370,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": "{…}"
          },
          {
            "code": "YR",
            "amount": "{…}"
          },
          "…15 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG4",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "1",
            "cabinCode": "ECONOMY",
            "rbd": "N"
          },
          {
            "segmentRefId": "SEG5",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "1",
            "cabinCode": "ECONOMY",
            "rbd": "N"
          }
        ],
        "discount": null
      }
    ],
    "priceDetails": {
      "totalAmount": {
        "amount": 34235.4,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 25622.4,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 8613,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 11768,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 3534,
            "currency": "EGP"
          }
        },
        "…15 more"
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

<!-- BUG-16 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67503 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67503 · evidence: evidence/BUG-16/ (3 files) · cases: SAB-MST-CS-001 -->

Bug Report
Title: [SabreNDC][V2][Availability] – operatingFlightNumber is null on every flight segment, including codeshares

Description
Every flightSegment in SabreNDC Availability has operatingFlightNumber = null (e.g. QR5884 operated by BA, QR6903 operated by IB, and plain QR flights). Codeshare flights therefore cannot be identified by their operating flight. Impact: wrong/missing operating-flight display, check-in and disruption handling. 1 test case(s).

Linked master test cases (1): SAB-MST-CS-001 (GAL-AV-CS-01).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 7c520b78-20d8-4d56-a67b-0124c70cb13d) with body: LHR-JFK 2026-12-14, passengers 1 ADT, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Observe: 50 codeshare segments (e.g. QR6261(op, QR9745(op, QR6253(op, QR6258(op, QR732); operating flight numbers valid: 0/50. Carrier names are not returned (codes only).

Actual Result
50 codeshare segments (e.g. QR6261(op, QR9745(op, QR6253(op, QR6258(op, QR732); operating flight numbers valid: 0/50. Carrier names are not returned (codes only).

Expected Result
operatingFlightNumber populated for every segment (equal to the marketing number for own-metal flights).

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_OW_LHR-JFK: CorrelationId 7c520b78-20d8-4d56-a67b-0124c70cb13d (echoed in correlationid header) · responseId 3e33823e-2a16-45be-9c9b-5c4f7bbf2bea · availabilityId 3fcc70f5-3f5b-4d86-aa02-8d7afe69d996&yApqY9I… · HTTP 200 · 2026-11-16T15:02:30.277Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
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
  "availabilityId": "3fcc70f5-3f5b-4d86-aa02-8d7afe69d996&yApqY9IAAEtX8Emf2SQzZmNjNzBmNS0zZjViLTRkODYtYWEwMi04ZDdhZmU2OWQ5OTbAAcPAk…(3597 chars)",
  "responseId": "3e33823e-2a16-45be-9c9b-5c4f7bbf2bea",
  "supplier": "SabreNdc",
  "pageNumber": 1,
  "journeys": {
    "P1-J0": {
      "origin": "LHR",
      "destination": "JFK",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S0",
        "P1-S1"
      ]
    },
    "P1-J1": {
      "origin": "LHR",
      "destination": "JFK",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S2",
        "P1-S3"
      ]
    },
    "P1-J2": {
      "origin": "LHR",
      "destination": "JFK",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S4",
        "P1-S5"
      ]
    },
    "P1-J3": {
      "origin": "LHR",
      "destination": "JFK",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S6",
        "P1-S7"
      ]
    },
    "P1-J4": {
      "origin": "LHR",
      "destination": "JFK",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S8",
        "P1-S9"
      ]
    },
    "P1-J5": {
      "origin": "LHR",
      "destination": "JFK",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S10",
        "P1-S11"
      ]
    }
  },
  "flightSegments": {
    "P1-S0": {
      "origin": "LHR",
      "destination": "MAD",
      "departureDateTime": "2026-12-14T07:30:00",
      "arrivalDateTime": "2026-12-14T11:00:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 210,
      "operatingCarrierCode": "BA",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "5884",
      "equipment": "32N"
    },
    "P1-S1": {
      "origin": "MAD",
      "destination": "JFK",
      "departureDateTime": "2026-12-14T12:20:00",
      "arrivalDateTime": "2026-12-14T15:35:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 195,
      "operatingCarrierCode": "IB",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "6903",
      "equipment": "321"
    },
    "P1-S2": {
      "origin": "LHR",
      "destination": "MAD",
      "departureDateTime": "2026-12-14T06:15:00",
      "arrivalDateTime": "2026-12-14T09:45:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 210,
      "operatingCarrierCode": "BA",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "9710",
      "equipment": "32N"
    },
    "P1-S3": {
      "origin": "MAD",
      "destination": "JFK",
      "departureDateTime": "2026-12-14T12:20:00",
      "arrivalDateTime": "2026-12-14T15:35:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 195,
      "operatingCarrierCode": "IB",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "6903",
      "equipment": "321"
    },
    "P1-S4": {
      "origin": "LHR",
      "destination": "MAD",
      "departureDateTime": "2026-12-14T11:25:00",
      "arrivalDateTime": "2026-12-14T14:50:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 205,
      "operatingCarrierCode": "IB",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "6861",
      "equipment": "320"
    },
    "P1-S5": {
      "origin": "MAD",
      "destination": "JFK",
      "departureDateTime": "2026-12-14T16:20:00",
      "arrivalDateTime": "2026-12-14T19:15:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 175,
      "operatingCarrierCode": "IB",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "6905",
      "equipment": "333"
    },
    "P1-S6": {
      "origin": "LHR",
      "destination": "MAD",
      "departureDateTime": "2026-12-14T10:45:00",
      "arrivalDateTime": "2026-12-14T14:15:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 210,
      "operatingCarrierCode": "IB",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "6554",
      "equipment": "320"
    },
    "P1-S7": {
      "origin": "MAD",
      "destination": "JFK",
      "departureDateTime": "2026-12-14T16:20:00",
      "arrivalDateTime": "2026-12-14T19:15:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 175,
      "operatingCarrierCode": "IB",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "6905",
      "equipment": "333"
    },
    "P1-S8": {
      "origin": "LHR",
      "destination": "MAD",
      "departureDateTime": "2026-12-14T09:15:00",
      "arrivalDateTime": "2026-12-14T12:50:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 215,
      "operatingCarrierCode": "IB",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "8012",
      "equipment": "320"
    },
    "P1-S9": {
      "origin": "MAD",
      "destination": "JFK",
      "departureDateTime": "2026-12-14T16:20:00",
      "arrivalDateTime": "2026-12-14T19:15:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 175,
      "operatingCarrierCode": "IB",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "6905",
      "equipment": "333"
    },
    "P1-S10": {
      "origin": "LHR",
      "destination": "MAD",
      "departureDateTime": "2026-12-14T08:45:00",
      "arrivalDateTime": "2026-12-14T12:15:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 210,
      "operatingCarrierCode": "BA",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "9708",
      "equipment": "777"
    },
    "P1-S11": {
      "origin": "MAD",
      "destination": "JFK",
      "departureDateTime": "2026-12-14T16:20:00",
      "arrivalDateTime": "2026-12-14T19:15:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 175,
      "operatingCarrierCode": "IB",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "6905",
      "equipment": "333"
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
            "{…}",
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
        "…4 more"
      ]
    }
  ],
  "hasMoreResults": true,
  "supplierRequest": "<soap-env:Envelope xmlns:eb=\"http://www.ebxml.org/namespaces/messageHeader\" xmlns:wsse=\"http://schemas.xmlsoap…(45139 chars)",
  "supplierResponse": "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<soap-env:Envelope xmlns:soap-env=\"http://schemas.xmlsoap.org/soap/enve…(95679 chars)"
}
```

---

<!-- BUG-17 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67504 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67504 · evidence: evidence/BUG-17/ (7 files) · cases: SAB-MST-PG-018 -->

Bug Report
Title: [SabreNDC][V2][Availability (next page)] – Next-page call accepts an availabilityId from one search with a responseId from another

Description
A next-page Availability request combining availabilityId of search A with responseId of search B returns HTTP 200 with results instead of being rejected – the responseId is not checked against the availabilityId, so session binding of paging is not enforced. 1 test case(s).

Linked master test cases (1): SAB-MST-PG-018 (TC-NEXTAVAIL-NEG-10).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 6eaa3a8a-69ca-4b9f-8bec-9c5d6d04ba34) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 0ededfad-8340-4059-9e87-be32b6d366c2) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: f4cef84a-1a2c-4e22-b652-a705d2f1fe90) with body: next page with availabilityId + responseId from the previous page → HTTP 200.
4. Observe: availabilityId A + responseId B → HTTP 200 [CAI-JED:6] (4831 ms). ISSUES: availabilityId A + responseId B: accepted with HTTP 200 although the input is invalid

Actual Result
availabilityId A + responseId B → HTTP 200 [CAI-JED:6] (4831 ms). ISSUES: availabilityId A + responseId B: accepted with HTTP 200 although the input is invalid

Expected Result
HTTP 400/404 'responseId does not belong to availabilityId'.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- Availability (next page) (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- NX_NEG_10_1: CorrelationId f4cef84a-1a2c-4e22-b652-a705d2f1fe90 (echoed in correlationid header) · responseId d9b45664-2f45-4236-8e9e-6c992166fe7e · availabilityId 7955bad2-25e9-4e62-9447-dd7769cb6073&yAfNY9I… · HTTP 200 · 2026-11-16T15:10:29.957Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
  "credentialsSelector": "EGY",
  "availabilityId": "7955bad2-25e9-4e62-9447-dd7769cb6073&yAfiY9IAAEMC8E+f2SQ3OTU1YmFkMi0yNWU5LTRlNjItOTQ0Ny1kZDc3NjljYjYwNzPAAcPAk…(2733 chars)",
  "responseId": "7b019949-d45d-451a-9c05-e011f8cdc7b0",
  "isDebug": true
}
```

Response Payload (Evidence)
```json
{
  "availabilityId": "7955bad2-25e9-4e62-9447-dd7769cb6073&yAfNY9IAADlP8E+f2SQ3OTU1YmFkMi0yNWU5LTRlNjItOTQ0Ny1kZDc3NjljYjYwNzPAAsPAk…(2705 chars)",
  "responseId": "d9b45664-2f45-4236-8e9e-6c992166fe7e",
  "supplier": "SabreNdc",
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
    },
    "P2-J5": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P2-S10",
        "P2-S11"
      ]
    }
  },
  "flightSegments": {
    "P2-S0": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T13:05:00",
      "arrivalDateTime": "2026-12-16T17:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1304",
      "equipment": "77W"
    },
    "P2-S1": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T23:10:00",
      "arrivalDateTime": "2026-12-17T01:50:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1182",
      "equipment": "789"
    },
    "P2-S2": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T01:05:00",
      "arrivalDateTime": "2026-12-16T05:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1306",
      "equipment": "351"
    },
    "P2-S3": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T12:30:00",
      "arrivalDateTime": "2026-12-16T15:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1192",
      "equipment": "77W"
    },
    "P2-S4": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T01:05:00",
      "arrivalDateTime": "2026-12-16T05:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1306",
      "equipment": "351"
    },
    "P2-S5": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T12:50:00",
      "arrivalDateTime": "2026-12-16T15:30:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1248",
      "equipment": "788"
    },
    "P2-S6": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T02:15:00",
      "arrivalDateTime": "2026-12-16T06:20:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "P2-S7": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T15:20:00",
      "arrivalDateTime": "2026-12-16T18:00:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1186",
      "equipment": "788"
    },
    "P2-S8": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T13:05:00",
      "arrivalDateTime": "2026-12-16T17:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1304",
      "equipment": "77W"
    },
    "P2-S9": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-17T01:00:00",
      "arrivalDateTime": "2026-12-17T03:40:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1184",
      "equipment": "788"
    },
    "P2-S10": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T01:05:00",
      "arrivalDateTime": "2026-12-16T05:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1306",
      "equipment": "351"
    },
    "P2-S11": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T15:20:00",
      "arrivalDateTime": "2026-12-16T18:00:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1186",
      "equipment": "788"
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
        "…4 more"
      ]
    }
  ],
  "hasMoreResults": true,
  "supplierRequest": "<soap-env:Envelope xmlns:eb=\"http://www.ebxml.org/namespaces/messageHeader\" xmlns:wsse=\"http://schemas.xmlsoap…(4485 chars)",
  "supplierResponse": "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<soap-env:Envelope xmlns:soap-env=\"http://schemas.xmlsoap.org/soap/enve…(84907 chars)"
}
```

---

<!-- BUG-18 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67505 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67505 · evidence: evidence/BUG-18/ (23 files) · cases: SAB-MST-PM-013, SAB-MST-PM-014, SAB-MST-PM-016, SAB-MST-PS-006, SAB-MST-PS-008 -->

Bug Report
Title: [SabreNDC][V2][AddPassengerDetails] – AddPassengerDetails accepts passengers whose DOB does not match their type and a passport expiring within 6 months

Description
AddPassengerDetails returns HTTP 200 for: an INF aged 3 at travel (DOB 2023-06-01), a CHD with an infant DOB (2026-03-01), an ADT aged 11 (DOB 2015-01-01), a CHD born 1990 (adult age), and a passport expiring 2027-01-10 (< 6 months after the 2026-12-16 departure). Passenger type vs age and document validity are not validated for SabreNDC, so mis-typed passengers reach the booking and the fare paid does not match the passenger. 5 test case(s).

Linked master test cases (5): SAB-MST-PM-013 (SB-PM-13), SAB-MST-PM-014 (SB-PM-14), SAB-MST-PM-016 (SB-PM-16), SAB-MST-PS-006 (TC-PAX-004), SAB-MST-PS-008 (TC-PAX-006).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 033aa2b5-be96-44a8-9039-6729e727dae6) with body: CAI-DXB 2026-12-16, passengers 1 ADT + 1 CHD + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 2a24647c-32ca-4e84-9651-d69d18051e61) with body: availabilityId + responseId 56a7b97a-4e64-4019-8b58-7dec42224671 from the Availability response, bookingClassIds for 1 journey(s) with RBD ?/? → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: d4bbc989-9374-4c6b-8273-24b7f4d24ad9) with body: ResponseId 40e140ee-e8de-4102-b5bf-20fff53135a4, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 003a03e0-d14d-4f1b-b019-84e7d36b6f5e) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
5. Observe: INF with DOB 2023-06-01 (3 years old at travel) → HTTP 200 (235 ms); accepted.

Actual Result
INF with DOB 2023-06-01 (3 years old at travel) → HTTP 200 (235 ms); accepted.

Expected Result
HTTP 400 naming the passenger whose age does not match ADT (12+), CHD (2–11) or INF (under 2) at travel date, and for passports valid less than 6 months after travel.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- AddPassengerDetails (api/v2/Passenger/AddPassengerDetails)

Correlation ID / Trace ID
- PM_DOB_AV: CorrelationId 033aa2b5-be96-44a8-9039-6729e727dae6 (echoed in correlationid header) · responseId 56a7b97a-4e64-4019-8b58-7dec42224671 · availabilityId 17feaddc-4a97-4a14-96db-4971d7e48e7e&yAe/Y9I… · HTTP 200 · 2026-11-16T15:13:42.012Z
- PM_DOB_SEL: CorrelationId 2a24647c-32ca-4e84-9651-d69d18051e61 (echoed in correlationid header) · responseId 40e140ee-e8de-4102-b5bf-20fff53135a4 · HTTP 200 · 2026-11-16T15:13:44.184Z
- PM_DOB_FC: CorrelationId d4bbc989-9374-4c6b-8273-24b7f4d24ad9 (echoed in correlationid header) · responseId 40e140ee-e8de-4102-b5bf-20fff53135a4 · HTTP 200 · 2026-11-16T15:13:46.317Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
  "credentialsSelector": "EGY",
  "fareConfirmResponseId": "40e140ee-e8de-4102-b5bf-20fff53135a4",
  "SelectedOfferId": "ce5bb4bf9478mpzqlmwjekuvz6&lcC8Y2U1YmI0YmY5NDc4bXB6cWxtd2pla3V2ejYtMZG+Y2U1YmI0YmY5NDc4bXB6cWxtd2pla3V2ejYtMS0…(511 chars)",
  "passengersList": {
    "Pax1": {
      "title": "Mr",
      "name": {
        "first": "Ahmed",
        "middle": "",
        "last": "Hassan"
      },
      "nationality": "EG",
      "residentCountry": "EG",
      "birthDate": "1985-03-10T00:00:00.000Z",
      "gender": "male",
      "passengerTypeCode": "ADT",
      "contactRefId": "0",
      "travelDocument": {
        "name": {
          "first": "Ahmed",
          "middle": "",
          "last": "Hassan"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00.000Z",
        "issuanceDate": "2023-10-01T00:00:00.000Z",
        "documentNumber": "A23456701",
        "documentType": "PASSPORT",
        "gender": "male",
        "birthCountry": "EG",
        "birthDate": "1985-03-10T00:00:00.000Z",
        "issuanceCountryCode": "EG"
      }
    },
    "Pax2": {
      "title": "Miss",
      "name": {
        "first": "Youssef",
        "middle": "",
        "last": "Hassan"
      },
      "nationality": "EG",
      "residentCountry": "EG",
      "birthDate": "2017-04-12T00:00:00.000Z",
      "gender": "female",
      "passengerTypeCode": "CHD",
      "contactRefId": "0",
      "travelDocument": {
        "name": {
          "first": "Youssef",
          "middle": "",
          "last": "Hassan"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00.000Z",
        "issuanceDate": "2023-10-01T00:00:00.000Z",
        "documentNumber": "A23456702",
        "documentType": "PASSPORT",
        "gender": "female",
        "birthCountry": "EG",
        "birthDate": "2017-04-12T00:00:00.000Z",
        "issuanceCountryCode": "EG"
      }
    },
    "Pax3": {
      "title": "Mstr",
      "name": {
        "first": "Nour",
        "middle": "",
        "last": "Hassan"
      },
      "nationality": "EG",
      "residentCountry": "EG",
      "birthDate": "2023-06-01T00:00:00.000Z",
      "gender": "male",
      "passengerTypeCode": "INF",
      "contactRefId": "0",
      "travelDocument": {
        "name": {
          "first": "Nour",
          "middle": "",
          "last": "Hassan"
        },
        "nationality": "EG",
        "expirationDate": "2031-10-01T00:00:00.000Z",
        "issuanceDate": "2023-10-01T00:00:00.000Z",
        "documentNumber": "A23456703",
        "documentType": "PASSPORT",
        "gender": "male",
        "birthCountry": "EG",
        "birthDate": "2023-06-01T00:00:00.000Z",
        "issuanceCountryCode": "EG"
      },
      "ParentPaxRefId": "Pax1"
    }
  },
  "contactsList": {
    "0": {
      "Email": "qa.sabre@example.com",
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
  "offerId": "d55a4011-43f9-447f-9286-01d216cf371e&lMCDpFBheDGaAZOlQWhtZWSgpkhhc3Nhbtb/HJDwgAEBoTCak6VBaG1lZKCmSGFzc2FuokVH1…(1013 chars)",
  "responseId": "177ee720-9435-427e-9cc2-343091b91a25"
}
```

---

<!-- BUG-19 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67506 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67506 · evidence: evidence/BUG-19/ (39 files) · cases: SAB-MST-HR-006, SAB-MST-HR-008, SAB-MST-HR-009 -->

Bug Report
Title: [SabreNDC][V2][Retrieve] – Retrieve keeps returning bookingStatus 'OnHold' for an order that Sabre has already cancelled

Description
After order OIDLKX (and replay order PUJEKW) were cancelled – CancelAfterHold returned {"cancelled":true} and Sabre now answers every cancel with '060177 Order canceled' – Retrieve still returns HTTP 200 with bookingStatus "OnHold" (journeys and flightSegments null, holdExpirationDate null, pcc null). The status is not mapped from the Sabre order status. Impact: clients show cancelled bookings as active holds; cleanup/monitoring cannot verify cancellation. 3 test case(s).

Linked master test cases (3): SAB-MST-HR-006 (TC-FLOW-V2-GALBOOK-14), SAB-MST-HR-008 (TC-FLOW-V2-GALBOOK-16), SAB-MST-HR-009 (TC-E2E-001).
Severity: 2 - High · Priority: 1 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 6eaa3a8a-69ca-4b9f-8bec-9c5d6d04ba34) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: b7da2c7f-b1d7-42dd-ae08-a4e2e99c566e) with body: availabilityId + responseId 5155b7a2-296f-4635-acff-e9104041a0db from the Availability response, bookingClassIds for 1 journey(s) with RBD ?/? → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: a5fe6daf-8ce8-48cd-a54f-a478df9cb1cf) with body: ResponseId 7a947042-9944-46dc-8d93-e7834c92ca6b, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 80574cf8-cc90-41d0-9ce1-29fd40a0b482) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightBooking/Hold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: d604c265-1253-4b93-b953-21960b646702) with body: fareConfirmResponseId + SeatMap offerId, passengersSelectedSeats {} → HTTP 200.
6. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightBooking/CancelAfterHold (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 401141c3-0062-48c0-b3b3-c5eacdf44144) with body: supplier SabreNDC, CredentialsSelector EGY, pnr OIDLKX, gdsPNR OIDLKX, bookingToken 1SXXXCBR9SHHY… → HTTP 409.
7. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightBooking/Retrieve (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 67302438-6784-4c88-8e33-67a2d83e83fb) with body: supplier SabreNDC, CredentialsSelector EGY, pnr OIDLKX, gdsPNR OIDLKX, bookingToken 1SXXXCBR9SHHY…, SurName Khal → HTTP 200.
8. Observe: Order OIDLKX is cancelled at Sabre (CancelAfterHold → 409 '060177 Order canceled'), but Retrieve after cancel still returns HTTP 200 with bookingStatus "OnHold" (journeys/flightSegments null, holdExpirationDate null).

Actual Result
Order OIDLKX is cancelled at Sabre (CancelAfterHold → 409 '060177 Order canceled'), but Retrieve after cancel still returns HTTP 200 with bookingStatus "OnHold" (journeys/flightSegments null, holdExpirationDate null).

Expected Result
Retrieve returns bookingStatus 'Cancelled' (or 404) for a cancelled order, consistent with the supplier.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- Retrieve (api/v2/FlightBooking/Retrieve)

Correlation ID / Trace ID
- HF_CANCEL: CorrelationId 401141c3-0062-48c0-b3b3-c5eacdf44144 (echoed in correlationid header) · TransactionId 401141c3-0062-48c0-b3b3-c5eacdf44144 · HTTP 409 · 2026-11-16T15:12:37.102Z
- HF_RET_AFTER_CANCEL: CorrelationId 67302438-6784-4c88-8e33-67a2d83e83fb (echoed in correlationid header) · HTTP 200 · 2026-11-16T15:12:39.757Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
  "CredentialsSelector": "EGY",
  "pnr": "OIDLKX",
  "gdsPNR": "OIDLKX",
  "bookingToken": "1SXXXCBR9SHHY",
  "SurName": "Khal"
}
```

Response Payload (Evidence)
```json
{
  "fareType": null,
  "bookedCredentialsSelector": "EGY",
  "holdExpirationDate": null,
  "bookingStatus": "OnHold",
  "pcc": ***masked***,
  "supplier": "SabreNdc",
  "pnr": "OIDLKX",
  "gdsPNR": "OIDLKX",
  "bookingToken": "1SXXXCBR9SHHY",
  "voidCapability": "None",
  "creationDate": "2026-11-16T00:00:00",
  "tickets": {},
  "passengersSelectedAncillaries": {},
  "passengersSelectedSeats": {},
  "…": "10 more keys"
}
```

---

<!-- BUG-20 · Severity 2 - High · Priority 2 · Azure DevOps Bug #67507 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67507 · evidence: evidence/BUG-20/ (5 files) · cases: SAB-MST-DBG-003 -->

Bug Report
Title: [SabreNDC][V2][Availability] – Availability returns 200 while the Sabre response is a USG_INVALID_SECURITY_TOKEN session fault (Java stack trace in debug payload)

Description
For some searches (e.g. DXB-LHR and LHR-JFK) the HTTP 200 Availability response carries, inside supplierResponse, a Sabre SOAP fault 'soap-env:Client.InvalidSecurityToken' with <StackTrace>com.sabre.universalservices.base.session.SessionException: errors.session.USG_INVALID_SECURITY_TOKEN</StackTrace>. The integration sends expired/invalid Sabre session tokens (session-pool refresh issue); the fault is swallowed or retried, and the supplier stack trace is exposed through isDebug. Impact: intermittent missing inventory/latency and information disclosure. 1 test case(s).

Linked master test cases (1): SAB-MST-DBG-003 (SB-DBG-03).
Severity: 2 - High · Priority: 2 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 7c520b78-20d8-4d56-a67b-0124c70cb13d) with body: LHR-JFK 2026-12-14, passengers 1 ADT, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 5f9f97bd-4359-437f-b9a6-2492820bab4d) with body: DXB-LHR 2026-12-15, passengers 1 ADT, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
3. Observe: HTTP 200 Availability responses (e.g. DXB-LHR, LHR-JFK 2026-12-14/15) carry a Sabre SOAP fault inside supplierResponse: faultcode soap-env:Client.InvalidSecurityToken with <StackTrace>com.sabre.universalservices.base.session.SessionException: errors.session.USG_INVALID_SECURITY_TOKEN</StackTrace>. The integration sent an expired/invalid session token (session-pool handling) and the Java stack trace is exposed through the debug payload.

Actual Result
HTTP 200 Availability responses (e.g. DXB-LHR, LHR-JFK 2026-12-14/15) carry a Sabre SOAP fault inside supplierResponse: faultcode soap-env:Client.InvalidSecurityToken with <StackTrace>com.sabre.universalservices.base.session.SessionException: errors.session.USG_INVALID_SECURITY_TOKEN</StackTrace>. The integration sent an expired/invalid session token (session-pool handling) and the Java stack trace is exposed through the debug payload.

Expected Result
Session tokens are refreshed before use (no USG_INVALID_SECURITY_TOKEN faults); supplier faults are logged server-side and never returned with stack traces.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_OW_DXB-LHR: CorrelationId 5f9f97bd-4359-437f-b9a6-2492820bab4d (echoed in correlationid header) · responseId beb91ba2-e467-4014-a386-202aaec5414b · availabilityId ab0fc69b-d2d3-48bb-ac42-81106dc1d728&yAqnY9I… · HTTP 200 · 2026-11-16T15:02:30.681Z
- AV_OW_LHR-JFK: CorrelationId 7c520b78-20d8-4d56-a67b-0124c70cb13d (echoed in correlationid header) · responseId 3e33823e-2a16-45be-9c9b-5c4f7bbf2bea · availabilityId 3fcc70f5-3f5b-4d86-aa02-8d7afe69d996&yApqY9I… · HTTP 200 · 2026-11-16T15:02:30.277Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
  "credentialsSelector": "EGY",
  "searchCriteria": [
    {
      "origin": "DXB",
      "destination": "LHR",
      "date": "2026-12-15T00:00:00Z"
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
  "availabilityId": "ab0fc69b-d2d3-48bb-ac42-81106dc1d728&yAqnY9IAAEka8Emf2SRhYjBmYzY5Yi1kMmQzLTQ4YmItYWM0Mi04MTEwNmRjMWQ3MjjAAcPAk…(3681 chars)",
  "responseId": "beb91ba2-e467-4014-a386-202aaec5414b",
  "supplier": "SabreNdc",
  "pageNumber": 1,
  "journeys": {
    "P1-J0": {
      "origin": "DXB",
      "destination": "LHR",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S0",
        "P1-S1"
      ]
    },
    "P1-J1": {
      "origin": "DXB",
      "destination": "LHR",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S2",
        "P1-S3"
      ]
    },
    "P1-J2": {
      "origin": "DXB",
      "destination": "LHR",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S4",
        "P1-S5"
      ]
    },
    "P1-J3": {
      "origin": "DXB",
      "destination": "LHR",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S6",
        "P1-S7"
      ]
    },
    "P1-J4": {
      "origin": "DXB",
      "destination": "LHR",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S8",
        "P1-S9"
      ]
    },
    "P1-J5": {
      "origin": "DXB",
      "destination": "LHR",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S10",
        "P1-S11"
      ]
    }
  },
  "flightSegments": {
    "P1-S0": {
      "origin": "DXB",
      "destination": "DOH",
      "departureDateTime": "2026-12-15T05:20:00",
      "arrivalDateTime": "2026-12-15T05:35:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 15,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1003",
      "equipment": "77L"
    },
    "P1-S1": {
      "origin": "DOH",
      "destination": "LHR",
      "departureDateTime": "2026-12-15T07:50:00",
      "arrivalDateTime": "2026-12-15T12:15:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 265,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "3",
      "equipment": "388"
    },
    "P1-S2": {
      "origin": "DXB",
      "destination": "DOH",
      "departureDateTime": "2026-12-15T05:20:00",
      "arrivalDateTime": "2026-12-15T05:35:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 15,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1003",
      "equipment": "77L"
    },
    "P1-S3": {
      "origin": "DOH",
      "destination": "LHR",
      "departureDateTime": "2026-12-15T09:00:00",
      "arrivalDateTime": "2026-12-15T13:25:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 265,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "7",
      "equipment": "359"
    },
    "P1-S4": {
      "origin": "DXB",
      "destination": "DOH",
      "departureDateTime": "2026-12-15T05:20:00",
      "arrivalDateTime": "2026-12-15T05:35:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 15,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1003",
      "equipment": "77L"
    },
    "P1-S5": {
      "origin": "DOH",
      "destination": "LHR",
      "departureDateTime": "2026-12-15T09:35:00",
      "arrivalDateTime": "2026-12-15T14:00:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 265,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "109",
      "equipment": "77W"
    },
    "P1-S6": {
      "origin": "DXB",
      "destination": "DOH",
      "departureDateTime": "2026-12-15T13:10:00",
      "arrivalDateTime": "2026-12-15T13:25:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 15,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1023",
      "equipment": "359"
    },
    "P1-S7": {
      "origin": "DOH",
      "destination": "LHR",
      "departureDateTime": "2026-12-15T15:25:00",
      "arrivalDateTime": "2026-12-15T19:50:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 265,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "15",
      "equipment": "359"
    },
    "P1-S8": {
      "origin": "DXB",
      "destination": "DOH",
      "departureDateTime": "2026-12-15T11:55:00",
      "arrivalDateTime": "2026-12-15T12:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 15,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1007",
      "equipment": "359"
    },
    "P1-S9": {
      "origin": "DOH",
      "destination": "LHR",
      "departureDateTime": "2026-12-15T15:25:00",
      "arrivalDateTime": "2026-12-15T19:50:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 265,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "15",
      "equipment": "359"
    },
    "P1-S10": {
      "origin": "DXB",
      "destination": "DOH",
      "departureDateTime": "2026-12-15T13:10:00",
      "arrivalDateTime": "2026-12-15T13:25:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 15,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1023",
      "equipment": "359"
    },
    "P1-S11": {
      "origin": "DOH",
      "destination": "LHR",
      "departureDateTime": "2026-12-15T17:30:00",
      "arrivalDateTime": "2026-12-15T21:55:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 265,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "5",
      "equipment": "351"
    }
  },
  "originDestinations": [
    {
      "origin": "DXB",
      "destination": "LHR",
      "departureDate": "2026-12-15T00:00:00Z",
      "journeys": [
        {
          "journeyRefId": "P1-J0",
          "segments": [
            "{…}",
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
        "…4 more"
      ]
    }
  ],
  "hasMoreResults": true,
  "supplierRequest": "<soap-env:Envelope xmlns:eb=\"http://www.ebxml.org/namespaces/messageHeader\" xmlns:wsse=\"http://schemas.xmlsoap…(37408 chars)",
  "supplierResponse": "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<soap-env:Envelope xmlns:soap-env=\"http://schemas.xmlsoap.org/soap/enve…(87014 chars)"
}
```

---

<!-- BUG-21 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67508 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67508 · evidence: evidence/BUG-21/ (7 files) · cases: SAB-MST-PT-013 -->

Bug Report
Title: [SabreNDC][V2][FareConfirm] – Departure/arrival time differs between Availability and FareConfirm for the same segment

Description
For the same QR flight and date, FareConfirm returns different times than Availability (e.g. QR1306 2026-12-10 01:05→05:10 in Availability vs 01:20→05:25 in FareConfirm). One of the sources is stale or mapped from the wrong element. Impact: the traveller sees one schedule and books another. 1 test case(s).

Linked master test cases (1): SAB-MST-PT-013 (GAL-AV-PT-07).
Severity: 2 - High · Priority: 1 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 5ff62925-cb9a-4e88-b3db-dd8623a58196) with body: CAI-JED 2026-12-10, passengers 1 ADT, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 5e8f197d-3ae4-4f2f-97da-e492ce3c0f39) with body: availabilityId + responseId c5e5b231-537c-4637-916c-f136c6243e6c from the Availability response, bookingClassIds for 1 journey(s) with RBD ?/? → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 0a38fc3b-72f5-4ee6-8648-5cbaa29cb9f9) with body: ResponseId 5195de5a-568d-4038-a556-8fdcae53ad01, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Observe: SR11: QR1306: times changed Availability 2026-12-10T01:05:00/2026-12-10T05:10:00 -> FareConfirm 2026-12-10T01:20:00/2026-12-10T05:25:00; SR12: QR1306: times changed Availability 2026-12-10T01:05:00/2026-12-10T05:10:00 -> FareConfirm 2026-12-10T01:20:00/2026-12-10T05:25:00

Actual Result
SR11: QR1306: times changed Availability 2026-12-10T01:05:00/2026-12-10T05:10:00 -> FareConfirm 2026-12-10T01:20:00/2026-12-10T05:25:00; SR12: QR1306: times changed Availability 2026-12-10T01:05:00/2026-12-10T05:10:00 -> FareConfirm 2026-12-10T01:20:00/2026-12-10T05:25:00

Expected Result
Identical departureDateTime/arrivalDateTime for a segment across Availability and FareConfirm.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- FareConfirm (api/v2/FlightSearch/FareConfirm)

Correlation ID / Trace ID
- AV_OW_CAI-JED: CorrelationId 5ff62925-cb9a-4e88-b3db-dd8623a58196 (echoed in correlationid header) · responseId c5e5b231-537c-4637-916c-f136c6243e6c · availabilityId bded929e-4bb9-4335-9ac6-c69c8c17fc68&yAfeY9I… · HTTP 200 · 2026-11-16T15:02:28.217Z
- SR11_SEL: CorrelationId 5e8f197d-3ae4-4f2f-97da-e492ce3c0f39 (echoed in correlationid header) · responseId 5195de5a-568d-4038-a556-8fdcae53ad01 · HTTP 200 · 2026-11-16T15:06:01.712Z
- SR11_FC: CorrelationId 0a38fc3b-72f5-4ee6-8648-5cbaa29cb9f9 (echoed in correlationid header) · responseId 5195de5a-568d-4038-a556-8fdcae53ad01 · HTTP 200 · 2026-11-16T15:06:04.080Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
  "credentialsSelector": "EGY",
  "ResponseId": "5195de5a-568d-4038-a556-8fdcae53ad01",
  "selectedOfferId": "8411517b-0f67-420e-8ef8-94d6fad608060&lMCRvmNlNWJiNGJmOTQ3OHE5NmZ3bXdqZWJudGEwLTctMZWTwAGWk8C8Y2U1YmI0YmY5NDc4…(2738 chars)"
}
```

Response Payload (Evidence)
```json
{
  "responseId": "5195de5a-568d-4038-a556-8fdcae53ad01",
  "supplier": "SabreNdc",
  "journeys": {
    "SEG8,SEG5": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "SEG8",
        "SEG5"
      ]
    }
  },
  "flightSegments": {
    "SEG8": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-10T01:20:00",
      "arrivalDateTime": "2026-12-10T05:25:00",
      "departureTerminal": "2",
      "arrivalTerminal": "",
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1306",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1306",
      "equipment": "351"
    },
    "SEG5": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-10T07:25:00",
      "arrivalDateTime": "2026-12-10T10:05:00",
      "departureTerminal": "",
      "arrivalTerminal": "1",
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": "1190",
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1190",
      "equipment": "788"
    }
  },
  "priceClasses": {
    "CLASSIC": {
      "priceClassName": "ECONOMY CLASSIC",
      "fareDescription": "PublicFare",
      "rulesAndPenalties": [
        "Earn Avios - 50% Avios accumulation",
        "Award and upgrade - Upgrade with Avios",
        "…7 more"
      ]
    }
  },
  "baggageDetails": {
    "0": {
      "carryOnBaggage": "",
      "checkInBaggage": "Pieces: 2"
    }
  },
  "selectedOffer": {
    "offerId": "ce5bb4bf9478q96fwmwjebkzn2&lcC8Y2U1YmI0YmY5NDc4cTk2Zndtd2plYmt6bjItMZG+Y2U1YmI0YmY5NDc4cTk2Zndtd2plYmt6bjItMS0…(291 chars)",
    "offerJourneys": [
      "SEG8,SEG5"
    ],
    "passengerFareBreakdown": [
      {
        "paxTotalAmount": {
          "amount": 15908.8,
          "currency": "EGP"
        },
        "passengerTypeCode": "ADT",
        "paxTotalTaxAmount": {
          "amount": 10666.8,
          "currency": "EGP"
        },
        "paxBaseAmount": {
          "amount": 5242,
          "currency": "EGP"
        },
        "taxesAndFees": [
          {
            "code": "YQ",
            "amount": "{…}"
          },
          {
            "code": "YR",
            "amount": "{…}"
          },
          "…15 more"
        ],
        "segmentDetails": [
          {
            "segmentRefId": "SEG8",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "0",
            "cabinCode": "ECONOMY",
            "rbd": "N"
          },
          {
            "segmentRefId": "SEG5",
            "priceClassRefId": "CLASSIC",
            "baggageDetailsRefId": "0",
            "cabinCode": "ECONOMY",
            "rbd": "N"
          }
        ],
        "discount": null
      }
    ],
    "priceDetails": {
      "totalAmount": {
        "amount": 15908.8,
        "currency": "EGP"
      },
      "totalTaxAmount": {
        "amount": 10666.8,
        "currency": "EGP"
      },
      "totalBaseAmount": {
        "amount": 5242,
        "currency": "EGP"
      },
      "taxesAndFees": [
        {
          "code": "YQ",
          "amount": {
            "amount": 5349,
            "currency": "EGP"
          }
        },
        {
          "code": "YR",
          "amount": {
            "amount": 1178,
            "currency": "EGP"
          }
        },
        "…15 more"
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

<!-- BUG-22 · Severity 2 - High · Priority 1 · Azure DevOps Bug #67509 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67509 · evidence: evidence/BUG-22/ (69 files) · cases: SAB-MST-PM-017, SAB-MST-SR-002, SAB-MST-SR-007, SAB-MST-SR-010, SAB-MST-SR-011, SAB-MST-SR-012, SAB-MST-SR-013, SAB-MST-SR-014, SAB-MST-SR-016, SAB-MST-SR-017, SAB-MST-CN-006, SAB-MST-AV-073, SAB-MST-PS-002, SAB-MST-PS-013, SAB-MST-PS-016, SAB-MST-PS-017, SAB-MST-PS-018, SAB-MST-PS-019, SAB-MST-PS-020, SAB-MST-PS-021, SAB-MST-HR-002, SAB-MST-HR-003, SAB-MST-HR-004, SAB-MST-HR-005, SAB-MST-HR-011, SAB-MST-HR-012 -->

Bug Report
Title: [SabreNDC][V2][SeatMap] – SeatMap returns 409 OperationNotSupported 'SabreNdc does not exists' – seat selection and seatsAvailable reconciliation impossible

Description
For every SabreNDC offer that reaches SeatMap (Availability → SelectAvailability → FareConfirm → AddPassengerDetails all HTTP 200), POST api/v2/SeatMap/Seat returns HTTP 409 with Context OperationNotSupported 'SabreNdc does not exists'. The supplier is not registered in the SeatMap handler (message also misnames the supplier). Impact: no seat selection for SabreNDC; the seatsAvailable-vs-SeatMap reconciliation, lap-infant seat rule and seat-based Hold tests are all blocked. 26 test case(s).

Linked master test cases (26): SAB-MST-PM-017 (SB-PM-INF-SEAT), SAB-MST-SR-002 (GAL-AV-SR-01), SAB-MST-SR-007 (GAL-AV-SR-06), SAB-MST-SR-010 (GAL-AV-SR-09), SAB-MST-SR-011 (GAL-AV-SR-10), SAB-MST-SR-012 (GAL-AV-SR-11), SAB-MST-SR-013 (GAL-AV-SR-12), SAB-MST-SR-014 (GAL-AV-SR-13), SAB-MST-SR-016 (GAL-AV-SR-15a), SAB-MST-SR-017 (GAL-AV-SR-15b), SAB-MST-CN-006 (GAL-AV-CN-05), SAB-MST-AV-073 (GAL-AV-ID-02), SAB-MST-PS-002 (TC-E2E-002), SAB-MST-PS-013 (TC-PAX-011), SAB-MST-PS-016 (TC-SEAT-001), SAB-MST-PS-017 (TC-SEAT-002), SAB-MST-PS-018 (TC-SEAT-003), SAB-MST-PS-019 (TC-SEAT-004), SAB-MST-PS-020 (TC-SEAT-005), SAB-MST-PS-021 (TC-SEAT-007), SAB-MST-HR-002 (TC-FLOW-V2-GALBOOK-09), SAB-MST-HR-003 (TC-FLOW-V2-GALBOOK-10), SAB-MST-HR-004 (TC-FLOW-V2-GALBOOK-11), SAB-MST-HR-005 (TC-FLOW-V2-GALBOOK-13), SAB-MST-HR-011 (TC-HOLD-002), SAB-MST-HR-012 (TC-HOLD-003).
Severity: 2 - High · Priority: 1 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: c1457a0e-c2f9-4895-95a5-63599da66dcb) with body: CAI-DXB 2026-12-16, passengers 1 ADT, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 6c657787-bb59-4c4e-8676-81cd8991c821) with body: availabilityId + responseId bc5ddd5d-4158-4eaf-997f-3c87b1ddda94 from the Availability response, bookingClassIds for 1 journey(s) with RBD ?/? → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 40feddf4-9989-4408-9bca-40a2e1f834fa) with body: ResponseId a12762f4-b3df-42c1-a6ef-092299a32956, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 39cdbcc3-ae46-42dd-af3a-b8827678c382) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 1 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: c3582785-1ba2-49f1-97a6-acb1688b2eec) with body: ResponseId a12762f4-b3df-42c1-a6ef-092299a32956 (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 409.
6. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: aca45fe3-bb50-47b8-b290-285bbab7e603) with body: CAI-DXB 2026-12-16, passengers 2 ADT + 1 CHD, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
7. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 789a14f2-2865-4dd9-bc5f-83c723b76d5b) with body: availabilityId + responseId 95526faf-b197-48fc-a379-39fb761c87ac from the Availability response, bookingClassIds for 1 journey(s) with RBD ?/? → HTTP 200.
8. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 9c6bdcfc-8491-4c9f-bf9e-e9dc02f65956) with body: ResponseId 2dc90dc9-b585-4ae9-80f3-8110c95ff43f, selectedOfferId = SelectAvailability offerId → HTTP 200.
9. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 13b40779-2e75-4fd9-acf0-5c477fe710af) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
10. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: aa13b5d1-24c6-4070-b821-2d6a9a21ba3a) with body: ResponseId 2dc90dc9-b585-4ae9-80f3-8110c95ff43f (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 409.
11. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 28e71990-3749-42bd-b51a-4fb758c735a6) with body: CAI-DXB 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
12. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 9640a371-6372-4b01-973f-a0b2fa338ce2) with body: availabilityId + responseId 6bc5868f-8dcd-4554-8f7b-f75e9c4d98bc from the Availability response, bookingClassIds for 1 journey(s) with RBD ?/? → HTTP 200.
13. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 9e66307a-0086-49be-b304-5cdba8e83af9) with body: ResponseId 07137018-e446-4479-97a5-69a717c3f5a8, selectedOfferId = SelectAvailability offerId → HTTP 200.
14. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: d08d29f7-2f11-4acb-bb0c-311ff0b0d5a7) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 3 passenger(s) with passport and contact → HTTP 200.
15. Observe: Lap-infant seat rule could not be verified for any mix: SeatMap returned 409 OperationNotSupported 'SabreNdc does not exists' in 6 passenger-mix chains (PM_01, PM_02, PM_03, PM_04, PM_05, PM_06).

Actual Result
Lap-infant seat rule could not be verified for any mix: SeatMap returned 409 OperationNotSupported 'SabreNdc does not exists' in 6 passenger-mix chains (PM_01, PM_02, PM_03, PM_04, PM_05, PM_06).

Expected Result
HTTP 200 with the seat map for the selected SabreNDC offer – or, if seats are out of scope, a documented 4xx (e.g. 422 'SeatMap not supported for supplier SabreNDC') and SeatMap capability flags in FareConfirm.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- SeatMap (api/v2/SeatMap/Seat)

Correlation ID / Trace ID
- PM_01_SEAT: CorrelationId c3582785-1ba2-49f1-97a6-acb1688b2eec (echoed in correlationid header) · TransactionId c3582785-1ba2-49f1-97a6-acb1688b2eec · HTTP 409 · 2026-11-16T15:12:55.879Z
- PM_02_SEAT: CorrelationId aa13b5d1-24c6-4070-b821-2d6a9a21ba3a (echoed in correlationid header) · TransactionId aa13b5d1-24c6-4070-b821-2d6a9a21ba3a · HTTP 409 · 2026-11-16T15:13:03.517Z
- PM_03_SEAT: CorrelationId 721683e8-e9ec-4339-a2dc-516c8a423a0e (echoed in correlationid header) · TransactionId 721683e8-e9ec-4339-a2dc-516c8a423a0e · HTTP 409 · 2026-11-16T15:13:12.015Z
- SR1_SEAT: CorrelationId e7c1a79c-4163-4e8d-ab5f-d0b0be315683 (echoed in correlationid header) · TransactionId e7c1a79c-4163-4e8d-ab5f-d0b0be315683 · HTTP 409 · 2026-11-16T15:06:00.058Z
- SR6_SEAT: CorrelationId 1babe4e3-ea6e-40d9-9135-0f060364f425 (echoed in correlationid header) · TransactionId 1babe4e3-ea6e-40d9-9135-0f060364f425 · HTTP 409 · 2026-11-16T15:06:00.066Z
- SR9_SEAT: CorrelationId ac660f9c-3b45-4d7d-b341-38a27f2e5b9f (echoed in correlationid header) · TransactionId ac660f9c-3b45-4d7d-b341-38a27f2e5b9f · HTTP 409 · 2026-11-16T15:06:04.196Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
  "credentialsSelector": "EGY",
  "ResponseId": "a12762f4-b3df-42c1-a6ef-092299a32956",
  "SelectedOfferId": "bfa2f1aa-2688-4493-9e9d-909dd40cb35d&lMCBpFBheDGaAZOlQWhtZWSgpkhhc3Nhbtb/HJDwgAEBoTCak6VBaG1lZKCmSGFzc2FuokVH1…(533 chars)"
}
```

Response Payload (Evidence)
```json
{
  "Status": 409,
  "TransactionId": "c3582785-1ba2-49f1-97a6-acb1688b2eec",
  "ErrorCode": "OperationNotSupported",
  "ErrorMessage": "This action is not currently supported by the selected supplier.",
  "Context": [
    {
      "Name": "OperationNotSupported",
      "Value": "SabreNdc does not exists"
    }
  ]
}
```

---

<!-- BUG-23 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67510 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67510 · evidence: evidence/BUG-23/ (13 files) · cases: SAB-MST-PM-005, SAB-MST-SR-015 -->

Bug Report
Title: [SabreNDC][V2][Availability] – Availability offers booking classes with fewer seats than the requested seated passengers

Description
For multi-passenger searches (e.g. 5 ADT or 9 ADT on CAI-JED, 7 seated passengers on CAI-DXB) SabreNDC Availability still returns classes whose seatsAvailable is lower than the party size (e.g. QR1304 F = 4 for 5 passengers). Such classes cannot be booked for the whole party. 2 test case(s).

Linked master test cases (2): SAB-MST-PM-005 (SB-PM-05), SAB-MST-SR-015 (GAL-AV-SR-14).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: a724e698-166a-468e-922d-c2dc4e410c78) with body: CAI-DXB 2026-12-16, passengers 4 ADT + 3 CHD + 2 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 03e9f3de-0425-4501-8ee8-ab70acc7a0be) with body: availabilityId + responseId a0c7c2f8-bb12-4711-b70d-8c5c066e7b44 from the Availability response, bookingClassIds for 1 journey(s) with RBD ?/? → HTTP 200.
3. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/FlightSearch/FareConfirm (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 451de2c4-b5be-4811-adc4-63c79e33d0ff) with body: ResponseId 7165fa1a-3553-40e9-8d12-4faefeffe114, selectedOfferId = SelectAvailability offerId → HTTP 200.
4. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/Passenger/AddPassengerDetails (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: e3b90d8f-46b3-4e93-87dc-e6bb7f38fd8e) with body: fareConfirmResponseId + FareConfirm selectedOffer.offerId and 9 passenger(s) with passport and contact → HTTP 200.
5. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/v2/SeatMap/Seat (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 0fc3b8c2-6241-4029-8379-0b87cffb5dbf) with body: ResponseId 7165fa1a-3553-40e9-8d12-4faefeffe114 (FareConfirm responseId), SelectedOfferId = AddPassengerDetails offerId → HTTP 409.
6. Observe: 4 ADT + 3 CHD + 2 INF (9 total, 7 seated), CAI DXB 2026-12-16 QR1310+QR1006: Availability 200 → Select 200 → FareConfirm 200 [INF 1980+4174.8=6154.8×2, ADT 4119+10625.8=14744.8×4, CHD 3477+10625.8=14102.8×3 → 113597.2 EGP] – per-type base+tax=total and Σ(type×count)=offer total → AddPax HTTP 200 (245 ms) → SeatMap HTTP 409 OperationNotSupported 'SabreNdc does not exists' (194 ms) – infant seat rule could not be verified. Availability offers 8 classes with fewer seats than the 7 seated passengers (e.g. QR1304 F=4, QR1304 A=4, QR1014 F=4)

Actual Result
4 ADT + 3 CHD + 2 INF (9 total, 7 seated), CAI DXB 2026-12-16 QR1310+QR1006: Availability 200 → Select 200 → FareConfirm 200 [INF 1980+4174.8=6154.8×2, ADT 4119+10625.8=14744.8×4, CHD 3477+10625.8=14102.8×3 → 113597.2 EGP] – per-type base+tax=total and Σ(type×count)=offer total → AddPax HTTP 200 (245 ms) → SeatMap HTTP 409 OperationNotSupported 'SabreNdc does not exists' (194 ms) – infant seat rule could not be verified. Availability offers 8 classes with fewer seats than the 7 seated passengers (e.g. QR1304 F=4, QR1304 A=4, QR1014 F=4)

Expected Result
Classes with 0 < seatsAvailable < (ADT + CHD) are filtered out (as Galileo does), or clearly flagged.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- PM_05_AV: CorrelationId a724e698-166a-468e-922d-c2dc4e410c78 (echoed in correlationid header) · responseId a0c7c2f8-bb12-4711-b70d-8c5c066e7b44 · availabilityId d20a6b7f-b28a-4e69-ad94-e3691cc1bc1b&yAe/Y9I… · HTTP 200 · 2026-11-16T15:13:24.726Z
- PM_05_SEL: CorrelationId 03e9f3de-0425-4501-8ee8-ab70acc7a0be (echoed in correlationid header) · responseId 7165fa1a-3553-40e9-8d12-4faefeffe114 · HTTP 200 · 2026-11-16T15:13:26.791Z
- PM_05_FC: CorrelationId 451de2c4-b5be-4811-adc4-63c79e33d0ff (echoed in correlationid header) · responseId 7165fa1a-3553-40e9-8d12-4faefeffe114 · HTTP 200 · 2026-11-16T15:13:29.335Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
  "credentialsSelector": "EGY",
  "searchCriteria": [
    {
      "origin": "CAI",
      "destination": "DXB",
      "date": "2026-12-16T00:00:00Z"
    }
  ],
  "passengers": [
    {
      "passengerTypeCode": "ADT",
      "count": 4
    },
    {
      "passengerTypeCode": "CHD",
      "count": 3
    },
    {
      "passengerTypeCode": "INF",
      "count": 2
    }
  ],
  "isDebug": true
}
```

Response Payload (Evidence)
```json
{
  "availabilityId": "d20a6b7f-b28a-4e69-ad94-e3691cc1bc1b&yAe/Y9IAAEbn8FWf2SRkMjBhNmI3Zi1iMjhhLTRlNjktYWQ5NC1lMzY5MWNjMWJjMWLAAcPAk…(2689 chars)",
  "responseId": "a0c7c2f8-bb12-4711-b70d-8c5c066e7b44",
  "supplier": "SabreNdc",
  "pageNumber": 1,
  "journeys": {
    "P1-J0": {
      "origin": "CAI",
      "destination": "DXB",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S0",
        "P1-S1"
      ]
    },
    "P1-J1": {
      "origin": "CAI",
      "destination": "DXB",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S2",
        "P1-S3"
      ]
    },
    "P1-J2": {
      "origin": "CAI",
      "destination": "DXB",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S4",
        "P1-S5"
      ]
    },
    "P1-J3": {
      "origin": "CAI",
      "destination": "DXB",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S6",
        "P1-S7"
      ]
    },
    "P1-J4": {
      "origin": "CAI",
      "destination": "DXB",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S8",
        "P1-S9"
      ]
    },
    "P1-J5": {
      "origin": "CAI",
      "destination": "DXB",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S10",
        "P1-S11"
      ]
    }
  },
  "flightSegments": {
    "P1-S0": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T02:15:00",
      "arrivalDateTime": "2026-12-16T06:20:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "P1-S1": {
      "origin": "DOH",
      "destination": "DXB",
      "departureDateTime": "2026-12-16T08:05:00",
      "arrivalDateTime": "2026-12-16T10:25:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 140,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1006",
      "equipment": "359"
    },
    "P1-S2": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T02:15:00",
      "arrivalDateTime": "2026-12-16T06:20:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "P1-S3": {
      "origin": "DOH",
      "destination": "DXB",
      "departureDateTime": "2026-12-16T09:20:00",
      "arrivalDateTime": "2026-12-16T11:40:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 140,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1022",
      "equipment": "359"
    },
    "P1-S4": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T13:05:00",
      "arrivalDateTime": "2026-12-16T17:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1304",
      "equipment": "77W"
    },
    "P1-S5": {
      "origin": "DOH",
      "destination": "DXB",
      "departureDateTime": "2026-12-16T18:35:00",
      "arrivalDateTime": "2026-12-16T20:55:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 140,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1014",
      "equipment": "77L"
    },
    "P1-S6": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T13:05:00",
      "arrivalDateTime": "2026-12-16T17:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1304",
      "equipment": "77W"
    },
    "P1-S7": {
      "origin": "DOH",
      "destination": "DXB",
      "departureDateTime": "2026-12-16T18:55:00",
      "arrivalDateTime": "2026-12-16T21:15:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 140,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1018",
      "equipment": "77L"
    },
    "P1-S8": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T01:05:00",
      "arrivalDateTime": "2026-12-16T05:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1306",
      "equipment": "351"
    },
    "P1-S9": {
      "origin": "DOH",
      "destination": "DXB",
      "departureDateTime": "2026-12-16T08:05:00",
      "arrivalDateTime": "2026-12-16T10:25:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 140,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1006",
      "equipment": "359"
    },
    "P1-S10": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T01:05:00",
      "arrivalDateTime": "2026-12-16T05:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1306",
      "equipment": "351"
    },
    "P1-S11": {
      "origin": "DOH",
      "destination": "DXB",
      "departureDateTime": "2026-12-16T09:20:00",
      "arrivalDateTime": "2026-12-16T11:40:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 140,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1022",
      "equipment": "359"
    }
  },
  "originDestinations": [
    {
      "origin": "CAI",
      "destination": "DXB",
      "departureDate": "2026-12-16T00:00:00Z",
      "journeys": [
        {
          "journeyRefId": "P1-J0",
          "segments": [
            "{…}",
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
        "…4 more"
      ]
    }
  ],
  "hasMoreResults": true,
  "supplierRequest": "<soap-env:Envelope xmlns:eb=\"http://www.ebxml.org/namespaces/messageHeader\" xmlns:wsse=\"http://schemas.xmlsoap…(3104 chars)",
  "supplierResponse": "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<soap-env:Envelope xmlns:soap-env=\"http://schemas.xmlsoap.org/soap/enve…(61189 chars)"
}
```

---

<!-- BUG-24 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67511 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67511 · evidence: evidence/BUG-24/ (5 files) · cases: SAB-MST-SF-052 -->

Bug Report
Title: [SabreNDC][V2][SelectAvailability] – SelectAvailability bookingClassIds type differs per supplier (SabreNDC requires arrays, Galileo requires strings)

Description
The same V2 SelectAvailability contract requires bookingClassIds leaves as List<string> for SabreNDC but rejects arrays for Galileo (string required). A string leaf for SabreNDC fails with HTTP 400 'could not be converted to System.Collections.Generic.List'. Clients cannot use one request model across suppliers. 1 test case(s).

Linked master test cases (1): SAB-MST-SF-052 (SB-SEL-STRING-FORMAT).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 6eaa3a8a-69ca-4b9f-8bec-9c5d6d04ba34) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 2b3e18ab-a0b0-4cf8-a907-f04dab23478e) with body: availabilityId + responseId 5155b7a2-296f-4635-acff-e9104041a0db from the Availability response, bookingClassIds for 1 journey(s) with RBD ?/? → HTTP 400.
3. Observe: bookingClassId sent as a plain string (the format Galileo V2 requires) → HTTP 400 1001 'The selectAvailabilityRequestDto field is required. | The JSON value could not be converted to System.Collections.Generic.List`1[System.String]. Path: $.bookingClassIds.P1-J0.P1-S0 | LineNumber: 0 | BytePositionInLine: 3152.' (181 ms). ISSUES: bookingClassId sent as a plain string (the format Galileo V2 requires): HTTP 400 1001 'The selectAvailabilityRequestDto field is required. | The JSON value could not be converted to System.Collections.Generic.List`1[System.String]. Path: $.bookingClassIds.P1-J0.P1-S0 

Actual Result
bookingClassId sent as a plain string (the format Galileo V2 requires) → HTTP 400 1001 'The selectAvailabilityRequestDto field is required. | The JSON value could not be converted to System.Collections.Generic.List`1[System.String]. Path: $.bookingClassIds.P1-J0.P1-S0 | LineNumber: 0 | BytePositionInLine: 3152.' (181 ms). ISSUES: bookingClassId sent as a plain string (the format Galileo V2 requires): HTTP 400 1001 'The selectAvailabilityRequestDto field is required. | The JSON value could not be converted to System.Collections.Generic.List`1[System.String]. Path: $.bookingClassIds.P1-J0.P1-S0 | LineNumber: 0 | BytePositionInLine: 3152.' (181 ms)

Expected Result
One supplier-agnostic V2 contract: accept both a string and a 1-element array, or document a single type used by every supplier.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- SelectAvailability (api/V2/FlightSearch/SelectAvailability)

Correlation ID / Trace ID
- SEL_STRING_FORMAT_1: CorrelationId 2b3e18ab-a0b0-4cf8-a907-f04dab23478e (echoed in correlationid header) · HTTP 400 · 2026-11-16T15:10:45.641Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
  "credentialsSelector": "EGY",
  "availabilityId": "7955bad2-25e9-4e62-9447-dd7769cb6073&yAfiY9IAAEMC8E+f2SQ3OTU1YmFkMi0yNWU5LTRlNjItOTQ0Ny1kZDc3NjljYjYwNzPAAcPAk…(2733 chars)",
  "responseId": "5155b7a2-296f-4635-acff-e9104041a0db",
  "bookingClassIds": {
    "P1-J0": {
      "P1-S0": "P1-B2&x7lj0gAAAMHyKJzZJDc5NTViYWQyLTI1ZTktNGU2Mi05NDQ3LWRkNzc2OWNiNjA3M8DAAgABkZEAgaVQMS1KMJYHAKAAo0NBSaNKRUSS…(258 chars)",
      "P1-S1": "P1-B9&x7hj0gAAAMHyKJzZJDc5NTViYWQyLTI1ZTktNGU2Mi05NDQ3LWRkNzc2OWNiNjA3M8DAAgABkZEAgaVQMS1KMJYHAKAAo0NBSaNKRUSS…(258 chars)"
    }
  }
}
```

Response Payload (Evidence)
```json
{
  "status": 400,
  "transactionId": "2b3e18ab-a0b0-4cf8-a907-f04dab23478e",
  "errorCode": "1001",
  "errorMessage": "Validation errors occurred. Please check your request.",
  "context": [
    {
      "name": "selectAvailabilityRequestDto",
      "value": "The selectAvailabilityRequestDto field is required."
    },
    {
      "name": "$.bookingClassIds.P1-J0.P1-S0",
      "value": "The JSON value could not be converted to System.Collections.Generic.List`1[System.String]. Path: $.bookingClas…(170 chars)"
    }
  ],
  "originalSupplierRequest": null,
  "originalSupplierResponse": null
}
```

---

<!-- BUG-25 · Severity 3 - Medium · Priority 2 · Azure DevOps Bug #67512 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67512 · evidence: evidence/BUG-25/ (5 files) · cases: SAB-MST-SF-017 -->

Bug Report
Title: [SabreNDC][V2][SelectAvailability] – SelectAvailability accepts unknown journeyRefId/segmentRefId and a bookingClassId from another journey

Description
SelectAvailability returns HTTP 200 with an offerId when bookingClassIds contains an unknown journeyRefId, an unknown segmentRefId, or a bookingClassId that belongs to a different journey. The keys are not validated against the availability session; the error surfaces later or the wrong flight is priced. 1 test case(s).

Linked master test cases (1): SAB-MST-SF-017 (TC-SELECTAVAIL-NEG-09).
Severity: 3 - Medium · Priority: 2 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 6eaa3a8a-69ca-4b9f-8bec-9c5d6d04ba34) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Then send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/SelectAvailability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 4a372150-3669-450e-b528-f35a5f79648b) with body: availabilityId + responseId 5155b7a2-296f-4635-acff-e9104041a0db from the Availability response, bookingClassIds for 1 journey(s) with RBD ?/? → HTTP 200.
3. Observe: unknown journeyRefId → HTTP 200 (962 ms). ISSUES: unknown journeyRefId: accepted with HTTP 200 although the input is invalid

Actual Result
unknown journeyRefId → HTTP 200 (962 ms). ISSUES: unknown journeyRefId: accepted with HTTP 200 although the input is invalid

Expected Result
HTTP 400 naming the invalid journeyRefId/segmentRefId/bookingClassId.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- SelectAvailability (api/V2/FlightSearch/SelectAvailability)

Correlation ID / Trace ID
- SEL_NEG_09_1: CorrelationId 4a372150-3669-450e-b528-f35a5f79648b (echoed in correlationid header) · responseId 27bb9f93-88e8-4666-8c29-68e494bee3e6 · HTTP 200 · 2026-11-16T15:10:45.747Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
  "credentialsSelector": "EGY",
  "availabilityId": "7955bad2-25e9-4e62-9447-dd7769cb6073&yAfiY9IAAEMC8E+f2SQ3OTU1YmFkMi0yNWU5LTRlNjItOTQ0Ny1kZDc3NjljYjYwNzPAAcPAk…(2733 chars)",
  "responseId": "5155b7a2-296f-4635-acff-e9104041a0db",
  "bookingClassIds": {
    "UNKNOWNJOURNEY==": {
      "P1-S0": [
        "P1-B2&x7lj0gAAAMHyKJzZJDc5NTViYWQyLTI1ZTktNGU2Mi05NDQ3LWRkNzc2OWNiNjA3M8DAAgABkZEAgaVQMS1KMJYHAKAAo0NBSaNKRUSS…(258 chars)"
      ],
      "P1-S1": [
        "P1-B9&x7hj0gAAAMHyKJzZJDc5NTViYWQyLTI1ZTktNGU2Mi05NDQ3LWRkNzc2OWNiNjA3M8DAAgABkZEAgaVQMS1KMJYHAKAAo0NBSaNKRUSS…(258 chars)"
      ]
    }
  }
}
```

Response Payload (Evidence)
```json
{
  "responseId": "27bb9f93-88e8-4666-8c29-68e494bee3e6",
  "supplier": "SabreNdc",
  "offerId": "34bed737-45fb-4ced-9923-f992fb59e3320&lMCRv2NlNWJiNGJmOTQ3OG1wenFsbXdqZWhxemkwLTEzLTGVk8ABlpPAvGNlNWJiNGJmOTQ3…(2738 chars)"
}
```

---

<!-- BUG-26 · Severity 4 - Low · Priority 3 · Azure DevOps Bug #67513 https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/67513 · evidence: evidence/BUG-26/ (3 files) · cases: SAB-MST-AV-008 -->

Bug Report
Title: [SabreNDC][V2][Availability] – Response echoes supplier as 'SabreNdc' instead of the requested 'SabreNDC'

Description
Every SabreNDC Availability response returns "supplier": "SabreNdc" while the request (and the enum accepted on input) is "SabreNDC". Clients comparing the supplier value fail. 1 test case(s).

Linked master test cases (1): SAB-MST-AV-008 (TC-AVAIL-VAL-01).
Severity: 4 - Low · Priority: 3 · Parent: User Story 64107.

Steps to Reproduce
1. Send POST https://ndc-integration-stg-ne-7.azurewebsites.net/api/V2/FlightSearch/Availability (headers x-api-key: <staging key>, Client-Id: NDC-Core, Content-Type: application/json, CorrelationId: 6eaa3a8a-69ca-4b9f-8bec-9c5d6d04ba34) with body: CAI-JED 2026-12-16, passengers 2 ADT + 1 INF, supplier SabreNDC, credentialsSelector EGY → HTTP 200.
2. Observe: All top-level fields present with the right types: availabilityId, responseId, supplier, pageNumber, hasMoreResults, journeys, flightSegments, originDestinations. availabilityId:string, responseId:string, pageNumber:1, hasMoreResults:true. However "supplier" is echoed as "SabreNdc" instead of the requested "SabreNDC".

Actual Result
All top-level fields present with the right types: availabilityId, responseId, supplier, pageNumber, hasMoreResults, journeys, flightSegments, originDestinations. availabilityId:string, responseId:string, pageNumber:1, hasMoreResults:true. However "supplier" is echoed as "SabreNdc" instead of the requested "SabreNDC".

Expected Result
supplier echoed exactly as the enum value 'SabreNDC'.

Affected Supplier / Version
- Supplier: SabreNDC
- Version: V2

Affected Endpoint
- Availability (api/V2/FlightSearch/Availability)

Correlation ID / Trace ID
- AV_BASE: CorrelationId 6eaa3a8a-69ca-4b9f-8bec-9c5d6d04ba34 (echoed in correlationid header) · responseId 5155b7a2-296f-4635-acff-e9104041a0db · availabilityId 7955bad2-25e9-4e62-9447-dd7769cb6073&yAfiY9I… · HTTP 200 · 2026-11-16T15:09:07.862Z

Request Payload (Evidence)
```json
{
  "supplier": "SabreNDC",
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
  "availabilityId": "7955bad2-25e9-4e62-9447-dd7769cb6073&yAfiY9IAAEMC8E+f2SQ3OTU1YmFkMi0yNWU5LTRlNjItOTQ0Ny1kZDc3NjljYjYwNzPAAcPAk…(2733 chars)",
  "responseId": "5155b7a2-296f-4635-acff-e9104041a0db",
  "supplier": "SabreNdc",
  "pageNumber": 1,
  "journeys": {
    "P1-J0": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S0",
        "P1-S1"
      ]
    },
    "P1-J1": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S2",
        "P1-S3"
      ]
    },
    "P1-J2": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S4",
        "P1-S5"
      ]
    },
    "P1-J3": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S6",
        "P1-S7"
      ]
    },
    "P1-J4": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S8",
        "P1-S9"
      ]
    },
    "P1-J5": {
      "origin": "CAI",
      "destination": "JED",
      "numberOfStops": 1,
      "segmentRefIds": [
        "P1-S10",
        "P1-S11"
      ]
    }
  },
  "flightSegments": {
    "P1-S0": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T02:15:00",
      "arrivalDateTime": "2026-12-16T06:20:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "P1-S1": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T07:25:00",
      "arrivalDateTime": "2026-12-16T10:05:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1190",
      "equipment": "77W"
    },
    "P1-S2": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T13:05:00",
      "arrivalDateTime": "2026-12-16T17:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1304",
      "equipment": "77W"
    },
    "P1-S3": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T17:55:00",
      "arrivalDateTime": "2026-12-16T20:35:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1188",
      "equipment": "789"
    },
    "P1-S4": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T01:05:00",
      "arrivalDateTime": "2026-12-16T05:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1306",
      "equipment": "351"
    },
    "P1-S5": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T07:25:00",
      "arrivalDateTime": "2026-12-16T10:05:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1190",
      "equipment": "77W"
    },
    "P1-S6": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T02:15:00",
      "arrivalDateTime": "2026-12-16T06:20:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "P1-S7": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T12:30:00",
      "arrivalDateTime": "2026-12-16T15:10:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1192",
      "equipment": "77W"
    },
    "P1-S8": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T19:35:00",
      "arrivalDateTime": "2026-12-16T23:40:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1302",
      "equipment": "77W"
    },
    "P1-S9": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-17T01:00:00",
      "arrivalDateTime": "2026-12-17T03:40:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1184",
      "equipment": "788"
    },
    "P1-S10": {
      "origin": "CAI",
      "destination": "DOH",
      "departureDateTime": "2026-12-16T02:15:00",
      "arrivalDateTime": "2026-12-16T06:20:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 245,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1310",
      "equipment": "788"
    },
    "P1-S11": {
      "origin": "DOH",
      "destination": "JED",
      "departureDateTime": "2026-12-16T12:50:00",
      "arrivalDateTime": "2026-12-16T15:30:00",
      "departureTerminal": null,
      "arrivalTerminal": null,
      "flightTime": 160,
      "operatingCarrierCode": "QR",
      "operatingFlightNumber": null,
      "marketingCarrierCode": "QR",
      "marketingFlightNumber": "1248",
      "equipment": "788"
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
            "{…}",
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
        "…4 more"
      ]
    }
  ],
  "hasMoreResults": true,
  "supplierRequest": "<soap-env:Envelope xmlns:eb=\"http://www.ebxml.org/namespaces/messageHeader\" xmlns:wsse=\"http://schemas.xmlsoap…(3104 chars)",
  "supplierResponse": "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<soap-env:Envelope xmlns:soap-env=\"http://schemas.xmlsoap.org/soap/enve…(59428 chars)"
}
```
