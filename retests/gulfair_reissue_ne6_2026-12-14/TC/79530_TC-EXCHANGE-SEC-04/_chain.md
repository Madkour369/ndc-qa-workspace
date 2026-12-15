# 79530_TC-EXCHANGE-SEC-04 - TC-EXCHANGE-SEC-04 - Repriced ids minted under one selector cannot be exchanged under another

- Run date: 2026-12-14, environment ne6 Container App (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier GulfAir, default selector UAE
- Category: Security; #66441 test cases: TC-EXCHANGE-SEC-04; #66441 bug patterns: -
- **Verdict: PASS**
- HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | BUSINESS_CONFLICT: The selected offer was issued for another supplier or credentials selector. Send the Supplier and CredentialsSelector used for reshop.
- PNRs: OZSJVI (voided/cancelled)

## Checks

| # | Endpoint | Category | Check | Verdict | Detail |
|---|---|---|---|---|---|
| 1 | Exchange | Security | UAE ids under KSA rejected | PASS | HTTP 409 NDC-INT-UNC-Z9999 / NDC-INT-UNC-Z9999 / BUSINESS_CONFLICT: The selected offer was issued for another supplier or credentials selector. Send the Supplier and CredentialsSelector used for reshop. |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1514 | 199bb420-6237-4b95-9586-8728d34e909a | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 5135 | d7a9fcfa-2652-4bf4-b75b-6de79c5c5c23 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 200 | 5929e067-90a4-4f50-a5d7-0398445cf21b | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 42982 | a2a33902-f008-4bea-8eec-0e132d58b9f8 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 9709 | d4597000-6a30-45ee-a509-75e7d849e531 | 05_Retrieve_req_res.json |
| 6 | Reshop | POST api/v2/Reissue/Reshop | 200 | 10947 | e867ebf8-38a7-41da-a77e-d5c9a0b3dc0a | 06_Reshop_req_res.json |
| 7 | Reprice | POST api/v2/Reissue/Reprice | 200 | 9033 | c566a482-6e4b-4435-bbcc-194a01eefc9b | 07_Reprice_req_res.json |
| 8 | Exchange_UnderKSA | POST api/v2/Reissue/Exchange | 409 | 136 | 4aa9c3e0-f0d7-4c71-82d5-8e1738400c8d | 08_Exchange_UnderKSA_req_res.json |

## Observations

- offer 920 AED ECONOMY S ECONOMY SMART canBeHeld true: GF501 DXB-BAH 2027-01-13T07:45:00
- PNR OZSJVI / gdsPNR "" (Book, UAE); tickets GF-722137052427(Booked)
- cleanup OZSJVI: Void 200 cid 52641d97-1aec-4267-8563-be58410af10d ["722137052427:Voided"]; Retrieve after: HTTP 409 NDC-INT-UNC-Z9999 | NDC-INT-UNC-Z9999 | OK: Supplier Error - RESERVATION PREVIOUSLY CANCELLED -1; VOIDED
